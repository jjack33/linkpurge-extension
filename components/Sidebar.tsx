
import React from 'react';
import { ViewState } from '../types';
import { APP_CONFIG } from '../constants';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const NavItem = ({ view, icon, label }: { view: ViewState, icon: string, label: string }) => (
    <button
      onClick={() => setView(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
        currentView === view 
          ? 'bg-indigo-600 text-white shadow-md' 
          : 'text-slate-500 hover:bg-slate-200 hover:text-slate-800'
      }`}
    >
      <i className={`fas ${icon} w-5`}></i>
      <span className="font-semibold text-sm tracking-wide uppercase">{label}</span>
    </button>
  );

  return (
    <div className="w-64 h-screen bg-white border-r border-slate-200 flex flex-col p-6 sticky top-0">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-1">
          <div className="bg-indigo-600 p-1.5 rounded">
            <i className="fas fa-link text-white"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tighter text-slate-800">{APP_CONFIG.NAME}</h1>
        </div>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-1">
          {APP_CONFIG.SUBTITLE}
        </p>
      </div>

      <nav className="flex-1 space-y-2">
        <NavItem view={ViewState.DASHBOARD} icon="fa-chart-pie" label="Overview" />
        <NavItem view={ViewState.CLEANER} icon="fa-broom" label="URL Purger" />
        <NavItem view={ViewState.HISTORY} icon="fa-list-ul" label="Activity Log" />
        <NavItem view={ViewState.CONFIG} icon="fa-sliders-h" label="Settings" />
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-100">
        <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 mb-1 font-bold text-slate-700 uppercase">
            <i className="fas fa-shield-alt text-indigo-500"></i>
            Privacy First
          </div>
          <p className="leading-relaxed">
            LinkPurge local processing ensures your browsing data never leaves your device.
          </p>
        </div>
        <div className="mt-4 text-[10px] text-slate-400 text-center font-mono">
          Build {APP_CONFIG.VERSION}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
