import React from 'react';
import { AppSettings } from '../types';

interface SettingsProps {
  settings: AppSettings;
  updateSetting: (key: keyof AppSettings, value: any) => void;
  newParam: string;
  setNewParam: (value: string) => void;
  newDomain: string;
  setNewDomain: (value: string) => void;
}

const Settings: React.FC<SettingsProps> = ({
  settings,
  updateSetting,
  newParam,
  setNewParam,
  newDomain,
  setNewDomain
}) => {
  const addCustomParam = () => {
    if (newParam.trim() && !settings.customParams.includes(newParam.trim())) {
      updateSetting('customParams', [...settings.customParams, newParam.trim()]);
      setNewParam('');
    }
  };

  const removeCustomParam = (param: string) => {
    updateSetting('customParams', settings.customParams.filter(p => p !== param));
  };

  const addWhitelistDomain = () => {
    if (newDomain.trim() && !settings.whitelist.includes(newDomain.trim())) {
      updateSetting('whitelist', [...settings.whitelist, newDomain.trim()]);
      setNewDomain('');
    }
  };

  const removeWhitelistDomain = (domain: string) => {
    updateSetting('whitelist', settings.whitelist.filter(d => d !== domain));
  };

  return (
    <div className="card">
      <h2>Settings</h2>
      
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">General Settings</h3>
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.autoClean}
                onChange={(e) => updateSetting('autoClean', e.target.checked)}
                className="mr-2"
              />
              Enable Auto-Clean (background processing)
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.globalStrip}
                onChange={(e) => updateSetting('globalStrip', e.target.checked)}
                className="mr-2"
              />
              Strip all tracking parameters globally
            </label>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Custom Parameters to Strip</h3>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newParam}
              onChange={(e) => setNewParam(e.target.value)}
              placeholder="e.g., utm_source"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
              onKeyPress={(e) => e.key === 'Enter' && addCustomParam()}
            />
            <button
              onClick={addCustomParam}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {settings.customParams.map(param => (
              <span key={param} className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                {param}
                <button
                  onClick={() => removeCustomParam(param)}
                  className="ml-1 text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Whitelist Domains</h3>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="e.g., accounts.google.com"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
              onKeyPress={(e) => e.key === 'Enter' && addWhitelistDomain()}
            />
            <button
              onClick={addWhitelistDomain}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {settings.whitelist.map(domain => (
              <span key={domain} className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                {domain}
                <button
                  onClick={() => removeWhitelistDomain(domain)}
                  className="ml-1 text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;