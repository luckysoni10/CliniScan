'use client'

import { ArrowLeft, Zap, Activity } from 'lucide-react'

interface NavigationProps {
  showBackButton?: boolean
  onBack?: () => void
  activeTab?: 'analysis' | 'batch'
  onTabChange?: (tab: 'analysis' | 'batch') => void
  apiStatus?: boolean
}

export function Navigation({
  showBackButton = false,
  onBack,
  activeTab,
  onTabChange,
  apiStatus = true,
}: NavigationProps) {
  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left section */}
        <div className="flex items-center gap-4">
          {showBackButton && (
            <button
              onClick={onBack}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-900">CliniScan</span>
          </div>
        </div>

        {/* Center section - Tabs */}
        {activeTab && onTabChange && (
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {['analysis', 'batch'].map((tab) => (
              <button
                key={tab}
                onClick={() => onTabChange(tab as 'analysis' | 'batch')}
                className={`px-4 py-1.5 rounded-md font-medium text-sm transition-all ${
                  activeTab === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'analysis' ? 'Analysis' : 'Batch'}
              </button>
            ))}
          </div>
        )}

        {/* Right section */}
        <div className="flex items-center gap-3">
          {apiStatus !== undefined && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-subtle" />
              <span className="text-xs font-medium text-slate-600">API Ready</span>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
