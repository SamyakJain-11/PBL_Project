import os
import sys

# Add current directory to sys.path to ensure local modules can be imported
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import torch
import pickle
import glob
from utils import extract_embedding
from model import FeatureExtractor

# Configuration
DATASET_DIR = "dataset"
OUTPUT_FILE = "embeddings.pkl"

# Mock meanings database (same as in main.py for consistency)
MEANINGS = {
    "red": "Symbol of Fire: Represents energy and transformation.",
    "blue": "Symbol of Water: Represents flow and wisdom.",
    "green": "Symbol of Earth: Represents growth and stability.",
    "yellow": "Symbol of Air: Represents intellect and freedom.",
    "purple": "Symbol of Spirit: Represents mystery and nobility.",
    "orange": "Symbol of Sun: Represents vitality and success."
}

def get_metadata(filename):
    base_name = filename.split('.')[0].replace('_var', '')
    label = base_name.capitalize()
    meaning = MEANINGS.get(base_name, "Ancient symbol with unknown origin.")
    return label, meaning

def main():
    # Initialize model
    print("Loading model...")
    feature_extractor = FeatureExtractor()
    
    # device detection
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    if torch.backends.mps.is_available():
        device = torch.device("mps")
    feature_extractor.to(device)
    
    embeddings_list = []
    
    # Get all images
    image_paths = glob.glob(os.path.join(DATASET_DIR, "*"))
    print(f"Found {len(image_paths)} images in {DATASET_DIR}")
    
    for img_path in image_paths:
        try:
            filename = os.path.basename(img_path)
            print(f"Processing {filename}...")
            
            # Extract embedding (returns numpy array)
            embedding_vector = extract_embedding(feature_extractor, img_path)
            
            # Get metadata
            label, meaning = get_metadata(filename)
            
            # Store in list
            embeddings_list.append({
                "image_name": filename,
                "embedding_vector": embedding_vector,
                "label": label,
                "meaning": meaning
            })
            
        except Exception as e:
            print(f"Failed to process {img_path}: {e}")
            
    # Save to pickle
    print(f"Saving {len(embeddings_list)} embeddings to {OUTPUT_FILE}...")
    with open(OUTPUT_FILE, 'wb') as f:
        pickle.dump(embeddings_list, f)
        
    print("Done!")

if __name__ == "__main__":
    main()
