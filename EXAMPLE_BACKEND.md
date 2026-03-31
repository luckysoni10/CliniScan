# CliniScan AI - Example Backend Implementation

This guide provides complete example implementations for connecting CliniScan AI to your Python backend.

## Quick Start with FastAPI (Recommended)

FastAPI is recommended due to async support and automatic OpenAPI documentation.

### 1. Create Virtual Environment

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install fastapi uvicorn python-multipart python-dotenv pillow numpy opencv-python
```

### 3. Create Backend Server

**`main.py`**

```python
from fastapi import FastAPI, File, UploadFile, Header
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import base64
import io
from PIL import Image
import numpy as np
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="CliniScan AI Backend")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://your-frontend-domain.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock model class - Replace with your actual ML model
class MockChestXRayModel:
    """
    Replace this with your actual TensorFlow/PyTorch model.
    
    Example:
        self.model = tf.keras.models.load_model('path/to/model.h5')
        self.class_names = ['Pneumonia', 'Normal', ...]
    """
    
    def __init__(self):
        self.pathologies = [
            'Pneumonia', 'Infiltration', 'Normal', 'Consolidation',
            'Atelectasis', 'Nodule', 'Effusion', 'Pleural_Thickening',
            'Cardiomegaly', 'Fracture', 'Fibrosis', 'Edema',
            'Hernia', 'Mass'
        ]
    
    def classify(self, image: Image.Image) -> dict:
        """
        Classify chest X-ray image.
        
        Args:
            image: PIL Image object
            
        Returns:
            dict with probabilities for each pathology
        """
        # TODO: Replace with actual model inference
        # image_array = np.array(image).astype('float32') / 255.0
        # image_array = cv2.resize(image_array, (224, 224))
        # predictions = self.model.predict(np.expand_dims(image_array, 0))[0]
        
        # Mock predictions
        import random
        predictions = {}
        base_prob = random.random()
        
        for pathology in self.pathologies:
            prob = base_prob * random.random()
            predictions[pathology] = min(max(prob, 0.0), 1.0)
        
        return predictions
    
    def detect(self, image: Image.Image) -> list:
        """
        Detect lesions in chest X-ray.
        
        Args:
            image: PIL Image object
            
        Returns:
            list of detections with bounding boxes
        """
        # TODO: Replace with actual model inference
        # detections = self.model.detect(image)
        
        # Mock detections
        h, w = image.size
        detections = [
            {
                'class': 'Pneumonia',
                'confidence': 0.92,
                'bbox': [int(w*0.2), int(h*0.2), int(w*0.3), int(h*0.4)]
            },
            {
                'class': 'Infiltration',
                'confidence': 0.78,
                'bbox': [int(w*0.1), int(h*0.3), int(w*0.2), int(h*0.3)]
            }
        ]
        
        return detections
    
    def generate_gradcam(self, image: Image.Image, target_class: str) -> tuple:
        """
        Generate Grad-CAM heatmap.
        
        Args:
            image: PIL Image object
            target_class: class name to explain
            
        Returns:
            tuple of (original_image, heatmap_image) as PIL Images
        """
        # TODO: Replace with actual Grad-CAM generation
        # heatmap = self.model.generate_gradcam(image, target_class)
        
        # Mock heatmap - create a simple gradient
        heatmap = Image.new('RGB', image.size, color=(255, 0, 0))
        
        return image, heatmap

# Initialize model
model = MockChestXRayModel()

def image_to_base64(image: Image.Image) -> str:
    """Convert PIL Image to Base64 string"""
    buffer = io.BytesIO()
    image.save(buffer, format='PNG')
    img_base64 = base64.b64encode(buffer.getvalue()).decode()
    return img_base64

def base64_to_image(b64_string: str) -> Image.Image:
    """Convert Base64 string to PIL Image"""
    image_data = base64.b64decode(b64_string)
    image = Image.open(io.BytesIO(image_data))
    return image

@app.get("/health")
async def health_check():
    """Check if API is running"""
    return {"status": "healthy", "service": "CliniScan AI Backend"}

@app.post("/classify")
async def classify(
    file: UploadFile = File(...),
    x_threshold: float = Header(0.4)
):
    """
    Classify chest X-ray for pathologies.
    
    Args:
        file: Uploaded X-ray image
        x_threshold: Classification threshold (from header)
        
    Returns:
        Classification results with probabilities
    """
    try:
        # Read and validate image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert('RGB')
        
        # Run classification
        all_probs = model.classify(image)
        
        # Filter detected conditions
        detected = [
            pathology for pathology, prob in all_probs.items()
            if prob > x_threshold
        ]
        
        # Format response
        all_probs_list = [
            {"class": pathology, "probability": float(prob)}
            for pathology, prob in all_probs.items()
        ]
        
        return JSONResponse({
            "detected": detected,
            "all_probs": all_probs_list,
            "threshold": x_threshold
        })
    
    except Exception as e:
        return JSONResponse(
            {"error": f"Classification failed: {str(e)}"},
            status_code=500
        )

@app.post("/detect")
async def detect(
    file: UploadFile = File(...),
    x_confidence: float = Header(0.35)
):
    """
    Detect lesions in chest X-ray with bounding boxes.
    
    Args:
        file: Uploaded X-ray image
        x_confidence: Confidence threshold (from header)
        
    Returns:
        Detection results with annotated image
    """
    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert('RGB')
        
        # Run detection
        detections = model.detect(image)
        
        # Filter by confidence
        filtered_boxes = [
            box for box in detections
            if box['confidence'] > x_confidence
        ]
        
        # Draw bounding boxes on image (copy to avoid modifying original)
        annotated = image.copy()
        draw = __import__('PIL.ImageDraw', fromlist=['ImageDraw']).Draw(annotated)
        
        for box in filtered_boxes:
            x, y, w, h = box['bbox']
            # Draw rectangle
            draw.rectangle([x, y, x+w, y+h], outline='red', width=2)
            # Draw label
            draw.text((x, y-10), f"{box['class']} {box['confidence']:.2f}", fill='red')
        
        # Convert to base64
        annotated_b64 = image_to_base64(annotated)
        
        return JSONResponse({
            "boxes": filtered_boxes,
            "annotated_image": annotated_b64,
            "total_found": len(filtered_boxes)
        })
    
    except Exception as e:
        return JSONResponse(
            {"error": f"Detection failed: {str(e)}"},
            status_code=500
        )

@app.post("/gradcam")
async def gradcam(file: UploadFile = File(...)):
    """
    Generate Grad-CAM visualization.
    
    Args:
        file: Uploaded X-ray image
        
    Returns:
        Original and heatmap images with prediction
    """
    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert('RGB')
        
        # Generate Grad-CAM (mock)
        original, heatmap = model.generate_gradcam(image, 'Pneumonia')
        
        # Convert to base64
        original_b64 = image_to_base64(original)
        heatmap_b64 = image_to_base64(heatmap)
        
        return JSONResponse({
            "predicted_class": "Pneumonia",
            "confidence": 0.87,
            "original_image": original_b64,
            "heatmap_image": heatmap_b64
        })
    
    except Exception as e:
        return JSONResponse(
            {"error": f"Grad-CAM generation failed: {str(e)}"},
            status_code=500
        )

@app.post("/batch")
async def batch_process(
    files: list[UploadFile] = File(...),
    x_threshold: float = Header(0.4)
):
    """
    Batch process multiple X-ray images.
    
    Args:
        files: List of uploaded images
        x_threshold: Classification threshold
        
    Returns:
        Batch processing results
    """
    try:
        results = []
        
        for file in files:
            try:
                # Read and classify
                contents = await file.read()
                image = Image.open(io.BytesIO(contents)).convert('RGB')
                all_probs = model.classify(image)
                
                # Filter detected
                detected = [
                    pathology for pathology, prob in all_probs.items()
                    if prob > x_threshold
                ]
                
                results.append({
                    "filename": file.filename,
                    "finding_count": len(detected),
                    "findings": detected
                })
            
            except Exception as e:
                results.append({
                    "filename": file.filename,
                    "finding_count": 0,
                    "findings": [],
                    "error": str(e)
                })
        
        return JSONResponse({"results": results})
    
    except Exception as e:
        return JSONResponse(
            {"error": f"Batch processing failed: {str(e)}"},
            status_code=500
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000))
    )
```

### 4. Create `.env` file

```env
# .env
PORT=5000
CORS_ORIGINS=http://localhost:3000,https://your-domain.com
```

### 5. Run Server

```bash
uvicorn main:app --reload --port 5000
```

Server will be available at `http://localhost:5000`

## Integration with Frontend

### Update Frontend Environment

**`.env.local`** in Next.js project:

```env
PYTHON_BACKEND_URL=http://localhost:5000
```

### Update API Routes

**`app/api/predict/classify/route.ts`**:

```typescript
export async function POST(request: NextRequest) {
  try {
    const threshold = parseFloat(
      request.nextUrl.searchParams.get('threshold') || '0.4'
    )
    const formData = await request.formData()

    const backendUrl = process.env.PYTHON_BACKEND_URL || 'http://localhost:5000'
    const response = await fetch(`${backendUrl}/classify`, {
      method: 'POST',
      body: formData,
      headers: {
        'X-Threshold': threshold.toString()
      }
    })

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      { error: 'Classification failed' },
      { status: 500 }
    )
  }
}
```

Repeat for other endpoints: `/detect`, `/gradcam`, `/batch`

## Using Flask Instead of FastAPI

If you prefer Flask:

```bash
pip install flask flask-cors python-dotenv pillow
```

**`flask_app.py`**:

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
from PIL import Image
import io
import base64

app = Flask(__name__)
CORS(app)

app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max file size

# Your model loading
# model = load_model(...)

@app.route('/classify', methods=['POST'])
def classify():
    threshold = float(request.headers.get('X-Threshold', 0.4))
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    try:
        image = Image.open(file.stream).convert('RGB')
        
        # Your classification logic here
        predictions = {
            'Pneumonia': 0.85,
            'Normal': 0.15,
            # ... more predictions
        }
        
        detected = [p for p, prob in predictions.items() if prob > threshold]
        
        return jsonify({
            'detected': detected,
            'all_probs': [
                {'class': c, 'probability': p}
                for c, p in predictions.items()
            ],
            'threshold': threshold
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

## Integrating Your Real Model

### With TensorFlow/Keras:

```python
from tensorflow.keras.models import load_model
import numpy as np
import cv2

class ChestXRayModel:
    def __init__(self, model_path):
        self.model = load_model(model_path)
        self.image_size = (224, 224)
        self.class_names = ['Pneumonia', 'Normal', ...]
    
    def preprocess(self, image):
        """Preprocess image for model"""
        image_array = np.array(image)
        image_resized = cv2.resize(image_array, self.image_size)
        image_normalized = image_resized.astype('float32') / 255.0
        return np.expand_dims(image_normalized, 0)
    
    def predict(self, image):
        """Run prediction"""
        preprocessed = self.preprocess(image)
        predictions = self.model.predict(preprocessed)[0]
        
        return {
            name: float(prob)
            for name, prob in zip(self.class_names, predictions)
        }

model = ChestXRayModel('path/to/your/model.h5')
```

### With PyTorch:

```python
import torch
from torchvision import transforms

class ChestXRayModel:
    def __init__(self, model_path):
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        self.model = torch.load(model_path).to(self.device)
        self.model.eval()
        
        self.preprocess = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406],
                               std=[0.229, 0.224, 0.225])
        ])
        
        self.class_names = ['Pneumonia', 'Normal', ...]
    
    def predict(self, image):
        """Run prediction"""
        input_tensor = self.preprocess(image).unsqueeze(0).to(self.device)
        
        with torch.no_grad():
            output = self.model(input_tensor)
        
        probabilities = torch.softmax(output, dim=1)[0]
        
        return {
            name: float(prob)
            for name, prob in zip(self.class_names, probabilities)
        }
```

## Testing

### Test with cURL

```bash
# Classification
curl -X POST http://localhost:5000/classify \
  -F "file=@path/to/xray.jpg" \
  -H "X-Threshold: 0.4"

# Batch
curl -X POST http://localhost:5000/batch \
  -F "files=@image1.jpg" \
  -F "files=@image2.jpg" \
  -H "X-Threshold: 0.4"
```

### Test with Python

```python
import requests

url = "http://localhost:5000/classify"
files = {"file": open("xray.jpg", "rb")}
headers = {"X-Threshold": "0.4"}

response = requests.post(url, files=files, headers=headers)
print(response.json())
```

## Production Deployment

### Using Gunicorn (Flask):

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 flask_app:app
```

### Using Uvicorn (FastAPI):

```bash
pip install gunicorn uvicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

### Using Docker:

```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000"]
```

Build and run:
```bash
docker build -t cliniscan-backend .
docker run -p 5000:5000 cliniscan-backend
```

## Performance Tips

1. **Model Optimization**: Use quantization and pruning
2. **Batching**: Process multiple images efficiently
3. **Caching**: Cache model predictions if inputs repeat
4. **GPU Support**: Use CUDA for faster inference
5. **Async Processing**: For long-running tasks, use Celery

## Next Steps

1. Replace mock predictions with your model
2. Add proper error handling and logging
3. Implement authentication and rate limiting
4. Add monitoring and health checks
5. Deploy to production server

Good luck! 🚀
