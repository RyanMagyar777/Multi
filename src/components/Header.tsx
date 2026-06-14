import React from 'react';
import { Shortcut, PlatformType } from '../types';
import { HelpCircle, Sliders, Layers, Laptop, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import { playTickSound } from '../utils/audio';

interface HeaderProps {
  shortcuts: Shortcut[];
  uiScale: number; // slider: 12px to 22px baseline text
  setUiScale: (s: number) => void;
  onAutoLoadPresets: () => void;
}

export default function Header({
  shortcuts,
  uiScale,
  setUiScale,
  onAutoLoadPresets,
}: HeaderProps) {
  const countByPlatform = (platform: PlatformType) => {
    return shortcuts.filter((s) => s.platform === platform).length;
  };

  const handleScaleSlider = (val: number) => {
    setUiScale(val);
    playTickSound(40);
  };

  const averagePriority = shortcuts.length 
    ? (shortcuts.reduce((sum, s) => sum + s.priority, 0) / shortcuts.length).toFixed(1)
    : '0.0';

  const averageDelay = shortcuts.length
    ? (shortcuts.reduce((sum, s) => sum + s.delay, 0) / shortcuts.length).toFixed(0)
    : '0';

  return (
    <div className="border-2 border-zinc-800 bg-[#fbfbfa] rounded-organic-3 p-5 mb-6 shadow-[4px_4px_0_0_#1e293b] relative overflow-hidden">
      {/* Decorative asymmetric background accent tag */}
      <div className="absolute right-0 top-0 bg-amber-500/10 text-amber-900 border-l-2 border-b-2 border-zinc-800 px-4 py-1.5 rounded-bl-[20px] font-mono text-[10px] font-bold">
        STABLE PIPELINE PLATFORM v3.14
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          {/* Main Display Typography (using premium Outfit font) */}
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1 px-2.5 text-[10px] font-mono font-bold bg-zinc-800 text-white rounded-organic-pill border border-zinc-900 uppercase tracking-widest">
              OFFLINE-FIRST WEB APP
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          <h1 className="font-sans font-extrabold text-3xl md:text-4xl text-zinc-900 tracking-tight leading-none mb-2">
            Multi-Platform Shortcut Hub
          </h1>
          <p className="font-sans text-sm text-zinc-600 max-w-2xl leading-relaxed">
            Construct, synchronize, and test cross-platform macros, custom webhook alerts, shell automation scripting, and clipboard text expansions inside our simulated console. Configure actions effortlessly using tactile controls.
          </p>
        </div>

        {/* Global UI Scale Multiplier Slider (Mandatory always use sliders check) */}
        <div className="bg-zinc-100 p-3.5 border-2 border-zinc-300 rounded-organic-1 w-full lg:w-72 space-y-1">
          <div className="flex justify-between items-center text-xs font-mono text-zinc-700">
            <span className="font-bold flex items-center gap-1"><Sliders size={13} /> Global Text Font Scale</span>
            <span className="px-1.5 bg-white border border-zinc-700 rounded-organic-pill text-[10px] font-bold">
              {uiScale}px base
            </span>
          </div>
          <input
            id="header-ui-font-scale-slider"
            type="range"
            min="12"
            max="20"
            step="1"
            value={uiScale}
            onChange={(e) => handleScaleSlider(Number(e.target.value))}
            className="w-full h-1.5 accent-amber-600 bg-zinc-200 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[8px] text-zinc-400 font-sans">
            <span>Compact (12px)</span>
            <span>Spacious (20px)</span>
          </div>
        </div>
      </div>

      {/* Info Status Cards Grid (asymmetrical borders: rounded-organic-1, 2) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mt-5">
        
        {/* macOS Stat Card */}
        <div className="p-3 bg-white border-2 border-zinc-800 rounded-organic-1 shadow-[2px_2px_0_0_#1e293b] flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">macOS routines</span>
          <span className="text-2xl font-bold font-sans text-zinc-800">{countByPlatform('macos')}</span>
        </div>

        {/* Windows Stat Card */}
        <div className="p-3 bg-white border-2 border-zinc-800 rounded-organic-2 shadow-[2px_2px_0_0_#1e293b] flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">Windows system</span>
          <span className="text-2xl font-bold font-sans text-zinc-800">{countByPlatform('windows')}</span>
        </div>

        {/* Linux Stat Card */}
        <div className="p-3 bg-white border-2 border-zinc-800 rounded-organic-1 shadow-[2px_2px_0_0_#1e293b] flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">Linux bash</span>
          <span className="text-2xl font-bold font-sans text-zinc-800">{countByPlatform('linux')}</span>
        </div>

        {/* iPhone & Android Mobiles */}
        <div className="p-3 bg-white border-2 border-zinc-800 rounded-organic-2 shadow-[2px_2px_0_0_#1e293b] flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">Mobile Apps</span>
          <span className="text-2xl font-bold font-sans text-zinc-800">{countByPlatform('ios') + countByPlatform('android')}</span>
        </div>

        {/* Average Priority (Calculated average matching sliders) */}
        <div className="p-3 bg-white border-2 border-zinc-800 rounded-organic-1 shadow-[2px_2px_0_0_#1e293b] flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">Avg Priority</span>
          <span className="text-2xl font-bold font-sans text-amber-600">{averagePriority} ★</span>
        </div>

        {/* Total Average Delay value */}
        <div className="p-3 bg-white border-2 border-zinc-800 rounded-organic-2 shadow-[2px_2px_0_0_#1e293b] flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">Avg Delay</span>
          <span className="text-2xl font-bold font-sans text-indigo-700">{averageDelay}ms</span>
        </div>

      </div>

      {/* Quick Setup Help Instructions */}
      <div className="mt-5 p-3.5 bg-amber-50 border-2 border-amber-800/20 rounded-organic-1 text-xs text-amber-900/95 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="text-amber-800 mt-0.5 flex-shrink-0" size={16} />
          <p className="font-sans">
            <strong>Getting Started Tip:</strong> Click individual shortcuts in the dashboard list below to instantly load them into the simulation console. Ensure your browser speaker volume is enabled to hear interactive feedback.
          </p>
        </div>

        {shortcuts.length === 0 && (
          <button
            id="btn-header-autoload"
            onClick={onAutoLoadPresets}
            className="px-4 py-1.5 text-xs font-sans font-bold uppercase text-amber-950 bg-amber-200 hover:bg-amber-300 border-2 border-amber-900 rounded-organic-pill transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer flex items-center gap-1.5"
          >
            <Zap size={12} fill="currentColor" />
            Populate Preset Shortcuts
          </button>
        )}
      </div>
    </div>
  );
}
