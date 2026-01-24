
import React, { useState } from 'react';
import { CleanedUrl } from '../types';

interface HistoryProps {
  items: CleanedUrl[];
  onClear: () => void;
}

const History: React.FC<HistoryProps> = ({ items, onClear }) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleConfirmClear = () => {
    onClear();
    setShowConfirm(false);
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
        <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-history text-slate-400 text-2xl"></i>
        </div>
        <h3 className="text-slate-800 font-bold mb-1">Log is Empty</h3>
        <p className="text-slate-500 text-sm">Purge some URLs to see activity records here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-20">
      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-6 mx-auto">
              <i className="fas fa-trash-can text-2xl"></i>
            </div>
            <h3 className="text-xl font-bold text-slate-900 text-center mb-2">Purge History?</h3>
            <p className="text-slate-500 text-center text-sm mb-8">
              This will permanently delete all locally stored activity records. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-widest rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmClear}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-red-200 transition-colors"
              >
                Confirm Purge
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Activity Log</h2>
          <p className="text-slate-500 text-xs">Recently processed and bypassed links.</p>
        </div>
        <div className="flex gap-3">
          <div className="text-xs font-mono text-slate-400 bg-slate-100 px-3 py-1 rounded-full flex items-center">
            Entries: {items.length}
          </div>
          <button 
            onClick={() => setShowConfirm(true)}
            className="text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded transition-colors uppercase border border-red-100"
          >
            Clear All History
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="p-4 flex items-start gap-4">
              <div className={`p-3 rounded-lg ${
                item.type === 'job_board' ? 'bg-indigo-50 text-indigo-600' :
                item.type === 'social_media' ? 'bg-pink-50 text-pink-600' :
                'bg-slate-50 text-slate-600'
              }`}>
                <i className={`fas ${
                  item.type === 'job_board' ? 'fa-briefcase' :
                  item.type === 'social_media' ? 'fa-share-nodes' :
                  'fa-link'
                }`}></i>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[10px] font-bold text-slate-400">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                  <div className="flex gap-2">
                    {item.redirectBypassed && (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        RESOLVED REDIRECT
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-slate-400">{item.id}</span>
                  </div>
                </div>
                
                <h4 className="text-sm font-bold text-slate-800 mb-2 truncate">
                  {item.cleanedUrl}
                </h4>

                <div className="flex flex-wrap gap-2">
                  {item.parametersRemoved.map(param => (
                    <span key={param} className="text-[10px] font-mono bg-red-50 text-red-600 border border-red-100 px-1.5 py-0.5 rounded">
                      -{param}
                    </span>
                  ))}
                  {item.parametersRemoved.length === 0 && (
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                      NO PARAMS REMOVED
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => navigator.clipboard.writeText(item.cleanedUrl)}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Copy Link"
                >
                  <i className="fas fa-copy"></i>
                </button>
                <button 
                  onClick={() => window.open(item.cleanedUrl, '_blank')}
                  className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  title="Open Link"
                >
                  <i className="fas fa-external-link-alt"></i>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default History;
