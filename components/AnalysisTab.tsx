'use client'

import { useState, useRef, useCallback } from 'react'
import {
  Upload,
  Zap,
  ScanLine,
  Eye,
  Download,
  X,
  AlertCircle,
  CheckCircle,
  RefreshCw,
} from 'lucide-react'

interface ClassificationResult {
  detected: Array<{ class_id?: number; class_name?: string; probability?: number }>
  all_probs: Array<{ class_id?: number; class_name?: string; class?: string; probability: number; detected?: boolean }>
  threshold: number
}

interface DetectionResult {
  boxes: Array<{ class_id?: number; class?: string; class_name?: string; confidence: number; bbox?: number[] }>
  annotated_image: string
  total_found: number
}

interface GradCAMResult {
  predicted_class: string
  confidence: number
  original_image: string
  heatmap_image: string
}

interface AnalysisTabProps {
  imageFile: File | null
  previewUrl: string
  onImageSelect: (file: File, preview: string) => void
  onImageRemove: () => void
  threshold: number
  onThresholdChange: (value: number) => void
  confidence: number
  onConfidenceChange: (value: number) => void
  loading: string
  onClassify: () => Promise<void>
  onDetect: () => Promise<void>
  onGradCAM: () => Promise<void>
  classifyResult: ClassificationResult | null
  detectResult: DetectionResult | null
  gradcamResult: GradCAMResult | null
  activeResultTab: 'classify' | 'detect' | 'gradcam'
  onResultTabChange: (tab: 'classify' | 'detect' | 'gradcam') => void
  onGeneratePDF: () => void
}

export function AnalysisTab({
  imageFile,
  previewUrl,
  onImageSelect,
  onImageRemove,
  threshold,
  onThresholdChange,
  confidence,
  onConfidenceChange,
  loading,
  onClassify,
  onDetect,
  onGradCAM,
  classifyResult,
  detectResult,
  gradcamResult,
  activeResultTab,
  onResultTabChange,
  onGeneratePDF,
}: AnalysisTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const files = e.dataTransfer.files
    if (files.length > 0) {
      processFile(files[0])
    }
  }

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const preview = e.target?.result as string
      onImageSelect(file, preview)
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0])
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column - Upload & Config */}
      <div className="space-y-6">
        {/* Upload Zone */}
        <div
          className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {!imageFile ? (
            <>
              <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                <Upload className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-lg font-semibold text-slate-900 mb-2">
                Drop your X-ray image here
              </p>
              <p className="text-sm text-slate-600 mb-4">
                or click to browse from your computer
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  fileInputRef.current?.click()
                }}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
              >
                Choose File
              </button>
            </>
          ) : (
            <div className="relative">
              <img
                src={previewUrl}
                alt="Preview"
                className="max-h-64 mx-auto rounded-lg mb-4"
              />
              <div className="absolute top-2 right-2 flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    fileInputRef.current?.click()
                  }}
                  className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  <Upload className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onImageRemove()
                  }}
                  className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-600">
                {imageFile?.name} ({(imageFile?.size ?? 0) / 1024 / 1024 < 1 ? (imageFile?.size ?? 0) / 1024 : ((imageFile?.size ?? 0) / 1024 / 1024).toFixed(2)}
                {' '}
                {(imageFile?.size ?? 0) / 1024 / 1024 < 1 ? 'KB' : 'MB'}
              </p>
            </div>
          )}
        </div>

        {/* Configuration Card */}
        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">Analysis Configuration</h3>

          {/* Threshold Slider */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-700">
                Classification Threshold
              </label>
              <span className="text-sm font-bold text-blue-600">{threshold.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={threshold}
              onChange={(e) => onThresholdChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex gap-2 mt-2">
              {['Sensitive', 'Balanced', 'Precise'].map((label, i) => (
                <button
                  key={label}
                  onClick={() => onThresholdChange([0.2, 0.4, 0.7][i])}
                  className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    Math.abs(threshold - [0.2, 0.4, 0.7][i]) < 0.05
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Confidence Slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-700">
                Detection Confidence
              </label>
              <span className="text-sm font-bold text-purple-600">{confidence.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={confidence}
              onChange={(e) => onConfidenceChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex gap-2 mt-2">
              {['Low', 'Medium', 'High'].map((label, i) => (
                <button
                  key={label}
                  onClick={() => onConfidenceChange([0.25, 0.5, 0.75][i])}
                  className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    Math.abs(confidence - [0.25, 0.5, 0.75][i]) < 0.05
                      ? 'bg-purple-500 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: 'Classify',
              icon: Zap,
              onClick: onClassify,
              colors: 'from-blue-500 to-cyan-600',
              isLoading: loading === 'classify',
            },
            {
              label: 'Detect',
              icon: ScanLine,
              onClick: onDetect,
              colors: 'from-purple-500 to-blue-600',
              isLoading: loading === 'detect',
            },
            {
              label: 'Grad-CAM',
              icon: Eye,
              onClick: onGradCAM,
              colors: 'from-green-500 to-cyan-600',
              isLoading: loading === 'gradcam',
            },
          ].map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.label}
                onClick={action.onClick}
                disabled={!imageFile || action.isLoading}
                className={`py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-white disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 bg-gradient-to-r ${action.colors}`}
              >
                {action.isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin-slow" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
                <span className="hidden sm:inline text-sm">{action.label}</span>
              </button>
            )
          })}
        </div>

        {/* PDF Download */}
        <button
          onClick={onGeneratePDF}
          className="w-full py-3 px-4 bg-gradient-to-r from-slate-700 to-slate-900 hover:from-slate-800 hover:to-black text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all"
        >
          <Download className="w-4 h-4" />
          Download PDF Report
        </button>
      </div>

      {/* Right Column - Results */}
      <div className="space-y-6">
        {/* Result Tabs */}
        <div className="flex gap-2 border-b border-slate-200">
          {['classify', 'detect', 'gradcam'].map((tab) => (
            <button
              key={tab}
              onClick={() => onResultTabChange(tab as any)}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeResultTab === tab
                  ? 'text-blue-600 border-blue-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {tab === 'classify' ? 'Classification' : tab === 'detect' ? 'Detection' : 'Grad-CAM'}
            </button>
          ))}
        </div>

        {/* Results Content */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 min-h-96">
          {activeResultTab === 'classify' && (
            <ClassificationResults result={classifyResult} loading={loading === 'classify'} />
          )}
          {activeResultTab === 'detect' && (
            <DetectionResults result={detectResult} loading={loading === 'detect'} />
          )}
          {activeResultTab === 'gradcam' && (
            <GradCAMResults result={gradcamResult} loading={loading === 'gradcam'} />
          )}
        </div>
      </div>
    </div>
  )
}

function ClassificationResults({
  result,
  loading,
}: {
  result: ClassificationResult | null
  loading: boolean
}) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin-slow" />
        <p className="text-slate-600">Classifying image...</p>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-600">
        <AlertCircle className="w-12 h-12 opacity-20" />
        <p>Upload and analyze an image to see classification results</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          Found{' '}
          <span className="font-bold">{Number(result.detected?.length || 0)}</span> findings above threshold{' '}
          <span className="font-bold">{Number(result.threshold || 0).toFixed(2)}</span>
        </p>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {(result.all_probs || []).map((item, i) => {
          const itemClassName = String(item.class_name || item.class || 'Unknown')
          const isDetected = item.detected === true
          const probability = Number(item.probability || 0)
          const uniqueKey = `class-${i}-${itemClassName}`
          return (
            <div key={uniqueKey} className="space-y-1 pb-2 border-b border-slate-100 last:border-b-0">
              <div className="flex items-center justify-between">
                <span
                  className={`text-sm font-medium ${
                    isDetected ? 'text-red-600' : 'text-slate-700'
                  }`}
                >
                  {itemClassName}
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {(probability * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isDetected
                      ? 'bg-gradient-to-r from-red-500 to-rose-600'
                      : 'bg-slate-400'
                  }`}
                  style={{ width: `${probability * 100}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {(result.detected || []).length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <p className="text-xs font-semibold text-slate-600 mb-2">DETECTED CONDITIONS:</p>
          <div className="flex flex-wrap gap-2">
            {(result.detected || []).map((condition, idx) => {
              const conditionName = typeof condition === 'string' 
                ? String(condition) 
                : String(condition.class_name || condition.class || 'Unknown')
              const uniqueKey = `detected-${idx}-${conditionName}`
              return (
                <span
                  key={uniqueKey}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold"
                >
                  {conditionName}
                </span>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function DetectionResults({
  result,
  loading,
}: {
  result: DetectionResult | null
  loading: boolean
}) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <RefreshCw className="w-8 h-8 text-purple-500 animate-spin-slow" />
        <p className="text-slate-600">Detecting objects...</p>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-600">
        <AlertCircle className="w-12 h-12 opacity-20" />
        <p>Upload and analyze an image to see detection results</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
        <p className="text-sm text-purple-900">
          Found <span className="font-bold">{result.total_found}</span> bounding boxes
        </p>
      </div>

      {result.annotated_image && (
        <img
          src={`data:image/png;base64,${result.annotated_image}`}
          alt="Annotated detection"
          className="w-full rounded-lg border border-slate-200"
        />
      )}

      {(result.boxes || []).length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-600">DETECTED BOXES:</p>
          {(result.boxes || []).map((box, i) => {
            const boxClassName = String(box.class_name || box.class || 'Unknown')
            const confidence = Number(box.confidence || 0)
            const uniqueKey = `box-${i}-${boxClassName}`
            return (
              <div key={uniqueKey} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                <span className="text-sm font-medium text-slate-900">{boxClassName}</span>
                <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-bold">
                  {(confidence * 100).toFixed(1)}%
                </span>
              </div>
            )
          })}
        </div>
      )}

      {(result.boxes || []).length === 0 && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-900 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            No significant detections found. Try lowering the confidence threshold.
          </p>
        </div>
      )}
    </div>
  )
}

function GradCAMResults({
  result,
  loading,
}: {
  result: GradCAMResult | null
  loading: boolean
}) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <RefreshCw className="w-8 h-8 text-green-500 animate-spin-slow" />
        <p className="text-slate-600">Generating Grad-CAM...</p>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-600">
        <AlertCircle className="w-12 h-12 opacity-20" />
        <p>Upload and analyze an image to see Grad-CAM results</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
        <p className="text-sm text-green-900">
          Predicted: <span className="font-bold">{result.predicted_class}</span> (
          <span className="font-bold">{(result.confidence * 100).toFixed(1)}%</span>)
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-600 mb-2">Original Image</p>
          <img
            src={`data:image/png;base64,${result.original_image}`}
            alt="Original"
            className="w-full rounded-lg border border-slate-200"
          />
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-600 mb-2">Grad-CAM Heatmap</p>
          <img
            src={`data:image/png;base64,${result.heatmap_image}`}
            alt="Heatmap"
            className="w-full rounded-lg border border-slate-200"
          />
        </div>
      </div>
    </div>
  )
}
