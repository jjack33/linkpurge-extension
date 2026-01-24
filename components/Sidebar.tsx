
import React from 'react';
import { ViewState } from '../types';
import { APP_CONFIG } from '../constants';
import Logo from './Logo';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const NavItem = ({ view, icon, label }: { view: ViewState, icon: string, label: string }) => {
    const isActive = currentView === view;
    return (
      <button
        onClick={() => setView(view)}
        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full transition-all duration-200 text-sm font-medium ${
          isActive 
            ? 'bg-blue-100 text-blue-800' 
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
      >
        <span className={`flex items-center justify-center w-5 h-5 ${isActive ? 'text-blue-800' : 'text-gray-500'}`}>
           <i className={`fas ${icon} text-sm`}></i>
        </span>
        <span className="tracking-wide">{label}</span>
      </button>
    );
  };

  return (
    <div className="w-64 h-full bg-white flex flex-col p-4 shrink-0 border-r border-gray-100">
      {/* Header */}
      <div className="mb-6 px-2 pt-2">
        <div className="flex items-center gap-3 mb-1">
          <Logo size={28} />
          <div>
            <h1 className="text-lg font-semibold text-gray-800 leading-none tracking-tight">{APP_CONFIG.NAME}</h1>
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider mt-0.5">
              Studio Edition
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        <div className="px-2 pb-2">
           <button 
             onClick={() => setView(ViewState.CLEANER)}
             className="w-full flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition-all group"
           >
             <i className="fas fa-plus text-xs group-hover:rotate-90 transition-transform"></i>
             <span className="text-sm font-medium">New Clean</span>
           </button>
        </div>
        
        <div className="pt-4 pb-2 px-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Menu</div>
        <NavItem view={ViewState.DASHBOARD} icon="fa-chart-pie" label="Overview" />
        <NavItem view={ViewState.HISTORY} icon="fa-clock" label="History" />
        <NavItem view={ViewState.CONFIG} icon="fa-cog" label="Settings" />
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-4 border-t border-gray-50 px-2">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            LP
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-gray-700">Local Privacy</div>
            <div className="text-[10px] text-gray-400">v{APP_CONFIG.VERSION}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
