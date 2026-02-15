# Technical Explanation: Ancient Script Recognition

## 1. Why ResNet18?

**ResNet (Residual Network)** was chosen as the backbone for feature extraction for several key reasons:

*   **Deep Learning w/o Vanishing Gradients**: ResNet introduces "skip connections" (or residual blocks) that allow gradients to flow through the network more easily during backpropagation. This enables training deep networks without the performance degradation typically seen in plain deep networks.
*   **Transfer Learning Efficiency**: We use a ResNet18 model pre-trained on **ImageNet** (1.2 million images). The earlier layers of the network have already learned to detect fundamental visual features like edges, textures, and curves. These features are highly relevant for analyzing ancient scripts, allowing us to achieve high accuracy with a smaller dataset of symbols.
*   **Lightweight**: ResNet18 is the smallest variant of the ResNet family. It provides an excellent balance between performance (accuracy) and computational speed, making it suitable for a real-time web application even without a GPU.

## 2. Why Cosine Similarity?

We use Cosine Similarity instead of Euclidean Distance (L2) to compare image embeddings:

*   **Orientation vs. Magnitude**: Cosine similarity measures the cosine of the angle between two vectors, effectively comparing their *orientation* in the high-dimensional feature space. Euclidean distance measures the *magnitude* (length) of the difference.
*   **Robustness**: In image analysis, the "magnitude" of a vector can be affected by factors like lighting intensity or contrast. Two images of the same symbol (one bright, one dark) might be far apart in Euclidean distance but will have very similar orientation (vector direction). Cosine similarity captures this "semantic" similarity better, making it invariant to scaling and more robust for pattern matching.

## 3. Why Embeddings instead of Classification?

We designed the system as a **Similarity Search Engine** (Metric Learning approach) rather than a traditional **Classifier** (Softmax approach) for strategic reasons:

*   **Open-Set Recognition**: A classifier is trained on a fixed set of classes (e.g., "Symbol A", "Symbol B"). If a new, unknown symbol is uploaded, a classifier will try to force it into one of the known classes (incorrectly). Our embedding approach simply maps it to a point in space; if it is far from all known points, we know it's a new/unknown symbol.
*   **Few-Shot Learning**: To add a new symbol to a classifier, you must re-train the entire output layer (and likely the whole network) with many examples. With embeddings, we simply add a *single* reference image vector to our database (`embeddings/` folder), and the system can immediately recognize it. This allows the dataset to grow dynamically without model retraining.
*   **Scalability**: We can easily scale to thousands of symbol types without growing the model size; we only increase the size of the vector retrieval database, which is computationally cheap to search.

## 4. Future Extension: Full Translation System

Moving from *symbol recognition* to *full translation* involves several advanced steps:

1.  **Object Detection (Localization)**:
    *   Currently, we process one cropped symbol.
    *   **Future**: Use **YOLO (You Only Look Once)** or **Faster R-CNN** to automatically detect and draw bounding boxes around *multiple* symbols in a full artifact image (e.g., a tablet or wall).

2.  **Sequence Modeling (NLP Connection)**:
    *   Scripts are languages, meaning order matters.
    *   **Future**: Feed the sequence of recognized symbols into a Recurrent Neural Network (**LSTM**) or a **Transformer** (like BERT/GPT) trained on the syntax of the ancient language. This allows the system to predict missing symbols based on context and translate lines of symbols into modern text.

3.  **Graph Neural Networks (GNNs)**:
    *   Some ancient scripts are not linear (left-to-right) but spatial.
    *   **Future**: Use GNNs to model the spatial relationships between symbols, allowing for the translation of non-linear inscriptions or complex glyph arrangements.
