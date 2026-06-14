import React, { useState } from 'react';
import { Shortcut } from '../types';
import { INITIAL_PRESETS } from '../data';
import { Sparkles, Check, Import, HelpCircle, ShieldAlert, ChevronDown, ChevronUp, Sliders } from 'lucide-react';
import { playTickSound } from '../utils/audio';

interface PanelPresetsProps {
  isOpen: boolean;
  onToggle: () => void;
  onClone: (preset: Shortcut) => void;
  existingShortcutsIds: string[];
}

export default function PanelPresets({
  isOpen,
  onToggle,
  onClone,
  existingShortcutsIds,
}: PanelPresetsProps) {
  // Use sliders to filter system presets! Very clever approach matching user's constraint.
  const [minPriority, setMinPriority] = useState(1); // filter by priority (1 to 5 stars)
  const [maxDelay, setMaxDelay] = useState(5000); // filter by delay threshold (0 to 5000ms)
  
  const [clonedIds, setClonedIds] = useState<string[]>([]);

  const handleCloneClick = (preset: Shortcut) => {
    // Clone with fresh ID
    onClone(preset);
    setClonedIds((prev) => [...prev, preset.id]);
    playTickSound(preset.soundVolume);
    setTimeout(() => {
      setClonedIds((prev) => prev.filter((id) => id !== preset.id));
    }, 1200);
  };

  // Perform slider-based filtering
  const filteredPresets = INITIAL_PRESETS.filter((p) => {
    return p.priority >= minPriority && p.delay <= maxDelay;
  });

  return (
    <div className="border-2 border-zinc-800 bg-[#faf9f6] rounded-organic-3 p-5 mb-6 transition-all duration-300 shadow-[4px_4px_0_0_#1e293b]">
      {/* Panel accordion header */}
      <div 
        id="panel-presets-header"
        onClick={onToggle}
        className="flex justify-between items-center cursor-pointer select-none pb-2 border-b-2 border-dashed border-zinc-200"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-pink-100 text-pink-800 rounded-organic-1 border-2 border-zinc-800">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="font-sans font-bold text-lg text-zinc-900 tracking-tight">
              Pre-Configured System Presets Library
            </h3>
            <p className="text-xs text-zinc-500 font-sans">
              Instant shortcuts presets filtered dynamically by tactile sliders. Only original presets displayed.
            </p>
          </div>
        </div>
        <button 
          id="btn-presets-panel-toggle"
          className="p-1 rounded-organic-pill bg-zinc-100 border border-zinc-800 text-zinc-700 hover:bg-zinc-200 transition-colors"
        >
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-5 space-y-6 animate-fadeIn">
          {/* Slider Filter Station */}
          <div className="bg-zinc-100/80 p-4 border-2 border-zinc-300 rounded-organic-2 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Sliders size={14} className="text-zinc-600" />
              <h4 className="text-xs font-mono font-bold uppercase text-zinc-700 tracking-wider">
                TACTILE REGRESSION SLIDER FILTERS (LIMIT SHOWN PRESETS)
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Star Priority Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span>⭐ Minimum Priority Allowed</span>
                  <span className="font-bold bg-white px-2 border border-zinc-800 rounded-organic-pill text-[10px]">
                    Level {minPriority} or higher
                  </span>
                </div>
                <input
                  id="preset-slider-priority-filter"
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={minPriority}
                  onChange={(e) => {
                    setMinPriority(Number(e.target.value));
                    playTickSound(35);
                  }}
                  className="w-full accent-pink-700 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-zinc-400">
                  <span>Lvl 1 (Any)</span>
                  <span>Lvl 5 (Critical only)</span>
                </div>
              </div>

              {/* Delay threshold slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span>⏱️ Maximum Allowed Delay Scale</span>
                  <span className="font-bold bg-white px-2 border border-zinc-800 rounded-organic-pill text-[10px]">
                    Under {(maxDelay / 1000).toFixed(1)}s ({maxDelay}ms)
                  </span>
                </div>
                <input
                  id="preset-slider-delay-filter"
                  type="range"
                  min="500"
                  max="5000"
                  step="250"
                  value={maxDelay}
                  onChange={(e) => {
                    setMaxDelay(Number(e.target.value));
                    playTickSound(35);
                  }}
                  className="w-full accent-pink-700 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-zinc-400">
                  <span>Fast (&lt;0.5s)</span>
                  <span>Any Time (5.0s max)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preset Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPresets.length === 0 ? (
              <div className="col-span-full py-8 text-center bg-white border border-zinc-300 rounded-organic-2 text-zinc-400 italic text-sm">
                No system presets match your dynamic slider configurations. Relax the criteria to view entries.
              </div>
            ) : (
              filteredPresets.map((preset) => {
                const alreadyCloned = clonedIds.includes(preset.id);
                return (
                  <div
                    key={preset.id}
                    className="bg-white border-2 border-zinc-800 rounded-organic-1 p-4 shadow-[3px_3px_0_0_#1e293b] flex flex-col justify-between transition-all hover:translate-y-[-2px]"
                    style={{ borderColor: preset.colorHex }}
                  >
                    <div>
                      {/* Meta layout */}
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[9px] font-mono uppercase bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-organic-tabs border border-zinc-400 font-bold">
                          {preset.platform === 'macos' ? ' macOS' : preset.platform === 'windows' ? '❖ Win' : preset.platform === 'linux' ? '🐧 Linux' : preset.platform === 'web' ? '🌐 Web' : preset.platform === 'ios' ? '📱 iOS' : '🤖 Android'}
                        </span>
                        
                        <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase">
                          {preset.type}
                        </span>
                      </div>

                      {/* Header title */}
                      <h4 className="font-sans font-bold text-[15px] text-zinc-900 line-clamp-1 mb-1 tracking-tight">
                        {preset.name}
                      </h4>
                      
                      <p className="font-sans text-xs text-zinc-600 line-clamp-3 leading-relaxed mb-3">
                        {preset.description}
                      </p>

                      {/* Slider parameters display */}
                      <div className="p-2 bg-zinc-50 border border-zinc-200 rounded-organic-1 mb-4 text-[10px] space-y-1 font-mono text-zinc-600">
                        <div className="flex justify-between">
                          <span>Delay value:</span>
                          <span className="font-bold">{preset.delay}ms</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Repetitions:</span>
                          <span className="font-bold">{preset.repeat}x</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Priority Stars:</span>
                          <span className="font-bold text-amber-600">{'★'.repeat(preset.priority)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      id={`btn-clone-preset-${preset.id}`}
                      onClick={() => handleCloneClick(preset)}
                      disabled={alreadyCloned}
                      className={`w-full py-2 font-sans font-bold text-xs uppercase border-2 border-zinc-800 shadow-[2px_2px_0_0_#1e293b] rounded-organic-pill transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5 ${
                        alreadyCloned
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-800 shadow-none scale-[0.98]'
                          : 'bg-white text-zinc-800 hover:bg-zinc-50'
                      }`}
                    >
                      {alreadyCloned ? (
                        <>
                          <Check size={12} className="text-emerald-700 stroke-[3px]" />
                          Ready & cloned
                        </>
                      ) : (
                        <>
                          <Import size={12} />
                          Clone to Workspace
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
