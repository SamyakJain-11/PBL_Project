from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import torch
import os
import uuid
import shutil
from PIL import Image
import io

from model import FeatureExtractor
from utils import process_image, compute_similarity

app = FastAPI(title="Image Similarity Search")

# CORS for Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Model
feature_extractor = FeatureExtractor()

# Paths
DATASET_DIR = "backend/dataset"
EMBEDDINGS_DIR = "backend/embeddings"

os.makedirs(DATASET_DIR, exist_ok=True)
os.makedirs(EMBEDDINGS_DIR, exist_ok=True)

# In-memory storage for embeddings (load from disk on startup in a real app)
# For this demo, we can just load them or keep them in memory if small.
# Let's keep a simple in-memory list + file backing.
embeddings_db = []
filenames_db = []

def load_embeddings():
    """Load all embeddings from disk."""
    global embeddings_db, filenames_db
    embeddings_db = []
    filenames_db = []
    
    files = os.listdir(EMBEDDINGS_DIR)
    for f in files:
        if f.endswith(".pt"):
            path = os.path.join(EMBEDDINGS_DIR, f)
            emb = torch.load(path)
            embeddings_db.append(emb)
            # filename is stored in map or just inferred. 
            # Simplified: filename is `f.replace('.pt', '')` 
            # assuming we saved `image.jpg.pt`
            dataset_filename = f[:-3] 
            filenames_db.append(dataset_filename)
            
    if embeddings_db:
        embeddings_db = torch.cat(embeddings_db, dim=0) # Stack to (N, 512)
    else:
        embeddings_db = torch.empty((0, 512))

# Load initially
load_embeddings()

@app.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    """
    Upload an image to the dataset.
    Saves image to dataset/ and embedding to embeddings/.
    """
    try:
        # Save Image
        file_ext = file.filename.split('.')[-1]
        unique_filename = f"{uuid.uuid4()}.{file_ext}"
        file_path = os.path.join(DATASET_DIR, unique_filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Process and Extract Features
        img = Image.open(file_path)
        img_tensor = process_image(img)
        features = feature_extractor(img_tensor) # (1, 512)
        
        # Save Embedding
        emb_path = os.path.join(EMBEDDINGS_DIR, f"{unique_filename}.pt")
        torch.save(features, emb_path)
        
        # Update in-memory DB
        global embeddings_db, filenames_db
        if isinstance(embeddings_db, list): # handle initial empty case if not tensor
             embeddings_db = features
        elif embeddings_db.size(0) == 0:
             embeddings_db = features
        else:
             embeddings_db = torch.cat((embeddings_db, features), dim=0)
             
        filenames_db.append(unique_filename)
        
        return {"message": "Image uploaded successfully", "filename": unique_filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze")
async def analyze_image(file: UploadFile = File(...), top_k: int = 5):
    """
    Analyze an uploaded image to predict symbol and find matches.
    """
    if len(filenames_db) == 0:
        return {
            "predicted_symbol": None,
            "similarity_score": 0.0,
            "meaning": None,
            "top_5_matches": []
        }

    temp_file_path = f"temp_{uuid.uuid4()}.{file.filename.split('.')[-1]}"
    try:
        # Save temporarily
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Extract features using temporary file
        # extract_embedding returns numpy, convert to tensor
        # Extract features using temporary file
        # extract_embedding returns numpy, convert to tensor
        from utils import extract_embedding
        features_np = extract_embedding(feature_extractor, temp_file_path)
        features = torch.from_numpy(features_np).unsqueeze(0) # (1, 512)
        
        # Ensure features is on same device as embeddings_db
        # embeddings_db might be on CPU (default load)
        if isinstance(embeddings_db, torch.Tensor):
             features = features.to(embeddings_db.device)
        
        # Compute Similarity (top_k handles sorting and slicing)
        values, indices = compute_similarity(features, embeddings_db, top_k)
        
        # Mock meanings database
        meanings = {
            "red": "Symbol of Fire: Represents energy and transformation.",
            "blue": "Symbol of Water: Represents flow and wisdom.",
            "green": "Symbol of Earth: Represents growth and stability.",
            "yellow": "Symbol of Air: Represents intellect and freedom.",
            "purple": "Symbol of Spirit: Represents mystery and nobility.",
            "orange": "Symbol of Sun: Represents vitality and success."
        }
        
        matches = []
        # values and indices are already top_k sorted
        for i in range(len(indices)):
            idx = indices[i].item()
            score = values[i].item()
            filename = filenames_db[idx]
            
            base_name = filename.split('.')[0].replace('_var', '')
            meaning_text = meanings.get(base_name, "Ancient symbol with unknown origin.")
            
            matches.append({
                "filename": filename, 
                "score": score,
                "meaning": meaning_text,
                "symbol_name": base_name.capitalize()
            })
            
        # Determine predicted symbol (top match)
        predicted_symbol = matches[0]["symbol_name"] if matches else None
        best_score = matches[0]["score"] if matches else 0.0
        predicted_meaning = matches[0]["meaning"] if matches else None
            
        return {
            "predicted_symbol": predicted_symbol,
            "similarity_score": best_score,
            "meaning": predicted_meaning,
            "top_5_matches": matches
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup temp file
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)

@app.get("/cluster-data")
async def get_cluster_data():
    """
    Reduce embeddings to 2D using PCA for visualization.
    Returns: { points: [{x, y, label, meaning, filename}, ...] }
    """
    if len(embeddings_db) < 2:
        return {"points": []}
        
    try:
        from sklearn.decomposition import PCA
        
        # Convert tensor to numpy
        global embeddings_db
        if isinstance(embeddings_db, list):
             if not embeddings_db:
                 return {"points": []}
             # Should be tensor, but if list of tensors, stack them
             embeddings_db = torch.cat(embeddings_db, dim=0)
             
        # embeddings_db is (N, 512) tensor
        X = embeddings_db.cpu().numpy()
        
        # Reduce to 2D
        pca = PCA(n_components=2)
        X_2d = pca.fit_transform(X)
        
        points = []
        
        # Reuse mock meanings
        meanings = {
            "red": "Symbol of Fire",
            "blue": "Symbol of Water",
            "green": "Symbol of Earth",
            "yellow": "Symbol of Air",
            "purple": "Symbol of Spirit",
            "orange": "Symbol of Sun"
        }
        
        for i in range(len(filenames_db)):
            filename = filenames_db[i]
            base_name = filename.split('.')[0].replace('_var', '')
            label = base_name.capitalize()
            meaning = meanings.get(base_name, "Unknown")
            
            points.append({
                "x": float(X_2d[i, 0]),
                "y": float(X_2d[i, 1]),
                "label": label,
                "meaning": meaning,
                "filename": filename
            })
            
        return {"points": points}
        
    except Exception as e:
        print(f"Cluster error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/stats")
async def get_stats():
    """
    Return statistics for the dashboard.
    """
    total_images = len(filenames_db)
    
    # Calculate symbol counts
    symbol_counts = {}
    for filename in filenames_db:
        # Assuming filename format like 'red_var1.png'
        base_name = filename.split('.')[0].replace('_var', '')
        # Handle uuid filenames by grouping them as 'Uploaded' or try to guess
        if '-' in base_name and len(base_name) > 20: # simple uuid check
             base_name = "User Uploads"
        else:
             base_name = base_name.split('_')[0].capitalize()
             
        symbol_counts[base_name] = symbol_counts.get(base_name, 0) + 1
        
    # Most frequent
    if symbol_counts:
        # Sort by count desc and take first
        sorted_counts = sorted(symbol_counts.items(), key=lambda item: item[1], reverse=True)
        most_frequent = sorted_counts[0][0]
    else:
        most_frequent = "N/A"
        
    return {
        "total_symbols": total_images,
        "active_users": 12, # Mock
        "accuracy": 94.2,   # Mock based on 'validation'
        "most_frequent_symbol": most_frequent,
        "symbol_distribution": symbol_counts,
        "weekly_activity": [12, 19, 3, 5, 2, 3, 15] # Mock data for graph
    }

@app.get("/images/{filename}")
async def get_image(filename: str):
    file_path = os.path.join(DATASET_DIR, filename)
    if os.path.exists(file_path):
        return FileResponse(file_path)
    raise HTTPException(status_code=404, detail="Image not found")
