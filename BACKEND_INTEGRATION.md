# CliniScan AI - Backend Integration Guide

This document explains how to connect the CliniScan AI frontend to your Python backend.

## Overview

The frontend is a Next.js TypeScript application with API routes that currently use mock data. You need to connect these routes to your Python backend (Flask, FastAPI, Django, etc.).

## API Endpoints

### 1. Classification Endpoint
**Route:** `/api/predict/classify`  
**File:** `app/api/predict/classify/route.ts`

**Frontend Call:**
```typescript
const response = await fetch(`/api/predict/classify?threshold=${threshold}`, {
  method: 'POST',
  body: formData, // FormData with 'file' field
})
const data = await response.json()
```

**Expected Response:**
```json
{
  "detected": ["Pneumonia", "Infiltration"],
  "all_probs": [
    { "class": "Pneumonia", "probability": 0.85 },
    { "class": "Normal", "probability": 0.15 },
    ...
  ],
  "threshold": 0.4
}
```

**Implementation:**
Replace the mock response in `app/api/predict/classify/route.ts`:

```typescript
// TODO: Forward to your Python backend
const backendUrl = process.env.PYTHON_BACKEND_URL || 'http://localhost:5000'
const backendResponse = await fetch(`${backendUrl}/classify`, {
  method: 'POST',
  body: formData,
  headers: {
    'X-Threshold': threshold.toString()
  }
})
const result = await backendResponse.json()
return NextResponse.json(result)
```

---

### 2. Detection Endpoint
**Route:** `/api/predict/detect`  
**File:** `app/api/predict/detect/route.ts`

**Frontend Call:**
```typescript
const response = await fetch(`/api/predict/detect?confidence=${confidence}`, {
  method: 'POST',
  body: formData,
})
const data = await response.json()
```

**Expected Response:**
```json
{
  "boxes": [
    { "class": "Pneumonia", "confidence": 0.92, "bbox": [x, y, w, h] },
    { "class": "Infiltration", "confidence": 0.78, "bbox": [x, y, w, h] }
  ],
  "annotated_image": "base64_png_string",
  "total_found": 2
}
```

**Key Points:**
- `bbox`: [x, y, width, height] format
- `annotated_image`: Base64-encoded PNG with bounding boxes drawn
- Return empty `boxes` array if no detections found

---

### 3. Grad-CAM Endpoint
**Route:** `/api/predict/gradcam`  
**File:** `app/api/predict/gradcam/route.ts`

**Frontend Call:**
```typescript
const response = await fetch('/api/predict/gradcam', {
  method: 'POST',
  body: formData,
})
const data = await response.json()
```

**Expected Response:**
```json
{
  "predicted_class": "Pneumonia",
  "confidence": 0.87,
  "original_image": "base64_png_string",
  "heatmap_image": "base64_png_string"
}
```

**Key Points:**
- Both images must be Base64-encoded PNG strings
- Use jet or similar colormap for heatmap visualization
- Include original image for side-by-side comparison

---

### 4. Batch Processing Endpoint
**Route:** `/api/predict/batch`  
**File:** `app/api/predict/batch/route.ts`

**Frontend Call:**
```typescript
const response = await fetch(`/api/predict/batch?threshold=${threshold}`, {
  method: 'POST',
  body: formData, // FormData with multiple 'files' fields
})
const data = await response.json()
```

**Expected Response:**
```json
{
  "results": [
    {
      "filename": "image1.jpg",
      "finding_count": 2,
      "findings": ["Pneumonia", "Infiltration"]
    },
    {
      "filename": "image2.jpg",
      "finding_count": 0,
      "findings": []
    }
  ]
}
```

**Key Points:**
- Process all files in the FormData
- Return results in same order as input
- `finding_count` should match `findings` array length

---

## Implementation Examples

### Example 1: Flask Backend

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
from PIL import Image
import io

app = Flask(__name__)
CORS(app)

# Your ML model loading here
# model = load_model(...)

@app.route('/classify', methods=['POST'])
def classify():
    threshold = request.headers.get('X-Threshold', 0.4, type=float)
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    image = Image.open(file.stream)
    
    # Your classification logic
    predictions = model.predict(image)
    
    detected = [p['class'] for p in predictions if p['probability'] > threshold]
    
    return jsonify({
        'detected': detected,
        'all_probs': predictions,
        'threshold': threshold
    })

@app.route('/detect', methods=['POST'])
def detect():
    confidence = request.headers.get('X-Confidence', 0.35, type=float)
    file = request.files['file']
    image = Image.open(file.stream)
    
    # Your detection logic
    boxes, annotated = model.detect(image, confidence)
    
    # Convert annotated image to base64
    img_buffer = io.BytesIO()
    annotated.save(img_buffer, format='PNG')
    img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
    
    return jsonify({
        'boxes': boxes,
        'annotated_image': img_base64,
        'total_found': len(boxes)
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

### Example 2: FastAPI Backend

```python
from fastapi import FastAPI, File, UploadFile, Header
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import base64
from PIL import Image
import io

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/classify")
async def classify(
    file: UploadFile = File(...),
    x_threshold: float = Header(0.4)
):
    contents = await file.read()
    image = Image.open(io.BytesIO(contents))
    
    # Your classification logic
    predictions = model.predict(image)
    
    detected = [p['class'] for p in predictions if p['probability'] > x_threshold]
    
    return {
        'detected': detected,
        'all_probs': predictions,
        'threshold': x_threshold
    }

@app.post("/detect")
async def detect(
    file: UploadFile = File(...),
    x_confidence: float = Header(0.35)
):
    contents = await file.read()
    image = Image.open(io.BytesIO(contents))
    
    boxes, annotated = model.detect(image, x_confidence)
    
    # Convert to base64
    img_buffer = io.BytesIO()
    annotated.save(img_buffer, format='PNG')
    img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
    
    return {
        'boxes': boxes,
        'annotated_image': img_base64,
        'total_found': len(boxes)
    }
```

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
# Python backend URL
PYTHON_BACKEND_URL=http://localhost:5000

# Or for production
PYTHON_BACKEND_URL=https://your-backend-domain.com

# Optional: API authentication token
API_AUTH_TOKEN=your_secret_token
```

Then uncomment and update the backend URL in each API route.

---

## Testing the Integration

### 1. Start your Python backend
```bash
# Flask
python app.py

# FastAPI
uvicorn main:app --reload
```

### 2. Update the API route with your backend URL
```typescript
const backendUrl = process.env.PYTHON_BACKEND_URL || 'http://localhost:5000'
```

### 3. Test via the frontend
- Open the web app in your browser
- Upload a test X-ray image
- Click "Classify", "Detect", or "Grad-CAM"
- Check the console for any errors

### 4. CORS Configuration
Your backend must allow CORS requests from your frontend domain:

**Flask:**
```python
from flask_cors import CORS
CORS(app)
```

**FastAPI:**
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Troubleshooting

### Issue: 413 Payload Too Large
**Solution:** Increase file upload limit in your backend
- Flask: `app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024`
- FastAPI: Use `max_upload_size` parameter

### Issue: CORS errors
**Solution:** Ensure your backend has CORS enabled for your frontend domain

### Issue: Images not displaying
**Solution:** Verify Base64 encoding:
```python
# Correct format
base64_string = base64.b64encode(image_bytes).decode()

# Use in frontend
<img src={`data:image/png;base64,${base64_string}`} />
```

### Issue: Timeout errors
**Solution:** Implement request timeouts in frontend:
```typescript
const controller = new AbortController()
const timeoutId = setTimeout(() => controller.abort(), 30000) // 30s timeout

try {
  const response = await fetch(url, { signal: controller.signal })
} finally {
  clearTimeout(timeoutId)
}
```

---

## Data Format Reference

### Classification Probability Ranges
- 0.0 - 1.0 (displayed as percentage in UI)
- Values above threshold are marked as "detected"

### Detection Bounding Box Format
- `[x, y, width, height]` in pixel coordinates
- x, y: top-left corner position
- width, height: box dimensions

### Confidence Levels
- Used in detection confidence slider (0.1 - 0.9)
- Controls which boxes are returned
- Lower = more detections, higher = fewer but more confident

---

## Security Considerations

1. **Authentication:** Add API authentication tokens:
```typescript
headers: {
  'Authorization': `Bearer ${process.env.API_AUTH_TOKEN}`
}
```

2. **Input Validation:** Validate file types on backend:
```python
allowed_types = {'image/jpeg', 'image/png', 'image/gif'}
if file.content_type not in allowed_types:
    return error
```

3. **Rate Limiting:** Prevent abuse:
```python
from flask_limiter import Limiter
limiter = Limiter(app, key_func=lambda: request.remote_addr)

@app.route('/classify')
@limiter.limit("10/minute")
def classify():
    ...
```

4. **HTTPS Only:** Use HTTPS in production:
```typescript
const backendUrl = process.env.PYTHON_BACKEND_URL
// Must use https:// in production
```

---

## Performance Tips

1. **Image Optimization:** Resize images before sending
```typescript
// Resize to max 512x512 to reduce payload
const resizedBlob = await resizeImage(imageFile, 512, 512)
```

2. **Batch Processing:** Process multiple images efficiently
3. **Caching:** Cache results for identical images (by hash)
4. **Async Processing:** For large batch jobs, use background tasks

---

## Support

For issues or questions:
1. Check the mock responses in the API routes
2. Review the expected JSON structures above
3. Enable debug logging in both frontend and backend
4. Check browser console for errors
5. Monitor network requests in DevTools

Good luck with your deployment! 🚀
