
import React, { useState } from 'react';
import { cleanUrl } from '../services/urlCleaner';
import { CleanedUrl, AppSettings } from '../types';

interface CleanerProps {
  onSuccess: (result: CleanedUrl) => void;
  settings: AppSettings;
}

const Cleaner: React.FC<CleanerProps> = ({ onSuccess, settings }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<CleanedUrl | null>(null);

  const handleClean = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input) return;
    
    setError(null);
    setLoading(true);
    setStatus('Initializing Purge Engine...');
    setLastResult(null);
    
    try {
      // Simulate phases for better UX
      setTimeout(() => setStatus('Engine: Identifying Redirectors...'), 300);
      
      const result = await cleanUrl(input, settings.customParams, settings.whitelist);
      
      setStatus('Engine: Finalizing Stripping...');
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
        <div className="absolute top-4 left-0 right-0 flex justify-center pointer-events-none">
          <picture className="mx-auto">
            <source srcSet="/icons/broken-link.png" type="image/png" />
            <img src="/icons/broken-link.svg" className="logo-graphic centered-logo" alt="logo decorative" />
          </picture>
        </div>

        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
            <i className="fas fa-magic text-indigo-500 text-xl"></i>
            Manual URL Purge
          </h2>
          <p className="text-slate-400 text-sm mb-8 font-medium">
            Strip trackers and resolve redirects using <span className="text-indigo-400">Silent Fetch v3.5</span> logic.
          </p>

          <form onSubmit={handleClean} className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste job board or social tracking link..."
                  className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-5 py-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all font-mono text-sm"
                />
                {loading && (
                   <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{status}</span>
                      <div className="flex gap-1">
                        <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce"></div>
                        <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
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
                {loading ? <i className="fas fa-sync fa-spin"></i> : <i className="fas fa-bolt-lightning"></i>}
                Purge
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm flex items-center gap-3">
                <i className="fas fa-exclamation-triangle"></i>
                {error}
              </div>
            )}
          </form>

          {lastResult && (
            <div className="mt-8 space-y-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Target Resolved</span>
                    {lastResult.redirectBypassed && (
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                        <i className="fas fa-check-double text-[8px]"></i> SILENT FETCH SUCCESS
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => navigator.clipboard.writeText(lastResult.cleanedUrl)}
                      className="text-[10px] font-bold text-white bg-slate-700 px-3 py-1 rounded hover:bg-slate-600 transition-colors uppercase"
                    >
                      Copy
                    </button>
                    <button 
                      onClick={() => onSuccess(lastResult)}
                      className="text-[10px] font-bold text-white bg-indigo-600 px-3 py-1 rounded hover:bg-indigo-500 transition-colors uppercase"
                    >
                      Save to Activity
                    </button>
                  </div>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-700 mb-4 overflow-x-auto">
                   <code className="text-emerald-400 text-sm whitespace-nowrap font-mono">{lastResult.cleanedUrl}</code>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block mb-2">Stripped Artifacts</span>
                    <div className="flex flex-wrap gap-1.5">
                      {lastResult.parametersRemoved.map(p => (
                        <span key={p} className="text-[9px] font-mono bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded">
                          {p}
                        </span>
                      ))}
                      {lastResult.parametersRemoved.length === 0 && <span className="text-[9px] text-slate-600 italic">None detected</span>}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block mb-2">Engine Report</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${lastResult.redirectBypassed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-700 text-slate-400'}`}>
                        {lastResult.redirectBypassed ? 'REDIRECT SOLVED' : 'DIRECT URI'}
                      </span>
                      <span className="text-[9px] font-bold bg-slate-700 text-slate-400 px-2 py-0.5 rounded uppercase">
                        {lastResult.type}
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
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
           <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest mb-4">Active Logic Modules</h4>
           <div className="space-y-3">
              <div className="flex items-start gap-3">
                 <div className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded flex items-center justify-center mt-0.5">
                    <i className="fas fa-satellite text-[10px]"></i>
                 </div>
                 <p className="text-xs text-slate-600 font-medium">Network Redirector Bypass (Silent Fetch) - Active for Appcast/Lensa.</p>
              </div>
              <div className="flex items-start gap-3">
                 <div className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded flex items-center justify-center mt-0.5">
                    <i className="fas fa-search-plus text-[10px]"></i>
                 </div>
                 <p className="text-xs text-slate-600 font-medium">Deep Static Scan - Recursive regex identification for encoded paths.</p>
              </div>
           </div>
        </div>
        <div className="bg-indigo-600 p-5 rounded-xl text-white shadow-lg flex items-center relative overflow-hidden">
           <div className="relative z-10">
              <h4 className="text-sm font-bold uppercase tracking-widest mb-1">CORS Transparency</h4>
              <p className="text-[10px] leading-relaxed opacity-90">
                Some servers block browser-based probing. If Silent Fetch fails, the engine seamlessly switches to Static Deep Scan to extract URIs from paths.
              </p>
           </div>
           <i className="fas fa-shield-halved absolute -bottom-2 -right-2 text-6xl opacity-10"></i>
        </div>
      </div>
    </div>
  );
};

export default Cleaner;
