import torch
import torch.nn as nn
from torchvision import models, transforms

class FeatureExtractor(nn.Module):
    def __init__(self):
        super(FeatureExtractor, self).__init__()
        # Load pre-trained ResNet18
        self.model = models.resnet18(weights=models.ResNet18_Weights.IMAGENET1K_V1)
        
        # Remove the last fully connected layer to get embeddings
        # ResNet18 structure: ... -> avgpool -> fc
        # We replace fc with Identity to get the 512-dim vector from avgpool
        self.model.fc = nn.Identity()
        
        # Set to eval mode
        self.model.eval()
        
    def forward(self, x):
        # x shape: (Batch, 3, H, W)
        with torch.no_grad():
            features = self.model(x)
        return features
