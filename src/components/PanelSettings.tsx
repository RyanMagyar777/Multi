import React from 'react';
import { Sliders, HelpCircle, Volume2, Shield, Settings, Play, ChevronDown, ChevronUp } from 'lucide-react';
import { playTickSound, playSuccessSound } from '../utils/audio';

interface PanelSettingsProps {
  isOpen: boolean;
  onToggle: () => void;
  globalVolume: number;
  setGlobalVolume: (v: number) => void;
  baseFrequency: number;
  setBaseFrequency: (f: number) => void;
  layoutSpacing: number; // slider: spacing padding (12px to 28px)
  setLayoutSpacing: (s: number) => void;
  maxSimTimeout: number; // slider: max simulation duration timeout (1s to 12s)
  setMaxSimTimeout: (t: number) => void;
}

export default function PanelSettings({
  isOpen,
  onToggle,
  globalVolume,
  setGlobalVolume,
  baseFrequency,
  setBaseFrequency,
  layoutSpacing,
  setLayoutSpacing,
  maxSimTimeout,
  setMaxSimTimeout,
}: PanelSettingsProps) {

  const handleVolumeChange = (val: number) => {
    setGlobalVolume(val);
    // Play sound feedback with new volume to let the user immediately hear it!
    playTickSound(val);
  };

  const handleFrequencyChange = (val: number) => {
    setBaseFrequency(val);
    // Synthesis sound to verify audio oscillator pitch change!
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = val;
      gain.gain.setValueAtTime((globalVolume / 100) * 0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {}
  };

  return (
    <div className="border-2 border-zinc-800 bg-[#f9fbf9] rounded-organic-1 p-5 mb-6 transition-all duration-300 shadow-[4px_4px_0_0_#1e293b]">
      {/* Panel accordion header */}
      <div 
        id="panel-settings-header"
        onClick={onToggle}
        className="flex justify-between items-center cursor-pointer select-none pb-2 border-b-2 border-dashed border-zinc-200"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 text-slate-800 rounded-organic-2 border-2 border-zinc-800">
            <Settings size={20} />
          </div>
          <div>
            <h3 className="font-sans font-bold text-lg text-zinc-900 tracking-tight">
              Platform Sandbox Global System Config
            </h3>
            <p className="text-xs text-zinc-500 font-sans">
              Tailor layout dimensions, synthesis pitch, and pipeline limits exclusively through sliders.
            </p>
          </div>
        </div>
        <button 
          id="btn-settings-panel-toggle"
          className="p-1 rounded-organic-pill bg-zinc-100 border border-zinc-800 text-zinc-700 hover:bg-zinc-200 transition-colors"
        >
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-5 space-y-6 animate-fadeIn">
          {/* Slider Layout Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Slider 1: Global Master Volume */}
            <div className="space-y-1 bg-white p-3 border border-zinc-300 rounded-organic-2">
              <div className="flex justify-between text-xs font-mono text-zinc-700">
                <span className="font-bold flex items-center gap-1"><Volume2 size={12} /> Master Volume</span>
                <span className="font-bold text-zinc-800">{globalVolume}%</span>
              </div>
              <input
                id="settings-slider-volume"
                type="range"
                min="0"
                max="100"
                step="5"
                value={globalVolume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-full accent-slate-800 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
              />
              <p className="text-[9px] text-zinc-400 font-sans leading-tight">
                Controls all system click-beeps and success chord sequences.
              </p>
            </div>

            {/* Slider 2: Synthesizer Pitch Frequency */}
            <div className="space-y-1 bg-white p-3 border border-zinc-300 rounded-organic-1">
              <div className="flex justify-between text-xs font-mono text-zinc-700">
                <span className="font-bold">✨ Synthesis Pitch</span>
                <span className="font-bold text-zinc-800">{baseFrequency} Hz</span>
              </div>
              <input
                id="settings-slider-frequency"
                type="range"
                min="150"
                max="900"
                step="25"
                value={baseFrequency}
                onChange={(e) => handleFrequencyChange(Number(e.target.value))}
                className="w-full accent-slate-800 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
              />
              <p className="text-[9px] text-zinc-400 font-sans leading-tight">
                Sets baseline frequency oscillator Hertz notes (150Hz low hum - 900Hz high chirp).
              </p>
            </div>

            {/* Slider 3: Dynamic Padding Spacing */}
            <div className="space-y-1 bg-white p-3 border border-zinc-300 rounded-organic-2">
              <div className="flex justify-between text-xs font-mono text-zinc-700">
                <span className="font-bold">📐 UI Padding Layout</span>
                <span className="font-bold text-zinc-800">{layoutSpacing}px</span>
              </div>
              <input
                id="settings-slider-spacing"
                type="range"
                min="12"
                max="28"
                step="2"
                value={layoutSpacing}
                onChange={(e) => {
                  setLayoutSpacing(Number(e.target.value));
                  playTickSound(globalVolume);
                }}
                className="w-full accent-slate-800 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
              />
              <p className="text-[9px] text-zinc-400 font-sans leading-tight">
                Sets overall container grid padding scale. Changes spacing on live widgets.
              </p>
            </div>

            {/* Slider 4: Pipeline Timeout Limits */}
            <div className="space-y-1 bg-white p-3 border border-zinc-300 rounded-organic-1">
              <div className="flex justify-between text-xs font-mono text-zinc-700">
                <span className="font-bold">🛡️ Max Run Timeout</span>
                <span className="font-bold text-zinc-800">{maxSimTimeout}s limit</span>
              </div>
              <input
                id="settings-slider-timeout"
                type="range"
                min="1"
                max="12"
                step="1"
                value={maxSimTimeout}
                onChange={(e) => {
                  setMaxSimTimeout(Number(e.target.value));
                  playTickSound(globalVolume);
                }}
                className="w-full accent-slate-800 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
              />
              <p className="text-[9px] text-zinc-400 font-sans leading-tight">
                Instructs simulation watchdogs to terminate complex operations.
              </p>
            </div>

          </div>

          {/* Preset trigger button checks */}
          <div className="flex items-center justify-between p-3 bg-white border border-zinc-200 rounded-organic-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-sans text-zinc-600 font-medium">Click sound test output generator</span>
            </div>
            <button
              id="btn-settings-sound-test"
              onClick={() => playSuccessSound(globalVolume)}
              className="px-3 py-1 bg-zinc-800 hover:bg-zinc-900 text-white rounded-organic-pill border border-zinc-800 font-mono font-bold text-[10px] uppercase shadow-[2px_2px_0_0_#121824] transition-all cursor-pointer"
            >
              Play Success Melodic Chord
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
