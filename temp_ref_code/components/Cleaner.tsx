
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
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<EnhancedCleanedUrl | null>(null);

  const handleClean = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input) return;
    
    setError(null);
    setLoading(true);
    setStatus('Initializing Purge Engine...');
    setLastResult(null);
    
    try {
      setStatus('Deep Scanning Structure...');
      const result = await cleanUrl(input, settings.customParams, settings.whitelist);
      
      setStatus('Finalizing Analysis...');
      setTimeout(() => {
        setLastResult(result);
        setLoading(false);
        setStatus('');
      }, 400);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-900 rounded-2xl p-8 shadow-2xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <i className="fas fa-microchip text-9xl text-white"></i>
        </div>

        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
            <i className="fas fa-radar text-indigo-500 text-xl"></i>
            Robust Extraction Engine
          </h2>
          <p className="text-slate-400 text-sm mb-8 font-medium">
            Resolving complex redirects via <span className="text-indigo-400 font-bold">Silent Fetch & Recursive Scan v4.0</span>.
          </p>

          <form onSubmit={handleClean} className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste tracking, job-board, or obfuscated link..."
                  className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-5 py-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all font-mono text-sm"
                />
                {loading && (
                   <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{status}</span>
                      <div className="flex gap-1">
                        <div className="w-1 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                        <div className="w-1 h-2 bg-indigo-500 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                      </div>
                   </div>
                )}
              </div>
              <button
                type="submit"
                disabled={loading || !input}
                className={`px-8 rounded-xl font-bold uppercase tracking-widest text-xs transition-all flex items-center gap-3 ${
                  loading || !input 
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-500'
                }`}
              >
                {loading ? <i className="fas fa-sync fa-spin"></i> : <i className="fas fa-crosshairs"></i>}
                Extract
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm flex items-center gap-3">
                <i className="fas fa-triangle-exclamation"></i>
                {error}
              </div>
            )}
          </form>

          {lastResult && (
            <div className="mt-8 space-y-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Resolution Result</span>
                    {lastResult.redirectBypassed && (
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 flex items-center gap-1">
                        <i className="fas fa-circle-check"></i> BYPASS SUCCESSFUL
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => navigator.clipboard.writeText(lastResult.cleanedUrl)}
                      className="text-[10px] font-bold text-white bg-slate-700 px-3 py-1.5 rounded hover:bg-slate-600 transition-colors uppercase"
                    >
                      Copy Clean
                    </button>
                    <button 
                      onClick={() => onSuccess(lastResult)}
                      className="text-[10px] font-bold text-white bg-indigo-600 px-3 py-1.5 rounded hover:bg-indigo-500 transition-colors uppercase"
                    >
                      Log Entry
                    </button>
                  </div>
                </div>

                <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 mb-4 overflow-hidden">
                   <div className="flex items-center gap-2 mb-2">
                      <i className="fas fa-link text-indigo-400 text-xs"></i>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sanitized Destination</span>
                   </div>
                   <code className="text-emerald-400 text-sm block truncate font-mono">{lastResult.cleanedUrl}</code>
                </div>

                {lastResult.extractionPath && lastResult.extractionPath.length > 1 && (
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <i className="fas fa-route text-indigo-400 text-xs"></i>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Extraction Path ({lastResult.extractionPath.length} Hops)</span>
                    </div>
                    <div className="space-y-2">
                      {lastResult.extractionPath.map((hop, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-600"></div>
                            {idx !== lastResult.extractionPath!.length - 1 && <div className="w-px h-3 bg-slate-700"></div>}
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 truncate max-w-md italic">{hop}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700/50">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block mb-2 tracking-widest">Removed Artifacts</span>
                    <div className="flex flex-wrap gap-1.5">
                      {lastResult.parametersRemoved.map(p => (
                        <span key={p} className="text-[9px] font-mono bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded uppercase">
                          {p}
                        </span>
                      ))}
                      {lastResult.parametersRemoved.length === 0 && <span className="text-[9px] text-slate-600 italic">None found</span>}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block mb-2 tracking-widest">Profile Mapping</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded bg-slate-700 text-slate-400 uppercase tracking-wider`}>
                        {lastResult.type.replace('_', ' ')}
                      </span>
                      <span className="text-[9px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase">
                        V4.0 ENGINE
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
           <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                 <i className="fas fa-microscope text-sm"></i>
              </div>
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Logic: Robust Extraction</h4>
           </div>
           <p className="text-xs text-slate-600 leading-relaxed mb-4 font-medium">
             The engine recursively scans query parameters, path segments, and URL fragments for hidden URIs. It automatically decodes Base64 slugs commonly used by high-volume job boards.
           </p>
           <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lensa / Appcast Patterns Loaded</span>
           </div>
        </div>
        <div className="bg-indigo-600 p-6 rounded-2xl text-white shadow-xl relative overflow-hidden group">
           <div className="relative z-10">
              <h4 className="text-sm font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                <i className="fas fa-lock"></i> Direct Access Mode
              </h4>
              <p className="text-xs leading-relaxed opacity-90 font-medium">
                By bypassing intermediate trackers, you reach the destination faster and prevent third-party attribution pixels from firing on your device.
              </p>
           </div>
           <i className="fas fa-shield-halved absolute -bottom-4 -right-4 text-8xl opacity-10 group-hover:scale-110 transition-transform duration-700"></i>
        </div>
      </div>
    </div>
  );
};

export default Cleaner;
