
import React, { useState, useEffect, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import Cleaner from './components/Cleaner';
import History from './components/History';
import Settings from './components/Settings';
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
    <div className="dashboard-container bg-slate-50 text-slate-900">
      <div className="topbar-wrap">
        <header className="main-header">
          <h1 className="logo">LinkPurge</h1>
          <div className="status-group">
            <div className="status-item active">
              <span className="dot"></span> Intercept Engine
            </div>
            <div className="status-item active">
              <span className="dot"></span> Silent Fetch
            </div>
          </div>
        </header>

        <nav className="nav-tabs">
          <button className={`tab-btn ${currentView === ViewState.DASHBOARD ? 'active' : ''}`} onClick={() => setCurrentView(ViewState.DASHBOARD)}>Overview</button>
          <button className={`tab-btn ${currentView === ViewState.CLEANER ? 'active' : ''}`} onClick={() => setCurrentView(ViewState.CLEANER)}>URL Purger</button>
          <button className={`tab-btn ${currentView === ViewState.HISTORY ? 'active' : ''}`} onClick={() => setCurrentView(ViewState.HISTORY)}>Activity Log</button>
          <button className={`tab-btn ${currentView === ViewState.CONFIG ? 'active' : ''}`} onClick={() => setCurrentView(ViewState.CONFIG)}>Settings</button>
        </nav>
      </div>

      <main id="main-content" className="content-area">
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

        {currentView === ViewState.DASHBOARD && <Dashboard history={history} />}
        {currentView === ViewState.CLEANER && <Cleaner onSuccess={handleCleanSuccess} settings={settings} />}
        {currentView === ViewState.HISTORY && <History items={history} onClear={handleClearHistory} />}
        {currentView === ViewState.CONFIG && <Settings settings={settings} updateSetting={updateSetting} newParam={newParam} setNewParam={setNewParam} newDomain={newDomain} setNewDomain={setNewDomain} />}
      </main>

      <footer className="privacy-footer">
        <div className="card secondary">
          <h3>PRIVACY FIRST</h3>
          <p>LinkPurge local processing ensures your browsing data never leaves your device.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
