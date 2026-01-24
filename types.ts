
export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  CLEANER = 'CLEANER',
  HISTORY = 'HISTORY',
  CONFIG = 'CONFIG'
}

export interface CleanedUrl {
  id: string;
  originalUrl: string;
  cleanedUrl: string;
  timestamp: number;
  parametersRemoved: string[];
  redirectBypassed: boolean;
  type: 'job_board' | 'social_media' | 'search' | 'generic';
  extractionPath?: string[];
}

export interface CleaningStats {
  totalCleaned: number;
  paramsStripped: number;
  redirectsAvoided: number;
  privacyScore: number;
}

export interface AppSettings {
  autoClean: boolean;
  globalStrip: boolean;
  customParams: string[];
  whitelist: string[];
}
