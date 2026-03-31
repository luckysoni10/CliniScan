'use client'

import { Zap, BarChart3, Eye, TrendingUp } from 'lucide-react'

interface HeroProps {
  onStartAnalysis: () => void
  onStartBatch: () => void
}

export function Hero({ onStartAnalysis, onStartBatch }: HeroProps) {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-float" />
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/3 w-60 h-60 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-float" style={{ animationDelay: '4s' }} />

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        {/* Badge */}
        <div className="flex justify-center mb-8 animate-fade-up" style={{ animationDelay: '0s' }}>
          <div className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 border border-blue-200 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse-subtle" />
            <span className="text-sm font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI-Powered Medical Imaging
            </span>
          </div>
        </div>

        {/* Heading */}
        <h1
          className="text-5xl sm:text-6xl lg:text-7xl font-bold text-center mb-6 text-slate-900 leading-tight animate-fade-up"
          style={{ animationDelay: '0.1s' }}
        >
          <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 bg-clip-text text-transparent">
            Advanced Chest X-Ray
          </span>
          <br />
          <span>Analysis Platform</span>
        </h1>

        {/* Description */}
        <p
          className="text-lg sm:text-xl text-slate-600 text-center max-w-2xl mx-auto mb-12 animate-fade-up"
          style={{ animationDelay: '0.2s' }}
        >
          Leverage cutting-edge AI to analyze chest X-rays with precision classification, object detection, and visual explanations powered by Grad-CAM technology.
        </p>

        {/* CTA Buttons */}
        <div
          className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-up"
          style={{ animationDelay: '0.3s' }}
        >
          <button
            onClick={onStartAnalysis}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            Start Analysis
          </button>
          <button
            onClick={onStartBatch}
            className="px-8 py-4 bg-white text-slate-900 font-semibold rounded-lg border-2 border-slate-200 hover:bg-slate-50 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            Batch Processing
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            {
              icon: Zap,
              title: 'Classification',
              desc: 'Detect 14+ pathologies with high accuracy',
              delay: '0.4s',
            },
            {
              icon: BarChart3,
              title: 'Detection',
              desc: 'Precise bounding boxes for lesions',
              delay: '0.5s',
            },
            {
              icon: Eye,
              title: 'Explainability',
              desc: 'Visual Grad-CAM heatmaps',
              delay: '0.6s',
            },
          ].map((feature, i) => {
            const Icon = feature.icon
            return (
              <div
                key={i}
                className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all animate-fade-up"
                style={{ animationDelay: feature.delay }}
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600">{feature.desc}</p>
              </div>
            )
          })}
        </div>

        {/* Stats */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-up"
          style={{ animationDelay: '0.7s' }}
        >
          {[
            { label: 'Pathologies', value: '14+' },
            { label: 'AUC Score', value: '0.905' },
            { label: 'mAP50', value: '0.176' },
          ].map((stat, i) => (
            <div key={i} className="p-6 bg-white/50 backdrop-blur rounded-xl border border-slate-200 text-center">
              <p className="text-sm text-slate-600 mb-2">{stat.label}</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
