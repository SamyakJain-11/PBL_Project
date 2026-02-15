import os
import torch
from PIL import Image, ImageDraw
import random
import sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from utils import process_image, extract_embedding
from model import FeatureExtractor
import glob

# Ensure directories exist
DATASET_DIR = "dataset"
EMBEDDINGS_DIR = "embeddings"
os.makedirs(DATASET_DIR, exist_ok=True)
os.makedirs(EMBEDDINGS_DIR, exist_ok=True)

# Initialize model
feature_extractor = FeatureExtractor()

def create_dummy_image(filename, color):
    img = Image.new('RGB', (224, 224), color=color)
    d = ImageDraw.Draw(img)
    d.text((10,10), filename, fill=(255,255,255))
    path = os.path.join(DATASET_DIR, filename)
    img.save(path)
    return path

def index_images():
    print("Indexing images...")
    images = glob.glob(os.path.join(DATASET_DIR, "*"))
    for img_path in images:
        try:
            filename = os.path.basename(img_path)
            print(f"Processing {filename}...")
            
            # Use the new utility function
            # Note: extract_embedding returns numpy, so we convert back to tensor for torch.save if needed,
            # but usually we save tensors. The utility returns numpy as requested.
            # Let's keep consistency with existing system which expects tensors in embeddings_db.
            # However, the user requested numpy for the function.
            # We can convert back to tensor here for compatibility with existing main.py loader.
            
            emb_numpy = extract_embedding(feature_extractor, img_path)
            features = torch.from_numpy(emb_numpy).unsqueeze(0) # (1, 512)
            
            emb_path = os.path.join(EMBEDDINGS_DIR, f"{filename}.pt")
            torch.save(features, emb_path)
        except Exception as e:
            print(f"Error processing {img_path}: {e}")

if __name__ == "__main__":
    # Create some sample images if empty
    if not os.listdir(DATASET_DIR):
        print("Creating sample images...")
        colors = ['red', 'green', 'blue', 'yellow', 'purple', 'orange']
        for c in colors:
            create_dummy_image(f"{c}.png", c)
            # Create a slight variation
            create_dummy_image(f"{c}_var.png", c)
            
    index_images()
    print("Seeding complete!")
