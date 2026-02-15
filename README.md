# Ancient Script Recognition AI

A full-stack web application that uses Deep Learning (ResNet18) to identify and analyze ancient symbols and scripts.

![Full Stack Architecture](https://img.shields.io/badge/Architecture-Next.js%20%2B%20FastAPI%20%2B%20PyTorch-amber)
![Docker](https://img.shields.io/badge/Docker-Ready-blue)

## System Architecture

```mermaid
graph LR
    User([User]) -->|Upload Image| Frontend[Frontend Next.js]
    Frontend -->|POST /analyze| FastAPI[FastAPI Backend]
    
    subgraph "Inference Pipeline"
    FastAPI -->|Preprocess| ResNet[ResNet18 Model]
    ResNet -->|Feature Extraction| Embedding[512-dim Embedding]
    end
    
    subgraph "Similarity Search"
    Embedding -->|Query Vector| SimEngine[Similarity Engine]
    SimEngine <-->|Cosine Distance| Database[(Vector DB)]
    SimEngine -->|Ranked Matches| Response[JSON Response]
    end
    
    Response -->|Return Data| FastAPI
    FastAPI -->|Display Results| Frontend
```

## Features

- **Upload & Analyze**: Upload images of ancient symbols to get instant predictions.
- **Similarity Search**: Finds the top 5 most similar symbols in the dataset using Cosine Similarity.
- **Clustering Visualization**: Interactive 2D scatter plot (PCA) showing the semantic relationships between symbols.
- **Dashboard**: Real-time statistics on the dataset, model accuracy, and user activity.
- **Modern UI**: Clean, academic aesthetic built with Next.js and Tailwind CSS.

## Tech Stack

- **Frontend**: Next.js 13+ (App Router), Tailwind CSS, Chart.js, Lucide React
- **Backend**: FastAPI, PyTorch (ResNet18), Scikit-learn, Pillow
- **Data**: In-memory vector database (backed by file storage)

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.9+
- Docker (optional)

### Method 1: Docker (Recommended)

1. **Build and Run**:
   ```bash
   docker-compose up --build
   ```
2. **Access**:
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Method 2: Manual Setup

#### Backend

1. Navigate to backend:
   ```bash
   cd backend
   ```
2. Create virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run server:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

#### Frontend

1. Navigate to frontend:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000)

## API Endpoints

- `POST /upload`: Upload a new image to the dataset.
- `POST /analyze`: Analyze an image (extract embedding -> similarity search).
- `GET /cluster-data`: Get 2D coordinates for visualization.
- `GET /stats`: Get dashboard statistics.

## Project Structure

```
├── backend/
│   ├── dataset/        # Image functionality
│   ├── embeddings/     # Extracted features (.pt files)
│   ├── main.py         # API Endpoints
│   ├── model.py        # ResNet18 Feature Extractor
│   ├── utils.py        # Helper functions
│   └── Dockerfile
├── frontend/
│   ├── src/app/        # Next.js Pages
│   ├── src/components/ # React Components
│   └── Dockerfile
└── docker-compose.yml
```
