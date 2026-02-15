import torch
from torchvision import transforms
from PIL import Image
import os
import glob

# Image transformation pipeline
transform_pipeline = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

def process_image(image: Image.Image):
    """
    Process PIL image to tensor for model input.
    Returns tensor of shape (1, 3, 224, 224).
    """
    # Ensure RGB
    if image.mode != 'RGB':
        image = image.convert('RGB')
    
    return transform_pipeline(image).unsqueeze(0)

def compute_similarity(embedding, db_embeddings, top_k=5):
    """
    Compute cosine similarity between one embedding and a database of embeddings.
    embedding: (1, D)
    db_embeddings: (N, D)
    top_k: Number of top matches to return
    Returns: values, indices of sorted similarity (descending)
    """
    if db_embeddings.size(0) == 0:
        return torch.tensor([]), torch.tensor([])
        
    sims = torch.nn.functional.cosine_similarity(embedding, db_embeddings)
    # Sort descending
    values, indices = torch.sort(sims, descending=True)
    
    # Return top K
    return values[:top_k], indices[:top_k]

def extract_embedding(model, image_path):
    """
    Extract features from an image file.
    Args:
        model: Loaded FeatureExtractor model
        image_path: Path to the image file
    Returns:
        numpy array: Flattened embedding vector
    """
    img = Image.open(image_path)
    # process_image returns (1, 3, 224, 224)
    img_tensor = process_image(img)
    
    # Move tensor to same device as model
    device = next(model.parameters()).device
    img_tensor = img_tensor.to(device)
    
    with torch.no_grad():
        features = model(img_tensor)
        
    # Flatten and convert to numpy
    return features.flatten().cpu().numpy()
