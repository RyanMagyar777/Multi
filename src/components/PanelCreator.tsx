import React, { useState, useEffect } from 'react';
import { Shortcut, PlatformType, ShortcutType } from '../types';
import { Plus, Check, Play, HelpCircle, FileCode, Sliders, ChevronDown, ChevronUp, Sparkles, Volume2 } from 'lucide-react';
import { playTickSound } from '../utils/audio';

interface PanelCreatorProps {
  isOpen: boolean;
  onToggle: () => void;
  onSave: (shortcut: Shortcut) => void;
  editingShortcut: Shortcut | null;
  onCancelEdit: () => void;
}

const ACCENT_COLORS = [
  { name: 'Warm Amber', hex: '#f59e0b', bg: 'bg-[#f59e0b]' },
  { name: 'Sky Tech', hex: '#3b82f6', bg: 'bg-[#3b82f6]' },
  { name: 'Emerald Live', hex: '#10b981', bg: 'bg-[#10b981]' },
  { name: 'Raspberry Run', hex: '#ec4899', bg: 'bg-[#ec4899]' },
  { name: 'Indigo Portal', hex: '#6366f1', bg: 'bg-[#6366f1]' },
  { name: 'Lime Shell', hex: '#84cc16', bg: 'bg-[#84cc16]' },
];

export default function PanelCreator({
  isOpen,
  onToggle,
  onSave,
  editingShortcut,
  onCancelEdit,
}: PanelCreatorProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [platform, setPlatform] = useState<PlatformType>('web');
  const [type, setType] = useState<ShortcutType>('url');
  const [actionValue, setActionValue] = useState('');
  
  // Custom Slider States
  const [delay, setDelay] = useState(1000); // 0 - 5000ms
  const [repeat, setRepeat] = useState(1); // 1 - 10 times
  const [priority, setPriority] = useState(3); // 1 - 5 stars
  const [soundVolume, setSoundVolume] = useState(50); // 0 - 100%
  const [fontScale, setFontScale] = useState(100); // 50 - 150%
  const [colorHex, setColorHex] = useState('#3b82f6');

  // Reset or fill form on edit trigger
  useEffect(() => {
    if (editingShortcut) {
      setName(editingShortcut.name);
      setDescription(editingShortcut.description);
      setPlatform(editingShortcut.platform);
      setType(editingShortcut.type);
      setActionValue(editingShortcut.actionValue);
      setDelay(editingShortcut.delay);
      setRepeat(editingShortcut.repeat);
      setPriority(editingShortcut.priority);
      setSoundVolume(editingShortcut.soundVolume);
      setFontScale(editingShortcut.fontScale);
      setColorHex(editingShortcut.colorHex);
    } else {
      resetForm();
    }
  }, [editingShortcut]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setPlatform('web');
    setType('url');
    setActionValue('');
    setDelay(1000);
    setRepeat(1);
    setPriority(3);
    setSoundVolume(50);
    setFontScale(100);
    setColorHex('#3b82f6');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !actionValue.trim()) return;

    const newShortcut: Shortcut = {
      id: editingShortcut ? editingShortcut.id : `shortcut-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || `My customized shortcut action.`,
      platform,
      type,
      actionValue: actionValue.trim(),
      delay,
      repeat,
      priority,
      soundVolume,
      fontScale,
      colorHex,
      isActive: editingShortcut ? editingShortcut.isActive : true,
    };

    onSave(newShortcut);
    resetForm();
    if (editingShortcut) {
      onCancelEdit();
    }
  };

  // Trigger feedback on slider update with debounce-like behavior
  const onSliderChange = (val: number, setter: (v: number) => void) => {
    setter(val);
    playTickSound(soundVolume);
  };

  const getPlaceholder = () => {
    switch (type) {
      case 'url': return 'https://example.com/workspace';
      case 'webhook': return 'https://api.internal-webhook.org/v2/trigger?secret=pass';
      case 'text': return 'Type text block to expand automatically. E.g "Warm regards, John"';
      case 'keycombo': return 'E.g. Alt + Shift + S';
      case 'script': return 'docker run -p 3000:3000 server-container';
    }
  };

  return (
    <div className="border-2 border-zinc-800 bg-[#fbfbfa] rounded-organic-2 p-5 mb-6 transition-all duration-300 shadow-[4px_4px_0_0_#1e293b]">
      {/* Panel Accordion Header */}
      <div 
        id="panel-creator-header"
        onClick={onToggle}
        className="flex justify-between items-center cursor-pointer select-none pb-2 border-b-2 border-dashed border-zinc-200"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 text-amber-800 rounded-organic-1 border-2 border-zinc-800">
            <Sliders size={20} />
          </div>
          <div>
            <h3 className="font-sans font-bold text-lg text-zinc-900 tracking-tight">
              {editingShortcut ? 'Modify Active Shortcut' : 'Create Custom Multi-Platform Shortcut'}
            </h3>
            <p className="text-xs text-zinc-500 font-sans">
              Set commands and tune priority parameters with real-time sliders.
            </p>
          </div>
        </div>
        <button 
          id="btn-creator-panel-toggle"
          className="p-1 rounded-organic-pill bg-zinc-100 border border-zinc-800 text-zinc-700 hover:bg-zinc-200 transition-colors"
        >
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {/* Accordion Content */}
      {isOpen && (
        <form onSubmit={handleSave} className="mt-5 space-y-5 animate-fadeIn">
          {/* Main Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase font-bold text-zinc-600 mb-1">Shortcut / Macro Name*</label>
              <input
                id="input-shortcut-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g. Git Backup, Team Slack"
                className="w-full px-3 py-2 bg-white border-2 border-zinc-800 rounded-organic-1 text-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase font-bold text-zinc-600 mb-1">Short Description</label>
              <input
                id="input-shortcut-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="E.g. Automates push command for rapid local tests"
                className="w-full px-3 py-2 bg-white border-2 border-zinc-800 rounded-organic-1 text-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Platform and Type Selectors - styled with asymmetrical tabs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-mono uppercase font-bold text-zinc-600 mb-1.5">Target Platform</span>
              <div className="flex flex-wrap gap-1.5">
                {(['macos', 'windows', 'linux', 'web', 'ios', 'android'] as PlatformType[]).map((p) => (
                  <button
                    key={p}
                    id={`platform-btn-${p}`}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`px-3 py-1 text-xs font-sans font-bold border-2 transition-all rounded-organic-pill tracking-tight uppercase ${
                      platform === p
                        ? 'bg-zinc-800 text-white border-zinc-800 scale-[1.03]'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-800 hover:bg-zinc-50'
                    }`}
                  >
                    {p === 'macos' ? ' macOS' : p === 'windows' ? '❖ Windows' : p === 'linux' ? '🐧 Linux' : p === 'web' ? '🌐 Web App' : p === 'ios' ? '📱 iOS App' : '🤖 Android'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-mono uppercase font-bold text-zinc-600 mb-1.5">shortcut workflow type</span>
              <div className="flex flex-wrap gap-1.5">
                {(['url', 'webhook', 'text', 'keycombo', 'script'] as ShortcutType[]).map((t) => (
                  <button
                    key={t}
                    id={`type-btn-${t}`}
                    type="button"
                    onClick={() => setType(t)}
                    className={`px-3 py-1.5 text-xs font-mono font-medium border-2 transition-all rounded-organic-tabs ${
                      type === t
                        ? 'bg-zinc-800 text-white border-zinc-800 scale-[1.03]'
                        : 'bg-white text-zinc-600 border-zinc-300 hover:border-zinc-800 hover:bg-zinc-50'
                    }`}
                  >
                    {t === 'url' && '🔗 URL Path'}
                    {t === 'webhook' && '🔔 Webhook API'}
                    {t === 'text' && '✍️ Text Expand'}
                    {t === 'keycombo' && '⌨️ Key Combo'}
                    {t === 'script' && '⚙️ Bash Shell'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action / Value Target */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-mono uppercase font-bold text-zinc-600 mb-0.5">Execution Payload / Path Target*</label>
              <span className="text-[10px] font-mono text-zinc-400">Payload input is validated</span>
            </div>
            <textarea
              id="input-shortcut-action"
              required
              rows={3}
              value={actionValue}
              onChange={(e) => setActionValue(e.target.value)}
              placeholder={getPlaceholder()}
              className="w-full px-3 py-2 bg-white border-2 border-zinc-800 rounded-organic-1 text-zinc-800 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          {/* SLIDERS SECTION (ALWAYS USE SLIDERS) */}
          <div className="p-4 bg-zinc-50 rounded-organic-2 border-2 border-zinc-200">
            <h4 className="text-xs font-mono uppercase font-bold text-amber-800 mb-4 flex items-center gap-2">
              <Sparkles size={14} /> TACTILE SLIDER CONTROLS (ALWAYS REQUIRED)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Slider 1: Delay slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span className="font-bold">⏱️ Execution Delay</span>
                  <span className="px-1.5 bg-amber-100 text-amber-900 rounded-organic-pill border border-zinc-800 text-[10px] font-bold">
                    {(delay / 1000).toFixed(2)}s ({delay}ms)
                  </span>
                </div>
                <input
                  id="slider-control-delay"
                  type="range"
                  min="0"
                  max="5000"
                  step="100"
                  value={delay}
                  onChange={(e) => onSliderChange(Number(e.target.value), setDelay)}
                  className="w-full accent-slate-800 h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-sans">
                  <span>0ms (instant)</span>
                  <span>5000ms (5s max)</span>
                </div>
              </div>

              {/* Slider 2: Repeat count slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span className="font-bold">🔁 Auto-Repeat Loop</span>
                  <span className="px-1.5 bg-blue-100 text-blue-900 rounded-organic-pill border border-zinc-800 text-[10px] font-bold">
                    {repeat} {repeat === 1 ? 'Time' : 'Repeats'}
                  </span>
                </div>
                <input
                  id="slider-control-repeat"
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={repeat}
                  onChange={(e) => onSliderChange(Number(e.target.value), setRepeat)}
                  className="w-full accent-slate-800 h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-sans">
                  <span>Single (1)</span>
                  <span>Batch (10x)</span>
                </div>
              </div>

              {/* Slider 3: Priority slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span className="font-bold">⭐ Task Run Priority</span>
                  <span className="px-1.5 bg-emerald-100 text-emerald-900 rounded-organic-pill border border-zinc-800 text-[10px] font-bold">
                    Level {priority} / 5
                  </span>
                </div>
                <input
                  id="slider-control-priority"
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={priority}
                  onChange={(e) => onSliderChange(Number(e.target.value), setPriority)}
                  className="w-full accent-slate-800 h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-sans">
                  <span>Level 1 (Low)</span>
                  <span>Level 5 (Critical)</span>
                </div>
              </div>

              {/* Slider 4: Sound Feedback Volume slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span className="font-bold flex items-center gap-1"><Volume2 size={12}/> Chime Volume</span>
                  <span className="px-1.5 bg-pink-100 text-pink-900 rounded-organic-pill border border-zinc-800 text-[10px] font-bold">
                    {soundVolume}% Volume
                  </span>
                </div>
                <input
                  id="slider-control-volume"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={soundVolume}
                  onChange={(e) => onSliderChange(Number(e.target.value), setSoundVolume)}
                  className="w-full accent-slate-800 h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-sans">
                  <span>Mute (0%)</span>
                  <span>Max (100%)</span>
                </div>
              </div>

              {/* Slider 5: Font scale slider (changes active readout display size inside slider element directly as live preview!) */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span className="font-bold">🔍 Visual Readout Scale</span>
                  <span className="px-1.5 bg-indigo-100 text-indigo-900 rounded-organic-pill border border-zinc-800 text-[10px] font-bold">
                    {fontScale}% scale
                  </span>
                </div>
                <input
                  id="slider-control-scale"
                  type="range"
                  min="50"
                  max="150"
                  step="5"
                  value={fontScale}
                  onChange={(e) => onSliderChange(Number(e.target.value), setFontScale)}
                  className="w-full accent-slate-800 h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
                />
                {/* Live rendering label using the slider's configured size! */}
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[10px] text-zinc-400">50% micro</span>
                  <span 
                    className="font-mono text-zinc-500 bg-white px-2 border border-dotted border-zinc-300 rounded" 
                    style={{ fontSize: `${Math.round(11 * (fontScale / 100))}px` }}
                  >
                    Sample text
                  </span>
                  <span className="text-[10px] text-zinc-400">150% maximum</span>
                </div>
              </div>

              {/* Visual Accent Customizer */}
              <div className="space-y-1">
                <span className="block text-xs font-mono uppercase font-bold text-zinc-700 mb-1">Visual Outline Theme Color</span>
                <div className="flex gap-2 items-center h-8">
                  {ACCENT_COLORS.map((col) => (
                    <button
                      key={col.hex}
                      id={`color-btn-${col.name.replace(/\s+/g, '-').toLowerCase()}`}
                      type="button"
                      onClick={() => {
                        setColorHex(col.hex);
                        playTickSound(soundVolume);
                      }}
                      className={`w-6 h-6 rounded-organic-thumb border-2 transition-all cursor-pointer ${col.bg} ${
                        colorHex === col.hex 
                          ? 'border-zinc-900 scale-125 shadow-sm' 
                          : 'border-white hover:scale-110'
                      }`}
                      title={col.name}
                    />
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Form Actions (Asymmetrical curves, No regular boxes) */}
          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100">
            {editingShortcut && (
              <button
                id="btn-creator-cancel-edit"
                type="button"
                onClick={onCancelEdit}
                className="px-4 py-2 font-sans font-bold text-sm text-zinc-700 bg-white border-2 border-zinc-400 hover:border-zinc-800 rounded-organic-2 transition-all cursor-pointer"
              >
                Abort Edit
              </button>
            )}
            <button
              id="btn-creator-save-shortcut"
              type="submit"
              className="px-5 py-2.5 font-sans font-bold text-sm text-white bg-zinc-800 hover:bg-zinc-900 border-2 border-zinc-800 rounded-organic-1 shadow-[3px_3px_0_0_#1e293b] hover:shadow-[1px_1px_0_0_#1e293b] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Check size={16} />
              {editingShortcut ? 'Apply Shortcut Changes' : 'Register Custom Shortcut'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
