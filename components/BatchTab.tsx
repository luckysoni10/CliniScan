'use client'

import { useState, useRef } from 'react'
import {
  Upload,
  X,
  AlertCircle,
  RefreshCw,
  Download,
  Zap,
  Clock,
  FileJson,
} from 'lucide-react'

interface BatchResult {
  filename: string | { toString(): string }
  finding_count: number | { toString(): string }
  findings: Array<string | { toString(): string }>
}

interface BatchTabProps {
  batchFiles: File[]
  onFilesSelect: (files: File[]) => void
  onFileRemove: (index: number) => void
  onClearAll: () => void
  threshold: number
  onThresholdChange: (value: number) => void
  batchLoading: boolean
  onStartBatch: () => Promise<void>
  batchResults: BatchResult[]
  onExportCSV: () => void
}

export function BatchTab({
  batchFiles,
  onFilesSelect,
  onFileRemove,
  onClearAll,
  threshold,
  onThresholdChange,
  batchLoading,
  onStartBatch,
  batchResults,
  onExportCSV,
}: BatchTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith('image/')
    )
    if (files.length > 0) {
      onFilesSelect([...batchFiles, ...files].slice(0, 50))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      onFilesSelect([...batchFiles, ...files].slice(0, 50))
    }
  }

  return (
    <div className="space-y-6">
      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: FileJson, label: 'Max Files', value: '50' },
          { icon: Clock, label: 'Est. Time', value: '~2 min' },
          { icon: Download, label: 'Export', value: 'CSV+PDF' },
        ].map((info, i) => {
          const Icon = info.icon
          return (
            <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Icon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-slate-600">{info.label}</p>
                <p className="text-lg font-bold text-slate-900">{info.value}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Upload Zone */}
      <div
        className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
          <Upload className="w-8 h-8 text-blue-600" />
        </div>
        <p className="text-lg font-semibold text-slate-900 mb-2">
          Drop images here to batch process
        </p>
        <p className="text-sm text-slate-600 mb-4">
          Supports up to 50 images at once
        </p>
        <button
          onClick={(e) => {
            e.stopPropagation()
            fileInputRef.current?.click()
          }}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
        >
          Choose Files
        </button>
      </div>

      {/* Files Grid */}
      {batchFiles.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="font-semibold text-slate-900">
              {batchFiles.length} file{batchFiles.length !== 1 ? 's' : ''} selected
            </p>
            <button
              onClick={onClearAll}
              className="text-sm text-red-600 hover:text-red-700 font-medium"
            >
              Clear All
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {batchFiles.map((file, i) => (
              <div key={i} className="relative group">
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="w-full h-24 object-cover rounded-lg border border-slate-200"
                />
                <button
                  onClick={() => onFileRemove(i)}
                  className="absolute top-2 right-2 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
                <p className="mt-2 text-xs text-slate-600 truncate">{file.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Configuration */}
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <h3 className="font-bold text-slate-900 mb-6">Batch Configuration</h3>

        <div>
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
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onStartBatch}
          disabled={batchFiles.length === 0 || batchLoading}
          className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {batchLoading ? (
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
          ) : (
            <Zap className="w-4 h-4" />
          )}
          Start Batch Analysis
        </button>
        <button
          onClick={onClearAll}
          disabled={batchFiles.length === 0}
          className="px-4 py-3 bg-white border-2 border-red-200 text-red-600 hover:bg-red-50 font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Clear
        </button>
      </div>

      {/* Results Table */}
      {batchResults.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900">
              Results: {batchResults.length} files processed
            </h3>
            <button
              onClick={onExportCSV}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-slate-900">
                    Filename
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-900">
                    Findings
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-900">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {batchResults.map((result, i) => {
                  const filename = String(result.filename || 'Unknown')
                  const findingCount = Number(result.finding_count || 0)
                  const uniqueKey = `batch-${i}-${filename}`
                  return (
                    <tr
                      key={uniqueKey}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-slate-700">{filename}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            findingCount > 0
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {findingCount > 0
                            ? `${findingCount} conditions`
                            : 'Normal'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                          Completed
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {batchFiles.length === 0 && batchResults.length === 0 && (
        <div className="p-12 bg-slate-50 rounded-xl text-center text-slate-600">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p>Upload images to get started with batch processing</p>
        </div>
      )}
    </div>
  )
}
