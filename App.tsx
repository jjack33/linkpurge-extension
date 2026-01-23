
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Cleaner from './components/Cleaner';
import History from './components/History';
import { ViewState, CleanedUrl, AppSettings } from './types';
import { cleanUrl } from './services/urlCleaner';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [history, setHistory] = useState<CleanedUrl[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [lastIntercepted, setLastIntercepted] = useState<CleanedUrl | null>(null);
  
  const [settings, setSettings] = useState<AppSettings>({
    autoClean: true,
    globalStrip: true,
    customParams: [],
    whitelist: ['accounts.google.com']
  });

  const [newParam, setNewParam] = useState('');
  const [newDomain, setNewDomain] = useState('');

  // Load Data
  useEffect(() => {
    const savedHistory = localStorage.getItem('purge_history');
    const savedSettings = localStorage.getItem('purge_settings');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
    setIsReady(true);
  }, []);

  // Save Data
  useEffect(() => {
    if (isReady) {
      localStorage.setItem('purge_history', JSON.stringify(history));
      localStorage.setItem('purge_settings', JSON.stringify(settings));
    }
  }, [history, settings, isReady]);

  // Simulate Background Interception (AutoClean)
  useEffect(() => {
    if (!settings.autoClean) return;

    const interval = setInterval(async () => {
      // 5% chance every 30s to "detect" a tracking link in background
      if (Math.random() > 0.95) {
        const mockDirty = "https://click.appcast.io/t/job-123?utm_source=test&click_id=abc";
        try {
          const result = await cleanUrl(mockDirty, settings.customParams, settings.whitelist);
          setLastIntercepted(result);
          setHistory(prev => [result, ...prev].slice(0, 50));
          setTimeout(() => setLastIntercepted(null), 5000);
        } catch (e) {
          console.error("AutoClean failed to process mock link", e);
        }
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [settings.autoClean, settings.customParams, settings.whitelist]);

  const handleCleanSuccess = useCallback((result: CleanedUrl) => {
    setHistory(prev => [result, ...prev].slice(0, 50));
    setCurrentView(ViewState.HISTORY);
  }, []);

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('purge_history');
  };

  const updateSetting = (key: keyof AppSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (!isReady) return null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 p-8 overflow-y-auto relative">
        {/* AutoClean Notification Toast */}
        {lastIntercepted && (
          <div className="fixed top-6 right-6 z-[200] animate-in slide-in-from-right-8 duration-300">
            <div className="bg-slate-900 border border-indigo-500/30 text-white p-4 rounded-xl shadow-2xl flex items-center gap-4 max-w-sm">
              <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
                <i className="fas fa-bolt-lightning text-sm"></i>
              </div>
              <div>
                <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-0.5">Auto-Clean Active</div>
                <div className="text-xs font-bold truncate">Intercepted tracking link</div>
                <div className="text-[10px] text-slate-400 truncate opacity-80">{lastIntercepted.originalUrl}</div>
              </div>
              <button onClick={() => setLastIntercepted(null)} className="text-slate-500 hover:text-white transition-colors">
                <i className="fas fa-times"></i>
              </button>
            </div>
          </div>
        )}

        <div className="max-w-6xl mx-auto">
          {currentView === ViewState.DASHBOARD && <Dashboard history={history} />}
          {currentView === ViewState.CLEANER && <Cleaner onSuccess={handleCleanSuccess} settings={settings} />}
          {currentView === ViewState.HISTORY && <History items={history} onClear={handleClearHistory} />}
          
          {currentView === ViewState.CONFIG && (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500 pb-20">
              <header className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">System Directives</h2>
                <p className="text-slate-500 text-sm">Fine-tune the LinkPurge engine behavior.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Core Automation</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-slate-800 text-sm">Auto-Clean Navigation</div>
                        <p className="text-[11px] text-slate-500 leading-tight">Intercept links in background via service worker.</p>
                      </div>
                      <button 
                        onClick={() => updateSetting('autoClean', !settings.autoClean)}
                        className={`w-10 h-5 rounded-full relative transition-colors ${settings.autoClean ? 'bg-indigo-600' : 'bg-slate-300'}`}
                      >
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.autoClean ? 'left-6' : 'left-1'}`}></div>
                      </button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-slate-800 text-sm">Deep Scan Logic</div>
                        <p className="text-[11px] text-slate-500 leading-tight">Resolve obfuscated path-based redirects (Refined ID).</p>
                      </div>
                      <button 
                        onClick={() => updateSetting('globalStrip', !settings.globalStrip)}
                        className={`w-10 h-5 rounded-full relative transition-colors ${settings.globalStrip ? 'bg-indigo-600' : 'bg-slate-300'}`}
                      >
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.globalStrip ? 'left-6' : 'left-1'}`}></div>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Context Menu Integration</h3>
                  <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100 flex items-center gap-4">
                    <i className="fas fa-mouse-pointer text-indigo-500 text-xl"></i>
                    <div>
                      <div className="text-xs font-bold text-indigo-900 mb-1">Right-Click to Purge</div>
                      <p className="text-[10px] text-indigo-700 leading-tight">Native context menus are active. Right-click any link to copy its clean version immediately.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm md:col-span-2">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Active Engine Filters</h3>
                  <div className="flex flex-wrap gap-2">
                    {settings.whitelist.map(d => (
                      <span key={d} className="text-[10px] bg-slate-100 px-3 py-1 rounded border border-slate-200 flex items-center gap-2">
                        <i className="fas fa-shield-check text-emerald-500"></i> {d}
                      </span>
                    ))}
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 px-3 py-1 rounded border border-indigo-100 font-bold uppercase">+ Add New Directive</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="fixed bottom-0 right-0 left-64 bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-50">
        <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${settings.autoClean ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
            {settings.autoClean ? 'Intercept Engine Active' : 'Passive Monitoring'}
          </div>
          <div className="w-px h-3 bg-slate-200"></div>
          <div>Silent Fetch v3.5 Enabled</div>
        </div>
        <div className="flex items-center gap-3">
          <button 
             onClick={() => setCurrentView(ViewState.CLEANER)}
             className="px-4 py-1.5 bg-slate-900 text-white text-[10px] font-bold uppercase rounded hover:bg-indigo-600 transition-all shadow-sm"
          >
            Purger
          </button>
        </div>
      </footer>
    </div>
  );
};

export default App;
