'use client'

import { useState, useCallback, useEffect } from 'react'
import { Navigation } from '@/components/Navigation'
import { Hero } from '@/components/Hero'
import { AnalysisTab } from '@/components/AnalysisTab'
import { BatchTab } from '@/components/BatchTab'
import { Toast } from '@/components/Toast'
import { Particles } from '@/components/Particles'

const API_BASE = 'https://luckysoni10-cliniscan-api.hf.space'

interface ClassificationResult {
  detected: string[]
  all_probs: Array<{ class: string; probability: number }>
  threshold: number
}

interface DetectionResult {
  boxes: Array<{ class: string; confidence: number; bbox: number[] }>
  annotated_image: string
  total_found: number
}

interface GradCAMResult {
  predicted_class: string
  confidence: number
  original_image: string
  heatmap_image: string
}

interface BatchResult {
  filename: string
  finding_count: number
  findings: string[]
}

export default function Home() {
  // Navigation
  const [page, setPage] = useState<'landing' | 'app'>('landing')
  const [activeMainTab, setActiveMainTab] = useState<'analysis' | 'batch'>('analysis')

  // Analysis tab state
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [threshold, setThreshold] = useState(0.4)
  const [confidence, setConfidence] = useState(0.35)
  const [loading, setLoading] = useState<string>('')
  const [classifyResult, setClassifyResult] = useState<ClassificationResult | null>(null)
  const [detectResult, setDetectResult] = useState<DetectionResult | null>(null)
  const [gradcamResult, setGradcamResult] = useState<GradCAMResult | null>(null)
  const [activeResultTab, setActiveResultTab] = useState<'classify' | 'detect' | 'gradcam'>(
    'classify'
  )

  // Batch tab state
  const [batchFiles, setBatchFiles] = useState<File[]>([])
  const [batchThreshold, setBatchThreshold] = useState(0.4)
  const [batchLoading, setBatchLoading] = useState(false)
  const [batchResults, setBatchResults] = useState<BatchResult[]>([])

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Show toast
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  // Image handling
  const handleImageSelect = useCallback((file: File, preview: string) => {
    setImageFile(file)
    setPreviewUrl(preview)
    setClassifyResult(null)
    setDetectResult(null)
    setGradcamResult(null)
    setActiveResultTab('classify')
  }, [])

  const handleImageRemove = useCallback(() => {
    setImageFile(null)
    setPreviewUrl('')
  }, [])

  // Classification
  const handleClassify = useCallback(async () => {
    setLoading('classify')
    try {
      const fd = new FormData()
      fd.append('file', imageFile!)
      const res = await fetch(
        API_BASE + '/predict/classify?threshold=' + threshold,
        { method: 'POST', body: fd }
      )
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const data = await res.json()
      setClassifyResult(data)
      setActiveResultTab('classify')
      showToast('Classification complete', 'success')
    } catch (err) {
      showToast('Failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'error')
    }
    setLoading('')
  }, [imageFile, threshold, showToast])

  // Detection
  const handleDetect = useCallback(async () => {
    setLoading('detect')
    try {
      const fd = new FormData()
      fd.append('file', imageFile!)
      const res = await fetch(
        API_BASE + '/predict/detect?confidence=' + confidence,
        { method: 'POST', body: fd }
      )
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const data = await res.json()
      setDetectResult(data)
      setActiveResultTab('detect')
      showToast('Detection complete', 'success')
    } catch (err) {
      showToast('Failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'error')
    }
    setLoading('')
  }, [imageFile, confidence, showToast])

  // Grad-CAM
  const handleGradCAM = useCallback(async () => {
    setLoading('gradcam')
    try {
      const fd = new FormData()
      fd.append('file', imageFile!)
      const res = await fetch(
        API_BASE + '/predict/gradcam',
        { method: 'POST', body: fd }
      )
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const data = await res.json()
      setGradcamResult(data)
      setActiveResultTab('gradcam')
      showToast('Grad-CAM complete', 'success')
    } catch (err) {
      showToast('Failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'error')
    }
    setLoading('')
  }, [imageFile, showToast])

  // Batch handling
  const handleBatchFilesSelect = useCallback((files: File[]) => {
    setBatchFiles(files)
  }, [])

  const handleBatchFileRemove = useCallback((index: number) => {
    setBatchFiles((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleBatchClearAll = useCallback(() => {
    setBatchFiles([])
    setBatchResults([])
  }, [])

  const handleStartBatch = useCallback(async () => {
    setBatchLoading(true)
    try {
      const fd = new FormData()
      batchFiles.forEach((f) => fd.append('files', f))
      const res = await fetch(
        API_BASE + '/predict/batch?threshold=' + batchThreshold,
        { method: 'POST', body: fd }
      )
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const data = await res.json()
      setBatchResults(data.results || [])
      showToast('Batch complete', 'success')
    } catch (err) {
      showToast('Batch failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'error')
    }
    setBatchLoading(false)
  }, [batchFiles, batchThreshold, showToast])

  const generatePDF = useCallback(() => {
    if (!classifyResult && !detectResult && !gradcamResult) {
      showToast('Run an analysis first', 'error')
      return
    }

    const cls = classifyResult
    const det = detectResult
    const cam = gradcamResult

    const html = '<!DOCTYPE html><html><head>' +
    '<title>CliniScan Report</title>' +
    '<style>' +
    '*{margin:0;padding:0;box-sizing:border-box}' +
    'body{font-family:Segoe UI,sans-serif;background:#fff;' +
    'color:#0f172a;padding:40px;font-size:13px}' +
    '.hdr{background:linear-gradient(135deg,#1e3a6b,#2563eb);' +
    'color:#fff;padding:28px 32px;border-radius:12px;margin-bottom:24px}' +
    '.hdr h1{font-size:22px;font-weight:700}' +
    '.hdr p{opacity:.75;font-size:12px;margin-top:4px}' +
    '.meta{display:flex;gap:16px;margin-top:12px;font-size:11px;opacity:.85}' +
    '.sec{margin-bottom:20px}' +
    '.st{font-size:11px;font-weight:700;text-transform:uppercase;' +
    'letter-spacing:.06em;color:#2563eb;margin-bottom:10px;' +
    'padding-bottom:6px;border-bottom:2px solid #eff6ff}' +
    '.row{display:flex;justify-content:space-between;align-items:center;' +
    'padding:7px 10px;border-radius:7px;margin-bottom:3px;background:#f8fafc}' +
    '.hit{background:#fff1f2;border-left:3px solid #ef4444}' +
    '.bar{height:5px;background:#e2e8f0;border-radius:3px;' +
    'width:130px;overflow:hidden;display:inline-block}' +
    '.fill{height:100%;border-radius:3px;' +
    'background:linear-gradient(90deg,#2563eb,#7c3aed)}' +
    '.b{padding:2px 7px;border-radius:99px;font-size:10px;font-weight:600}' +
    '.br{background:#fee2e2;color:#dc2626}' +
    '.bb{background:#dbeafe;color:#1d4ed8}' +
    '.mn{font-family:Courier New,monospace;font-size:11px;color:#475569}' +
    '.g2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px}' +
    '.mb{padding:14px;background:#f8fafc;border-radius:8px;font-size:12px}' +
    '.ft{margin-top:32px;padding-top:14px;border-top:1px solid #e2e8f0;' +
    'font-size:10px;color:#94a3b8;text-align:center}' +
    '</style></head><body>' +

    '<div class="hdr">' +
    '<h1>CliniScan AI Diagnostic Report</h1>' +
    '<p>Automated Chest X-ray Analysis</p>' +
    '<div class="meta">' +
    '<span>File: ' + (imageFile?.name || 'Unknown') + '</span>' +
    '<span>Date: ' + new Date().toLocaleString() + '</span>' +
    '<span>EfficientNet-B0 + YOLOv8s</span>' +
    '</div></div>' +

    (cls ? (
      '<div class="sec">' +
      '<div class="st">Classification Results</div>' +
      '<p style="margin-bottom:10px;color:#64748b;font-size:12px">' +
      (Number(cls.detected?.length || 0)) + ' findings above threshold ' +
      (Number(cls.threshold || threshold).toFixed(2)) + '</p>' +
      (cls.all_probs || []).slice(0, 14).map((r: any) => {
        const isDetected = r.detected === true
        const prob = Number(r.probability || 0)
        const className = String(r.class_name || r.class || 'Unknown')
        return '<div class="row' + (isDetected ? ' hit' : '') + '">' +
        '<span style="font-weight:' + (isDetected ? 600 : 400) + '">' +
        (isDetected ? '&#9888; ' : '') + className +
        '</span><div style="display:flex;align-items:center;gap:8px">' +
        '<div class="bar"><div class="fill" style="width:' +
        (prob * 100).toFixed(0) + '%"></div></div>' +
        '<span class="mn">' + (prob * 100).toFixed(1) + '%</span>' +
        (isDetected ? '<span class="b br">Detected</span>' : '') +
        '</div></div>'
      }).join('') +
      '</div>'
    ) : '') +

    (det ? (
      '<div class="sec">' +
      '<div class="st">Detection Results</div>' +
      '<p style="margin-bottom:10px;color:#64748b;font-size:12px">' +
      (Number(det.total_found || 0)) + ' bounding boxes detected</p>' +
      (det.boxes || []).map((b: any) => {
        const boxName = String(b.class_name || b.class || 'Unknown')
        const conf = Number(b.confidence || 0)
        return '<div class="row"><span>' + boxName + '</span>' +
        '<span class="b bb">' +
        (conf * 100).toFixed(1) + '%</span></div>'
      }).join('') +
      '</div>'
    ) : '') +

    (cam ? (
      '<div class="sec">' +
      '<div class="st">Grad-CAM Analysis</div>' +
      '<p style="color:#64748b;font-size:12px">Predicted: <strong>' +
      String(cam.predicted_class || 'Unknown') + '</strong> — ' +
      (Number(cam.confidence || 0) * 100).toFixed(1) + '% confidence</p>' +
      '</div>'
    ) : '') +

    '<div class="sec"><div class="st">Model Performance</div>' +
    '<div class="g2">' +
    '<div class="mb"><strong>EfficientNet-B0</strong> · Classification<br/>' +
    '<span class="mn">AUC 0.9046 · F1 0.2429 · Loss 0.1585</span><br/>' +
    '<span style="color:#94a3b8;font-size:11px">' +
    '5,000 images · AdamW · 5 epochs</span></div>' +
    '<div class="mb"><strong>YOLOv8s</strong> · Detection<br/>' +
    '<span class="mn">mAP50 0.1761 · mAP50-95 0.0790</span><br/>' +
    '<span style="color:#94a3b8;font-size:11px">' +
    '5,000 images · AdamW · 20 epochs</span></div>' +
    '</div></div>' +

    '<div class="ft">CliniScan AI · Lucky Soni · Batch B13 · VinBigData' +
    '<br/>AI-generated. Not a substitute for professional diagnosis.' +
    '</div></body></html>'

    const w = window.open('', '_blank')
    if (w) {
      w.document.write(html)
      w.document.close()
      setTimeout(() => { try { w.print() } catch(e) {} }, 700)
    } else {
      const blob = new Blob([html], { type: 'text/html' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'cliniscan-report.html'
      a.click()
    }
  }, [classifyResult, detectResult, gradcamResult, imageFile, threshold, showToast])

  const handleExportCSV = useCallback(() => {
    if (batchResults.length === 0) {
      showToast('No results to export', 'error')
      return
    }

    const headers = ['Filename', 'Findings Count', 'Findings']
    const rows = batchResults.map((r) => [
      String(r.filename || 'Unknown'),
      String(Number(r.finding_count || 0)),
      (r.findings || []).map((f) => String(f || '')).join('; '),
    ])

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'batch_results.csv'
    a.click()
    URL.revokeObjectURL(url)

    showToast('CSV exported successfully!', 'success')
  }, [batchResults, showToast])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Particles />

      {page === 'landing' ? (
        <>
          <Navigation />
          <Hero
            onStartAnalysis={() => {
              setPage('app')
              setActiveMainTab('analysis')
            }}
            onStartBatch={() => {
              setPage('app')
              setActiveMainTab('batch')
            }}
          />
        </>
      ) : (
        <>
          <Navigation
            showBackButton
            onBack={() => setPage('landing')}
            activeTab={activeMainTab}
            onTabChange={setActiveMainTab}
            apiStatus={true}
          />

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
            {activeMainTab === 'analysis' ? (
              <AnalysisTab
                imageFile={imageFile}
                previewUrl={previewUrl}
                onImageSelect={handleImageSelect}
                onImageRemove={handleImageRemove}
                threshold={threshold}
                onThresholdChange={setThreshold}
                confidence={confidence}
                onConfidenceChange={setConfidence}
                loading={loading}
                onClassify={handleClassify}
                onDetect={handleDetect}
                onGradCAM={handleGradCAM}
                classifyResult={classifyResult}
                detectResult={detectResult}
                gradcamResult={gradcamResult}
                activeResultTab={activeResultTab}
                onResultTabChange={setActiveResultTab}
                onGeneratePDF={generatePDF}
              />
            ) : (
              <BatchTab
                batchFiles={batchFiles}
                onFilesSelect={handleBatchFilesSelect}
                onFileRemove={handleBatchFileRemove}
                onClearAll={handleBatchClearAll}
                threshold={batchThreshold}
                onThresholdChange={setBatchThreshold}
                batchLoading={batchLoading}
                onStartBatch={handleStartBatch}
                batchResults={batchResults}
                onExportCSV={handleExportCSV}
              />
            )}
          </main>
        </>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
