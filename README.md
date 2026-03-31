# CliniScan AI - Advanced Chest X-Ray Analysis Platform

A modern, animated web application built with Next.js 15, TypeScript, and Tailwind CSS for AI-powered chest X-ray analysis. Features real-time classification, object detection with bounding boxes, Grad-CAM visualization, and batch processing capabilities.

![CliniScan AI](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-16-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-blue)

## Features

### 🔍 Single Image Analysis
- **Classification**: Detect 14+ pathological conditions with high accuracy
- **Detection**: Identify and localize lesions with bounding boxes
- **Grad-CAM**: Visual explanations showing which regions influenced the decision
- **Configurable Thresholds**: Adjust sensitivity with preset options (Sensitive/Balanced/Precise)

### 📦 Batch Processing
- Process up to 50 images simultaneously
- Generate CSV reports with findings
- Progress tracking and result export
- Efficient processing with configurable thresholds

### 🎨 Modern UI/UX
- Smooth animations and transitions
- Responsive design (mobile, tablet, desktop)
- Dark mode ready (theme configuration included)
- Professional medical aesthetic
- Real-time loading states

### 🔗 Backend Integration Ready
- Mock API endpoints with comprehensive documentation
- Easy integration with Python backends (Flask, FastAPI, Django)
- FormData support for multipart uploads
- Base64 image encoding for results

## Tech Stack

- **Frontend Framework**: Next.js 15 (React 19.2)
- **Language**: TypeScript 5.7
- **Styling**: Tailwind CSS 4.2 + Custom animations
- **Icons**: Lucide React
- **UI Components**: shadcn/ui
- **State Management**: React Hooks (useState, useCallback)
- **API Routes**: Next.js API Routes (TypeScript)

## Project Structure

```
├── app/
│   ├── layout.tsx                  # Root layout with metadata
│   ├── page.tsx                   # Main app component (landing + analysis)
│   ├── globals.css                # Theme colors and animations
│   └── api/
│       └── predict/
│           ├── classify/route.ts  # Classification endpoint
│           ├── detect/route.ts    # Detection endpoint
│           ├── gradcam/route.ts   # Grad-CAM endpoint
│           └── batch/route.ts     # Batch processing endpoint
├── components/
│   ├── Navigation.tsx             # Top navigation bar
│   ├── Hero.tsx                   # Landing page hero section
│   ├── AnalysisTab.tsx           # Single image analysis UI
│   ├── BatchTab.tsx              # Batch processing UI
│   ├── Toast.tsx                 # Toast notifications
│   └── Particles.tsx             # Animated background
├── lib/
│   └── utils.ts                  # Utility functions (cn)
├── BACKEND_INTEGRATION.md        # Backend integration guide
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.mjs
```

## Installation & Setup

### Prerequisites
- Node.js 18+ 
- pnpm (or npm/yarn)

### Quick Start

1. **Clone or download the project**
```bash
cd cliniscan-ai
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Run the development server**
```bash
pnpm dev
```

4. **Open in browser**
Navigate to `http://localhost:3000`

## Usage

### Single Image Analysis

1. Click **"Start Analysis"** button or navigate to the Analysis tab
2. **Upload an X-ray image** by:
   - Dragging and dropping
   - Clicking the upload zone
   - Using the file picker
3. **Configure analysis**:
   - Adjust Classification Threshold (0.1-0.9)
   - Adjust Detection Confidence (0.1-0.9)
   - Use preset buttons for quick settings
4. **Run analyses**:
   - Click **Classify** for pathology detection
   - Click **Detect** for lesion localization
   - Click **Grad-CAM** for visual explanations
5. **View results** in the tabbed panel
6. **Download PDF** report with all findings

### Batch Processing

1. Click **"Batch Processing"** or navigate to the Batch tab
2. **Upload multiple images** (up to 50):
   - Drag and drop multiple files
   - Click to add more
   - Remove individual files with X button
3. **Configure threshold** (applies to all images)
4. Click **"Start Batch Analysis"**
5. **Export results as CSV** when complete

## API Integration

### Backend Connection

The frontend has 4 API endpoints with mock data. To connect to your Python backend:

1. **Read** `BACKEND_INTEGRATION.md` for detailed guide
2. **Update** environment variable:
```bash
# .env.local
PYTHON_BACKEND_URL=http://localhost:5000
# or for production
PYTHON_BACKEND_URL=https://your-backend.com
```

3. **Modify** API routes to forward requests to backend:
```typescript
// app/api/predict/classify/route.ts
const backendUrl = process.env.PYTHON_BACKEND_URL
const response = await fetch(`${backendUrl}/classify`, {
  method: 'POST',
  body: formData
})
```

### Expected Response Formats

**Classification:**
```json
{
  "detected": ["Pneumonia", "Infiltration"],
  "all_probs": [{"class": "Pneumonia", "probability": 0.85}],
  "threshold": 0.4
}
```

**Detection:**
```json
{
  "boxes": [{"class": "Pneumonia", "confidence": 0.92, "bbox": [x, y, w, h]}],
  "annotated_image": "base64_png_string",
  "total_found": 2
}
```

**Grad-CAM:**
```json
{
  "predicted_class": "Pneumonia",
  "confidence": 0.87,
  "original_image": "base64_png_string",
  "heatmap_image": "base64_png_string"
}
```

**Batch:**
```json
{
  "results": [
    {"filename": "image.jpg", "finding_count": 2, "findings": ["Pneumonia"]},
  ]
}
```

See `BACKEND_INTEGRATION.md` for detailed implementation examples.

## Color Theme

The application uses a professional medical AI theme:

- **Primary Blue**: `#2563eb` - Main actions and highlights
- **Secondary Purple**: `#7c3aed` - Secondary actions
- **Medical Green**: `#059669` - Success and positive feedback
- **Neutral Grays**: `#0f172a`, `#64748b`, `#e2e8f0` - Text, backgrounds
- **Error Red**: `#dc2626` - Errors and warnings

All colors are defined as CSS variables in `app/globals.css` for easy customization.

## Animations

The app includes smooth, performance-optimized animations:

- **fadeUp**: Staggered entrance animations for landing page
- **fadeIn**: Smooth visibility transitions
- **slide-in**: Lateral slide animations for notifications
- **spin-slow**: Gentle spinner for loading states
- **pulse**: Subtle pulsing for status indicators
- **float**: Floating background particle effect
- **scan-line**: Moving scan effect on images

All animations are GPU-accelerated and optimized for 60fps.

## Customization

### Modify Colors
Edit `app/globals.css`:
```css
:root {
  --accent: #2563eb;    /* Change primary color */
  --accent2: #7c3aed;   /* Change secondary color */
  --accent3: #059669;   /* Change success color */
}
```

### Adjust Animations
Edit animation keyframes in `app/globals.css` and customize duration/timing.

### Change Landing Page
Edit `components/Hero.tsx` to customize:
- Heading text and gradient
- Feature cards
- Statistics
- CTA buttons

### Customize Analysis UI
Edit `components/AnalysisTab.tsx`:
- Threshold range (currently 0.1-0.9)
- Confidence range
- Result tab names
- Result display format

## Performance Optimizations

- **Code Splitting**: Dynamic imports for heavy components
- **Image Optimization**: Base64 encoding for efficient transmission
- **GPU Animations**: Hardware-accelerated CSS transforms
- **Lazy Loading**: Images loaded on demand
- **Memoization**: useCallback for event handlers
- **Responsive Design**: Mobile-first approach

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Security Considerations

1. **HTTPS**: Use HTTPS in production
2. **CORS**: Configure backend CORS for your domain
3. **Authentication**: Add JWT/Bearer tokens for API calls
4. **Input Validation**: Validate file types (image/* only)
5. **Rate Limiting**: Implement on backend to prevent abuse
6. **Data Privacy**: Handle medical data according to HIPAA/regulations

## Troubleshooting

### Images Not Uploading
- Check file size limits
- Verify file is a valid image format
- Check browser console for errors

### API Errors
- Confirm backend is running and accessible
- Check CORS configuration on backend
- Verify environment variable is set correctly
- Check Network tab in DevTools

### Animations Stuttering
- Disable other background processes
- Check if GPU acceleration is enabled
- Use Chrome DevTools Performance tab

### Results Not Displaying
- Verify backend returns correct JSON format
- Check Base64 encoding of images
- Ensure images are valid PNG/JPG format

## Build & Deploy

### Development
```bash
pnpm dev
```

### Production Build
```bash
pnpm build
pnpm start
```

### Deploy to Vercel
```bash
vercel deploy
```

Or connect your GitHub repository to Vercel for automatic deployments.

### Environment Variables
Create `.env.production` for production:
```env
PYTHON_BACKEND_URL=https://api.your-domain.com
API_AUTH_TOKEN=your_secret_token
```

## Performance Metrics

Typical performance on modern hardware:
- **Landing Page Load**: <2 seconds
- **Image Upload**: <1 second
- **Classification API Call**: Depends on backend (mock: instant)
- **Full UI Interaction**: 60fps smooth animations

## Future Enhancements

- [ ] Patient history/database
- [ ] Multi-language support
- [ ] Dark mode toggle
- [ ] Export to DICOM format
- [ ] Comparison analysis between images
- [ ] Real-time collaboration
- [ ] Advanced filtering and search
- [ ] Integration with PACS systems
- [ ] Mobile native app

## Maintenance

### Update Dependencies
```bash
pnpm update
```

### TypeScript Checking
```bash
pnpm tsc --noEmit
```

### Code Linting
```bash
pnpm lint
```

## Support & Documentation

- **Backend Integration**: See `BACKEND_INTEGRATION.md`
- **API Endpoints**: See detailed comments in `app/api/predict/*/route.ts`
- **Component Props**: See JSDoc comments in component files
- **Tailwind Classes**: https://tailwindcss.com/docs
- **Lucide Icons**: https://lucide.dev

## License

This project is provided as-is for medical AI research and development.

## Contributing

Contributions are welcome! Please:
1. Follow the existing code style
2. Update types and add JSDoc comments
3. Test all features before submitting
4. Include animation and accessibility considerations

## Acknowledgments

- Built with [Next.js](https://nextjs.org)
- Styled with [Tailwind CSS](https://tailwindcss.com)
- Icons from [Lucide React](https://lucide.dev)
- Components from [shadcn/ui](https://ui.shadcn.com)

---

**Ready to deploy? 🚀**

1. Connect your backend API
2. Set environment variables
3. Deploy to production
4. Monitor and optimize performance

For questions or issues, refer to the backend integration guide or review the API route comments.

Happy analyzing! 🏥
