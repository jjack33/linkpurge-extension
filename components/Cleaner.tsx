
import React, { useState } from 'react';
import { cleanUrl } from '../services/urlCleaner';
import { CleanedUrl, AppSettings } from '../types';

interface CleanerProps {
  onSuccess: (result: CleanedUrl) => void;
  settings: AppSettings;
}

// Extension of CleanedUrl for UI display
type EnhancedCleanedUrl = CleanedUrl & { extractionPath?: string[] };

const Cleaner: React.FC<CleanerProps> = ({ onSuccess, settings }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<EnhancedCleanedUrl | null>(null);

  const handleClean = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input) return;
    
    setLoading(true);
    setLastResult(null);
    
    try {
      const result = await cleanUrl(input, settings.customParams, settings.whitelist);
      // Simulate a small "thinking" delay for UX feeling
      setTimeout(() => {
        setLastResult(result);
        setLoading(false);
      }, 500);
    } catch (err: any) {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pt-4">
      {/* Header */}
      <div className="text-center space-y-2 mb-8">
         <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-blue-200">
           <i className="fas fa-magic text-white text-xl"></i>
         </div>
         <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">URL Cleaner</h2>
         <p className="text-sm text-gray-500 max-w-md mx-auto">
           Remove tracking parameters, bypass redirects, and sanitize links instantly.
         </p>
      </div>

      {/* Prompt Box */}
      <div className="bg-white rounded-[24px] border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300 relative overflow-hidden group">
        <form onSubmit={handleClean} className="relative z-10">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a link here..."
            className="w-full min-h-[140px] p-6 text-base text-gray-700 placeholder-gray-400 bg-transparent resize-none focus:outline-none"
            spellCheck={false}
          />
          
          <div className="flex justify-between items-center px-4 pb-4">
             <div className="flex gap-2">
                <button type="button" className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="Paste from clipboard">
                   <i className="far fa-clipboard"></i>
                </button>
                <div className="h-8 w-px bg-gray-100 mx-1"></div>
                <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-gray-50 text-[10px] font-medium text-gray-500 border border-gray-100">
                   <i className="fas fa-shield-alt text-xs"></i>
                   <span>Deep Scan Active</span>
                </div>
             </div>

             <button
                type="submit"
                disabled={loading || !input}
                className={`h-10 px-6 rounded-full font-medium text-sm transition-all flex items-center gap-2 ${
                  loading || !input 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
                }`}
              >
                {loading ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin"></i>
                    <span>Processing</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-sparkles"></i>
                    <span>Clean</span>
                  </>
                )}
              </button>
          </div>
        </form>
        {loading && (
           <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-500 animate-shimmer"></div>
        )}
      </div>

      {/* Result Card */}
      {lastResult && (
        <div className="bg-white rounded-[20px] border border-gray-200 shadow-sm animate-fade-in overflow-hidden">
           <div className="bg-green-50/50 px-6 py-4 border-b border-green-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center">
                    <i className="fas fa-check"></i>
                 </div>
                 <div>
                    <div className="text-sm font-semibold text-gray-800">Cleaned Successfully</div>
                    <div className="text-xs text-green-700 font-medium">
                       {lastResult.parametersRemoved.length} trackers removed • {lastResult.redirectBypassed ? 'Redirect resolved' : 'Direct link'}
                    </div>
                 </div>
              </div>
              <div className="flex gap-2">
                 <button 
                    onClick={() => navigator.clipboard.writeText(lastResult.cleanedUrl)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
                 >
                    <i className="far fa-copy mr-2"></i>
                    Copy
                 </button>
                 <button 
                    onClick={() => onSuccess(lastResult)}
                    className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-all"
                 >
                    Save
                 </button>
              </div>
           </div>

           <div className="p-6 space-y-6">
              <div>
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Clean Link</label>
                 <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 font-mono text-sm text-gray-700 break-all select-all">
                    {lastResult.cleanedUrl}
                 </div>
              </div>

              {/* Robust Extraction Path Visualization */}
              {lastResult.extractionPath && lastResult.extractionPath.length > 1 && (
                 <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 block">Redirect Chain</label>
                    <div className="space-y-3 relative">
                       <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-200"></div>
                       {lastResult.extractionPath.map((hop, idx) => (
                          <div key={idx} className="relative flex items-start gap-3">
                             <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${
                                idx === lastResult.extractionPath!.length - 1 
                                   ? 'bg-green-100 text-green-600 ring-4 ring-white' 
                                   : 'bg-gray-200 text-gray-500 ring-4 ring-white'
                             }`}>
                                <i className={`fas ${idx === lastResult.extractionPath!.length - 1 ? 'fa-flag-checkered' : 'fa-arrow-down'} text-[10px]`}></i>
                             </div>
                             <div className="min-w-0 flex-1 pt-1">
                                <div className={`text-xs font-mono truncate ${
                                   idx === lastResult.extractionPath!.length - 1 ? 'text-gray-900 font-semibold' : 'text-gray-500'
                                }`}>
                                   {hop}
                                </div>
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default Cleaner;
