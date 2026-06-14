export type PlatformType = 'macos' | 'windows' | 'linux' | 'ios' | 'android' | 'web';

export type ShortcutType = 'url' | 'text' | 'keycombo' | 'webhook' | 'script';

export interface Shortcut {
  id: string;
  name: string;
  description: string;
  platform: PlatformType;
  type: ShortcutType;
  actionValue: string;
  delay: number; // millisecond delay slider: 0 - 5000ms
  repeat: number; // repetition slider: 1 - 10 times
  priority: number; // priority level slider: 1 - 5
  soundVolume: number; // audio volume feedback slider: 0 - 100%
  fontScale: number; // visual readout size scale slider: 50 - 150%
  colorHex: string; // design accent state
  isActive: boolean;
}

export interface SimulationLog {
  id: string;
  timestamp: string;
  shortcutName: string;
  platform: PlatformType;
  type: ShortcutType;
  status: 'pending' | 'executing' | 'success' | 'failed';
  message: string;
  durationMs: number;
}

export interface PanelState {
  creator: boolean;
  simulator: boolean;
  presets: boolean;
  logs: boolean;
  settings: boolean;
}
