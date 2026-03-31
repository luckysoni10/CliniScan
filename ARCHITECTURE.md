# CliniScan AI - Architecture & Data Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      BROWSER (Client)                           │
│                   (Next.js Frontend)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              page.tsx (Main App Component)               │  │
│  │  - State Management (React Hooks)                       │  │
│  │  - Page Navigation (Landing vs App)                     │  │
│  │  - Tab Switching (Analysis vs Batch)                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│         ↓                                    ↓                   │
│  ┌──────────────────────┐         ┌──────────────────────┐     │
│  │  Landing Page        │         │  Application Page    │     │
│  │  (Hero Component)    │         │  (Tab Interface)     │     │
│  │  - Features grid     │         │                      │     │
│  │  - Stats display     │         ├─────────────────────┤     │
│  │  - CTA buttons       │         │ Analysis Tab         │     │
│  └──────────────────────┘         │ - Image upload       │     │
│                                    │ - Configuration UI   │     │
│                                    │ - Results display    │     │
│                                    ├─────────────────────┤     │
│                                    │ Batch Tab            │     │
│                                    │ - Multi-upload       │     │
│                                    │ - Results table      │     │
│                                    │ - CSV export         │     │
│                                    └──────────────────────┘     │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │            Shared Components                             │  │
│  │  - Navigation (sticky top bar)                          │  │
│  │  - Toast notifications                                  │  │
│  │  - Particles (background animation)                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
         ↓ (HTTP Requests with FormData)
┌─────────────────────────────────────────────────────────────────┐
│              Next.js Server (API Routes)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐                   │
│  │  /api/predict/   │  │                  │                   │
│  │  classify        │  │  - Validate file │                   │
│  │  - Extract params│  │  - Forward to    │                   │
│  │  - Validate input│  │    backend       │                   │
│  │  - Call backend  │  │  - Transform     │                   │
│  │  - Return result │  │    response      │                   │
│  └──────────────────┘  └──────────────────┘                   │
│         ↓                      ↓                               │
│  ┌──────────────────┐  ┌──────────────────┐                   │
│  │  /api/predict/   │  │  /api/predict/   │                   │
│  │  detect          │  │  gradcam         │                   │
│  └──────────────────┘  └──────────────────┘                   │
│         ↓                      ↓                               │
│  ┌─────────────────────────────────────┐                      │
│  │  /api/predict/batch                 │                      │
│  │  - Process multiple files           │                      │
│  │  - Aggregate results                │                      │
│  └─────────────────────────────────────┘                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
         ↓ (HTTP Requests with FormData)
┌─────────────────────────────────────────────────────────────────┐
│          Python Backend (Your Implementation)                   │
│       (Flask, FastAPI, Django, etc.)                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              /classify Endpoint                          │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │ 1. Load image from FormData                       │ │  │
│  │  │ 2. Preprocess image                               │ │  │
│  │  │ 3. Run ML model inference                         │ │  │
│  │  │ 4. Filter by threshold                            │ │  │
│  │  │ 5. Return probabilities for 14 pathologies       │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              /detect Endpoint                            │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │ 1. Load image from FormData                       │ │  │
│  │  │ 2. Preprocess image                               │ │  │
│  │  │ 3. Run object detection model                     │ │  │
│  │  │ 4. Filter by confidence threshold                 │ │  │
│  │  │ 5. Draw bounding boxes on image                   │ │  │
│  │  │ 6. Return boxes + annotated image (base64)       │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              /gradcam Endpoint                           │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │ 1. Load image from FormData                       │ │  │
│  │  │ 2. Preprocess image                               │ │  │
│  │  │ 3. Generate Grad-CAM heatmap                      │ │  │
│  │  │ 4. Get predicted class and confidence             │ │  │
│  │  │ 5. Return original + heatmap (base64)            │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              /batch Endpoint                             │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │ 1. Load all images from FormData                  │ │  │
│  │  │ 2. For each image:                                │ │  │
│  │  │    - Preprocess                                   │ │  │
│  │  │    - Run classification                           │ │  │
│  │  │    - Aggregate results                            │ │  │
│  │  │ 3. Return array of results                        │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              ML Models (Your Models)                     │  │
│  │  - Classification model (14 pathologies)               │  │
│  │  - Detection model (bounding box prediction)           │  │
│  │  - Grad-CAM visualization (attention maps)            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### Single Image Analysis Flow

```
User uploads image
        ↓
[Image Preview Display]
        ↓
User clicks "Classify"
        ↓
POST /api/predict/classify
    ├─ FormData: { file, threshold }
    ├─ Loading state: "classify"
    └─ Spinner displayed
        ↓
Next.js API Route
    ├─ Forward to Python backend
    └─ Return classification results
        ↓
Frontend receives response
    ├─ Parse: { detected[], all_probs[], threshold }
    ├─ Store in state
    └─ Loading state cleared
        ↓
[Display Classification Results]
    ├─ List of 14 pathologies
    ├─ Progress bars with probabilities
    ├─ Detected items highlighted
    └─ Toast notification: "Classification complete!"
```

### Detection with Annotated Image

```
User clicks "Detect"
        ↓
POST /api/predict/detect
    ├─ FormData: { file, confidence }
    └─ Loading state: "detect"
        ↓
Python Backend
    ├─ Run detection model
    ├─ Get bounding boxes: [{ class, confidence, bbox }]
    ├─ Draw boxes on image
    └─ Encode image as base64
        ↓
Frontend receives
    ├─ Boxes: [{ class, confidence, bbox }]
    ├─ Annotated image: "base64_png_string"
    └─ Total found count
        ↓
[Display Detection Results]
    ├─ Show annotated image with boxes
    ├─ List detected objects with confidence
    └─ Info: "Found X bounding boxes"
```

### Batch Processing Flow

```
User selects multiple files (1-50)
        ↓
[Thumbnail Grid Display]
    ├─ File previews
    ├─ Remove buttons for each
    └─ Total count
        ↓
User clicks "Start Batch Analysis"
        ↓
POST /api/predict/batch
    ├─ FormData: { files[], threshold }
    ├─ Loading state: true
    └─ Progress indication
        ↓
Python Backend
    ├─ For each file:
    │   ├─ Load image
    │   ├─ Run classification
    │   ├─ Filter by threshold
    │   └─ Store findings
    └─ Aggregate results
        ↓
Frontend receives
    └─ Results: [
        { filename, finding_count, findings[] },
        { filename, finding_count, findings[] },
        ...
       ]
        ↓
[Display Results Table]
    ├─ Filename | Findings | Status
    ├─ Color-code by findings count
    └─ CSV export button
        ↓
User clicks "Export CSV"
        ↓
Generate CSV file
    ├─ Headers: Filename, Findings Count, Findings
    ├─ Rows: data from results
    └─ Download to user's computer
```

## Component Hierarchy

```
Root: page.tsx
│
├─ Particles (Background)
│
├─ Navigation (Sticky top bar)
│
└─ Main Content (Conditional)
   │
   ├─ IF page === 'landing'
   │  └─ Hero
   │     ├─ Badge with pulse animation
   │     ├─ Heading with gradient
   │     ├─ Description
   │     ├─ CTA Buttons (Start Analysis, Batch Processing)
   │     ├─ Features Grid (3 cards)
   │     └─ Stats Display (3 cards)
   │
   └─ IF page === 'app'
      │
      ├─ IF activeMainTab === 'analysis'
      │  └─ AnalysisTab
      │     ├─ Left Column
      │     │  ├─ Upload Zone
      │     │  │  ├─ File input (hidden)
      │     │  │  ├─ Drag-drop area
      │     │  │  └─ Image preview (if uploaded)
      │     │  ├─ Configuration Card
      │     │  │  ├─ Threshold slider + presets
      │     │  │  └─ Confidence slider + presets
      │     │  ├─ Action Buttons (3 columns)
      │     │  │  ├─ Classify (blue gradient)
      │     │  │  ├─ Detect (purple gradient)
      │     │  │  └─ Grad-CAM (green gradient)
      │     │  └─ PDF Download Button
      │     │
      │     └─ Right Column (Results Panel)
      │        ├─ Tab Navigation
      │        │  ├─ Classification
      │        │  ├─ Detection
      │        │  └─ Grad-CAM
      │        │
      │        └─ Tab Content (Conditional)
      │           ├─ ClassificationResults Component
      │           │  ├─ Summary card
      │           │  ├─ Pathology list with progress bars
      │           │  └─ Detected conditions chips
      │           ├─ DetectionResults Component
      │           │  ├─ Summary card
      │           │  ├─ Annotated image
      │           │  ├─ Boxes list
      │           │  └─ Empty state message
      │           └─ GradCAMResults Component
      │              ├─ Prediction info
      │              └─ 2-column image grid
      │
      └─ IF activeMainTab === 'batch'
         └─ BatchTab
            ├─ Info Cards Grid (3 cards)
            │  ├─ Max Files: 50
            │  ├─ Est. Time: ~2 min
            │  └─ Export: CSV+PDF
            │
            ├─ Upload Zone (similar to Analysis)
            │
            ├─ File Grid
            │  ├─ Thumbnail previews
            │  └─ Remove buttons per file
            │
            ├─ Configuration Card
            │  └─ Threshold slider + presets
            │
            ├─ Action Buttons
            │  ├─ Start Batch Analysis (primary)
            │  └─ Clear All (outlined)
            │
            └─ Results Table (if results exist)
               ├─ Header: Results count + Export CSV button
               ├─ Table rows:
               │  ├─ Filename
               │  ├─ Finding count (badge)
               │  └─ Status
               └─ Scrollable with max height

Toast (Fixed bottom-right, conditional)
│
├─ Success variant (green gradient)
│  ├─ CheckCircle icon
│  ├─ Message
│  └─ Close button
│
└─ Error variant (red gradient)
   ├─ AlertCircle icon
   ├─ Message
   └─ Close button
```

## State Management Architecture

```
page.tsx (Root State Container)
│
├─ Navigation State
│  ├─ page: 'landing' | 'app'
│  └─ activeMainTab: 'analysis' | 'batch'
│
├─ Analysis Tab State
│  ├─ imageFile: File | null
│  ├─ previewUrl: string
│  ├─ threshold: number (0.1 to 0.9)
│  ├─ confidence: number (0.1 to 0.9)
│  ├─ loading: '' | 'classify' | 'detect' | 'gradcam'
│  ├─ Results
│  │  ├─ classifyResult: ClassificationResult | null
│  │  ├─ detectResult: DetectionResult | null
│  │  └─ gradcamResult: GradCAMResult | null
│  └─ activeResultTab: 'classify' | 'detect' | 'gradcam'
│
├─ Batch Tab State
│  ├─ batchFiles: File[]
│  ├─ batchThreshold: number
│  ├─ batchLoading: boolean
│  └─ batchResults: BatchResult[]
│
├─ Global UI State
│  ├─ toast: { message, type } | null
│  └─ Callbacks
│     ├─ handleImageSelect()
│     ├─ handleClassify()
│     ├─ handleDetect()
│     ├─ handleGradCAM()
│     ├─ handleStartBatch()
│     └─ handleExportCSV()
```

## API Request/Response Format

### Classification Request
```
POST /api/predict/classify?threshold=0.4

Headers:
  Content-Type: multipart/form-data

Body (FormData):
  file: <binary image data>
```

### Classification Response
```json
{
  "detected": ["Pneumonia", "Infiltration"],
  "all_probs": [
    { "class": "Pneumonia", "probability": 0.85 },
    { "class": "Infiltration", "probability": 0.72 },
    { "class": "Normal", "probability": 0.15 },
    ...
  ],
  "threshold": 0.4
}
```

### Detection Request
```
POST /api/predict/detect?confidence=0.35

Body (FormData):
  file: <binary image data>
```

### Detection Response
```json
{
  "boxes": [
    {
      "class": "Pneumonia",
      "confidence": 0.92,
      "bbox": [100, 150, 200, 250]
    },
    ...
  ],
  "annotated_image": "iVBORw0KGgo...base64_encoded_png_image...",
  "total_found": 2
}
```

### Grad-CAM Request
```
POST /api/predict/gradcam

Body (FormData):
  file: <binary image data>
```

### Grad-CAM Response
```json
{
  "predicted_class": "Pneumonia",
  "confidence": 0.87,
  "original_image": "iVBORw0KGgo...base64_encoded_png_image...",
  "heatmap_image": "iVBORw0KGgo...base64_encoded_png_image..."
}
```

### Batch Processing Request
```
POST /api/predict/batch?threshold=0.4

Body (FormData):
  files: <binary image 1>
  files: <binary image 2>
  files: <binary image 3>
  ...
```

### Batch Processing Response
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
    },
    ...
  ]
}
```

## Error Handling Flow

```
User Action
    ↓
Try-Catch Block
    ├─ If Success
    │  ├─ Update state
    │  └─ Show success toast
    │
    └─ If Error
       ├─ Log error to console
       ├─ Parse error message
       ├─ Show error toast
       ├─ Reset loading state
       └─ User can retry
```

## Performance Optimization Points

```
Frontend Optimizations:
├─ CSS animations (GPU-accelerated)
├─ Image lazy loading
├─ Component memoization (useCallback)
├─ Event handler debouncing
└─ Conditional rendering

Backend Optimization Points:
├─ Model caching in memory
├─ Batch processing
├─ Image preprocessing optimization
├─ Result caching by image hash
└─ Connection pooling

Network Optimizations:
├─ Base64 encoding for images
├─ Gzip compression
├─ CDN for static assets
└─ Keep-alive connections
```

## Security Architecture

```
Frontend Security:
├─ Input validation (file type check)
├─ HTTPS only in production
├─ XSS prevention via React escaping
├─ CSRF tokens (if needed)
└─ No sensitive data in localStorage

Backend Security:
├─ CORS configuration
├─ Rate limiting
├─ Request validation
├─ File size limits
├─ Authentication/authorization
├─ SQL injection prevention (if DB used)
└─ Logging & monitoring

API Security:
├─ HTTPS/TLS encryption
├─ JWT/Bearer tokens
├─ Request signing
├─ IP whitelisting (optional)
└─ Request timeout handling
```

This architecture provides a clean separation of concerns and enables easy scaling and maintenance of the application.
