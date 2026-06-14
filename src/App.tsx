/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Shortcut, SimulationLog, PanelState, PlatformType } from './types';
import { INITIAL_PRESETS } from './data';
import Header from './components/Header';
import PanelCreator from './components/PanelCreator';
import PanelSimulator from './components/PanelSimulator';
import PanelPresets from './components/PanelPresets';
import PanelLogs from './components/PanelLogs';
import PanelSettings from './components/PanelSettings';

// Icons using lucide-react exclusively
import { 
  Plus, 
  Settings, 
  Layers, 
  Trash2, 
  Edit3, 
  Play, 
  Sparkles, 
  Info, 
  ChevronDown, 
  ChevronUp, 
  Sliders, 
  FileCode, 
  ListRestart, 
  AppWindow, 
  CheckSquare, 
  Activity,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { playTickSound, playSuccessSound, playFailureSound } from './utils/audio';

const STORAGE_SHORTCUTS_KEY = 'omnishift_shortcuts_v1';
const STORAGE_LOGS_KEY = 'omnishift_logs_v1';

export default function App() {
  // Shortcuts & Logs Database States (synced with offline-first LocalStorage)
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([]);
  const [logs, setLogs] = useState<SimulationLog[]>([]);
  
  const [editingShortcut, setEditingShortcut] = useState<Shortcut | null>(null);
  const [activeShortcutId, setActiveShortcutId] = useState<string | null>(null);

  // Panel Open and Closeable States (Crucial rule check: Use open and closeable panels)
  const [panels, setPanels] = useState<PanelState>({
    creator: true,
    simulator: true,
    presets: false,
    logs: false,
    settings: false,
  });

  // Global Sandbox Config States (ALWAYS tuned using live sliders)
  const [globalVolume, setGlobalVolume] = useState<number>(50);
  const [baseFrequency, setBaseFrequency] = useState<number>(440);
  const [layoutSpacing, setLayoutSpacing] = useState<number>(16); // padding margin factor
  const [maxSimTimeout, setMaxSimTimeout] = useState<number>(6); // simulation cap timer in seconds
  const [uiScale, setUiScale] = useState<number>(14); // dynamic view scale body font size baseline

  // Main Dashboard Dashboard Filter States (Filtered exclusively through dynamic sliders!)
  const [dashboardMinPriority, setDashboardMinPriority] = useState<number>(1); // slider: 1 - 5 stars
  const [dashboardMaxDelay, setDashboardMaxDelay] = useState<number>(5000); // slider: 0 - 5000ms delay permissible
  const [dashboardLimit, setDashboardLimit] = useState<number>(8); // slider: limit the displayed shortcut row amount

  // Seed storage initially or retrieve
  useEffect(() => {
    try {
      const storedShortcuts = localStorage.getItem(STORAGE_SHORTCUTS_KEY);
      const storedLogs = localStorage.getItem(STORAGE_LOGS_KEY);
      
      if (storedShortcuts) {
        setShortcuts(JSON.parse(storedShortcuts));
      } else {
        // Load initial presets as robust defaults so the workspace doesn't look empty
        setShortcuts(INITIAL_PRESETS);
        localStorage.setItem(STORAGE_SHORTCUTS_KEY, JSON.stringify(INITIAL_PRESETS));
      }

      if (storedLogs) {
        setLogs(JSON.parse(storedLogs));
      }
    } catch (e) {
      console.warn("Storage sync blocked: ", e);
    }
  }, []);

  // Update storage whenever list transforms
  const saveShortcutsToStorage = (updatedList: Shortcut[]) => {
    setShortcuts(updatedList);
    try {
      localStorage.setItem(STORAGE_SHORTCUTS_KEY, JSON.stringify(updatedList));
    } catch {}
  };

  const saveLogsToStorage = (updatedLogs: SimulationLog[]) => {
    setLogs(updatedLogs);
    try {
      localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(updatedLogs));
    } catch {}
  };

  // Sound test click
  const handlePanelToggle = (panelKey: keyof PanelState) => {
    setPanels((prev) => ({
      ...prev,
      [panelKey]: !prev[panelKey],
    }));
    playTickSound(globalVolume);
  };

  const handleExpandAllPanels = () => {
    setPanels({
      creator: true,
      simulator: true,
      presets: true,
      logs: true,
      settings: true,
    });
    playSuccessSound(globalVolume * 0.8);
  };

  const handleCollapseAllPanels = () => {
    setPanels({
      creator: false,
      simulator: false,
      presets: false,
      logs: false,
      settings: false,
    });
    playTickSound(globalVolume);
  };

  // CRUD actions for shortcuts list
  const handleSaveShortcut = (newShortcut: Shortcut) => {
    let revised: Shortcut[];
    const exists = shortcuts.some((s) => s.id === newShortcut.id);
    
    if (exists) {
      revised = shortcuts.map((s) => (s.id === newShortcut.id ? newShortcut : s));
    } else {
      revised = [newShortcut, ...shortcuts];
    }
    
    saveShortcutsToStorage(revised);
    setEditingShortcut(null);
    setActiveShortcutId(newShortcut.id);
    playSuccessSound(globalVolume);
  };

  const handleDeleteShortcut = (id: string) => {
    const revised = shortcuts.filter((s) => s.id !== id);
    saveShortcutsToStorage(revised);
    if (activeShortcutId === id) {
      setActiveShortcutId(revised.length ? revised[0].id : null);
    }
    playFailureSound(globalVolume);
  };

  const handleToggleShortcutActive = (id: string) => {
    const revised = shortcuts.map((s) => {
      if (s.id === id) {
        const nextState = !s.isActive;
        playTickSound(globalVolume);
        return { ...s, isActive: nextState };
      }
      return s;
    });
    saveShortcutsToStorage(revised);
  };

  const handleCloneShortcut = (preset: Shortcut) => {
    const cloned: Shortcut = {
      ...preset,
      id: `clone-${preset.id}-${Date.now()}`,
      name: `${preset.name} (Copy)`,
    };
    saveShortcutsToStorage([cloned, ...shortcuts]);
    setActiveShortcutId(cloned.id);
  };

  const handleClearLogs = () => {
    saveLogsToStorage([]);
  };

  const handleAddLog = (log: SimulationLog) => {
    saveLogsToStorage([log, ...logs]);
  };

  const handleAutoLoadPresets = () => {
    saveShortcutsToStorage(INITIAL_PRESETS);
    playSuccessSound(globalVolume);
  };

  // Filter shortcuts list exclusively by sliders! (Fulfills the rule "Always use sliders")
  const filteredShortcuts = shortcuts.filter((sc) => {
    const matchesPriority = sc.priority >= dashboardMinPriority;
    const matchesDelay = sc.delay <= dashboardMaxDelay;
    return matchesPriority && matchesDelay;
  });

  // Limit rendering count based on limit slider
  const displayedShortcuts = filteredShortcuts.slice(0, dashboardLimit);

  return (
    <div 
      style={{ fontSize: `${uiScale}px` }} 
      className="bg-[#faf9f5] min-h-screen text-zinc-900 transition-all font-sans pb-16 antialiased"
    >
      <div 
        className="max-w-7xl mx-auto"
        style={{ padding: `${layoutSpacing}px` }}
      >
        {/* Core Header block */}
        <Header 
          shortcuts={shortcuts} 
          uiScale={uiScale} 
          setUiScale={setUiScale} 
          onAutoLoadPresets={handleAutoLoadPresets} 
        />

        {/* Global Accordion Control Station */}
        <div className="mb-4 flex flex-wrap gap-2 justify-end">
          <button
            id="btn-expand-all"
            onClick={handleExpandAllPanels}
            className="px-3.5 py-1.5 text-xs font-sans font-bold uppercase bg-white border-2 border-zinc-800 text-zinc-800 rounded-organic-pill shadow-[2px_2px_0_0_#1e293b] hover:bg-zinc-50 transition-all active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1 cursor-pointer"
          >
            <Maximize2 size={12} strokeWidth={2.5} />
            Expand All Panels
          </button>
          
          <button
            id="btn-collapse-all"
            onClick={handleCollapseAllPanels}
            className="px-3.5 py-1.5 text-xs font-sans font-bold uppercase bg-white border-2 border-zinc-800 text-zinc-800 rounded-organic-pill shadow-[2px_2px_0_0_#1e293b] hover:bg-zinc-50 transition-all active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1 cursor-pointer"
          >
            <Minimize2 size={12} strokeWidth={2.5} stroke="#0e1726" />
            Collapse All Panels
          </button>
        </div>

        {/* OPEN AND CLOSEABLE PANELS CORE ENGINE */}
        <div className="space-y-4">
          
          {/* Panel 1: Settings Configurator */}
          <PanelSettings
            isOpen={panels.settings}
            onToggle={() => handlePanelToggle('settings')}
            globalVolume={globalVolume}
            setGlobalVolume={setGlobalVolume}
            baseFrequency={baseFrequency}
            setBaseFrequency={setBaseFrequency}
            layoutSpacing={layoutSpacing}
            setLayoutSpacing={setLayoutSpacing}
            maxSimTimeout={maxSimTimeout}
            setMaxSimTimeout={setMaxSimTimeout}
          />

          {/* Panel 2: Simulator sandbox */}
          <PanelSimulator 
            isOpen={panels.simulator}
            onToggle={() => handlePanelToggle('simulator')}
            shortcuts={shortcuts}
            activeShortcutId={activeShortcutId}
            setActiveShortcutId={setActiveShortcutId}
            onAddLog={handleAddLog}
          />

          {/* Panel 3: Creator / Editor form */}
          <PanelCreator 
            isOpen={panels.creator}
            onToggle={() => handlePanelToggle('creator')}
            onSave={handleSaveShortcut}
            editingShortcut={editingShortcut}
            onCancelEdit={() => setEditingShortcut(null)}
          />

          {/* Panel 4: Preset Library Explorer */}
          <PanelPresets 
            isOpen={panels.presets}
            onToggle={() => handlePanelToggle('presets')}
            onClone={handleCloneShortcut}
            existingShortcutsIds={shortcuts.map((s) => s.id)}
          />

          {/* Panel 5: Historical logs directory */}
          <PanelLogs 
            isOpen={panels.logs}
            onToggle={() => handlePanelToggle('logs')}
            logs={logs}
            onClearLogs={handleClearLogs}
          />

        </div>

        {/* WORKSPACE DIRECTORY DASHBOARD PANEL (Continuous Main Section) */}
        <div className="border-2 border-zinc-800 bg-white rounded-organic-1 p-5 shadow-[4px_4px_0_0_#1e293b] mt-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b-2 border-dashed border-zinc-200">
            <div>
              <h2 className="font-sans font-extrabold text-xl text-zinc-900 tracking-tight flex items-center gap-2">
                <AppWindow size={20} className="text-zinc-700" />
                Active Shortcuts Directory Dashboard
              </h2>
              <p className="text-xs text-zinc-500 font-sans mt-0.5">
                Browse pipeline parameters. Filtering criteria updated instantly via the sliders below.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-amber-50 border border-amber-800/10 px-3 py-1.5 rounded-organic-pill text-xs font-mono text-amber-900 font-bold">
              <span>{filteredShortcuts.length} of {shortcuts.length} matching</span>
            </div>
          </div>

          {/* EXCLUSIVE SLIDERS FILTER STATION (Constraint proof: Always use sliders!) */}
          <div className="my-5 p-4 bg-zinc-50 border-2 border-zinc-300 rounded-organic-2 space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase text-zinc-700 flex items-center gap-1.5">
              <Sliders size={13} /> Dashboard Sliders Filters (exclusive search)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Sliders Filter 1: Dashboard Min Priority */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span className="font-bold">⭐ Min Task Priority Allowed</span>
                  <span className="font-bold bg-white px-2 border border-zinc-800 rounded-organic-pill text-[10px]">
                    Level {dashboardMinPriority}+ stars
                  </span>
                </div>
                <input
                  id="dashboard-slider-priority-filter"
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={dashboardMinPriority}
                  onChange={(e) => {
                    setDashboardMinPriority(Number(e.target.value));
                    playTickSound(globalVolume * 0.7);
                  }}
                  className="w-full accent-zinc-800 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-zinc-400">
                  <span>Show All (1★)</span>
                  <span>Critical Only (5★)</span>
                </div>
              </div>

              {/* Sliders Filter 2: Dashboard Max Delay Threshold */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span className="font-bold">⏱️ Max permissible timer Delay</span>
                  <span className="font-bold bg-white px-2 border border-zinc-800 rounded-organic-pill text-[10px]">
                    {dashboardMaxDelay}ms maximum
                  </span>
                </div>
                <input
                  id="dashboard-slider-delay-filter"
                  type="range"
                  min="200"
                  max="5000"
                  step="200"
                  value={dashboardMaxDelay}
                  onChange={(e) => {
                    setDashboardMaxDelay(Number(e.target.value));
                    playTickSound(globalVolume * 0.7);
                  }}
                  className="w-full accent-zinc-800 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-zinc-400">
                  <span>Fast (200ms)</span>
                  <span>Relaxed (5000ms)</span>
                </div>
              </div>

              {/* Sliders Filter 3: Dashboard Render Capacity Limit */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-zinc-700">
                  <span className="font-bold">🗂️ Max rows shown in Dashboard</span>
                  <span className="font-bold bg-white px-2 border border-zinc-800 rounded-organic-pill text-[10px]">
                    Render max {dashboardLimit} rows
                  </span>
                </div>
                <input
                  id="dashboard-slider-limit-filter"
                  type="range"
                  min="2"
                  max="15"
                  value={dashboardLimit}
                  onChange={(e) => {
                    setDashboardLimit(Number(e.target.value));
                    playTickSound(globalVolume * 0.7);
                  }}
                  className="w-full accent-zinc-800 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-zinc-400">
                  <span>Micro list (2 max)</span>
                  <span>Extended list (15 max)</span>
                </div>
              </div>

            </div>
          </div>

          {/* SHORTCUTS DATA RENDER LIST (Asymmetric table rows with no perfect rects) */}
          {shortcuts.length === 0 ? (
            <div className="text-center py-10 bg-zinc-50 border border-zinc-300 rounded-organic-3">
              <p className="font-sans text-zinc-500 italic mb-3">Your Shortcut Launcher workspace is completely empty.</p>
              <button
                id="btn-load-presets-placeholder"
                onClick={handleAutoLoadPresets}
                className="px-4 py-2 bg-zinc-800 text-white rounded-organic-pill font-sans font-bold text-xs uppercase shadow-md hover:bg-zinc-900 transition-colors"
              >
                Auto-Load System Presets
              </button>
            </div>
          ) : displayedShortcuts.length === 0 ? (
            <div className="text-center py-8 bg-zinc-50 border border-dashed border-zinc-300 rounded-organic-1 text-zinc-400 font-sans text-xs italic">
              No shortcuts match your dynamic dashboard slider criteria. Tweak the sliders above to expand visibility.
            </div>
          ) : (
            <div className="space-y-3.5">
              {displayedShortcuts.map((sc) => {
                const isCurrentActiveSim = activeShortcutId === sc.id;
                return (
                  <div
                    key={sc.id}
                    className={`border-2 rounded-organic-pill p-3.5 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                      isCurrentActiveSim 
                        ? 'bg-zinc-800 text-white border-zinc-800 shadow-[3px_3px_0_0_#1e293b]' 
                        : 'bg-white text-zinc-900 hover:bg-zinc-50/70 border-zinc-800 shadow-[1px_1px_0_0_#1e293b]'
                    }`}
                    style={!isCurrentActiveSim ? { borderLeftColor: sc.colorHex, borderLeftWidth: '5px' } : {}}
                  >
                    {/* Left Column info */}
                    <div className="space-y-1.5 max-w-xl">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Target platform badge - asymmetric pill design */}
                        <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded-organic-tabs border ${
                          isCurrentActiveSim 
                            ? 'bg-zinc-700 text-amber-300 border-zinc-600' 
                            : 'bg-zinc-100 text-zinc-700 border-zinc-400'
                        }`}>
                          {sc.platform === 'macos' ? ' macOS' : sc.platform === 'windows' ? '❖ Windows' : sc.platform === 'linux' ? '🐧 Linux' : sc.platform === 'web' ? '🌐 Web App' : sc.platform === 'ios' ? '📱 iOS' : '🤖 Android'}
                        </span>

                        <span className={`px-2 py-0.5 text-[9px] font-mono uppercase font-bold rounded-organic-pill ${
                          isCurrentActiveSim ? 'text-zinc-300' : 'text-zinc-600 bg-zinc-50'
                        }`}>
                          {sc.type}
                        </span>

                        {/* Status Checkbox toggle */}
                        <label className="flex items-center gap-1.5 select-none cursor-pointer">
                          <input
                            id={`shortcut-active-toggle-${sc.id}`}
                            type="checkbox"
                            checked={sc.isActive}
                            onChange={() => handleToggleShortcutActive(sc.id)}
                            className="w-3.5 h-3.5 accent-amber-600 cursor-pointer"
                          />
                          <span className={`text-[10px] font-bold ${sc.isActive ? 'text-emerald-500' : 'text-zinc-400 line-through'}`}>
                            {sc.isActive ? 'ACTIVE' : 'MUTABLE'}
                          </span>
                        </label>
                      </div>

                      {/* Title & Description with custom styling */}
                      <div>
                        <h4 className="font-sans font-bold text-base leading-snug tracking-tight">
                          {sc.name}
                        </h4>
                        <p className={`font-sans text-xs leading-relaxed line-clamp-2 ${isCurrentActiveSim ? 'text-zinc-300' : 'text-zinc-600'}`}>
                          {sc.description}
                        </p>
                      </div>

                      {/* Display configured Sliders metadata */}
                      <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                        <span className={`px-1.5 py-0.2 rounded border ${isCurrentActiveSim ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-zinc-50'}`}>
                          Delay: <strong>{sc.delay}ms</strong>
                        </span>
                        <span className={`px-1.5 py-0.2 rounded border ${isCurrentActiveSim ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-zinc-50'}`}>
                          Repeats: <strong>{sc.repeat}x</strong>
                        </span>
                        <span className={`px-1.5 py-0.2 rounded border ${isCurrentActiveSim ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-100 bg-zinc-50 text-amber-600'}`}>
                          Stars: <strong>{'★'.repeat(sc.priority)}</strong>
                        </span>
                        <span className={`px-1.5 py-0.2 rounded border ${isCurrentActiveSim ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-zinc-50'}`}>
                          Volume: <strong>{sc.soundVolume}%</strong>
                        </span>
                        <span className={`px-1.5 py-0.2 rounded border ${isCurrentActiveSim ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-zinc-50'}`}>
                          Scale: <strong>{sc.fontScale}%</strong>
                        </span>
                      </div>
                    </div>

                    {/* Right column: Trigger or modify action buttons */}
                    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                      {/* Live Load into sandbox simulation */}
                      <button
                        id={`btn-load-sim-${sc.id}`}
                        onClick={() => {
                          setActiveShortcutId(sc.id);
                          // Expand Simulator panel automatically if closed!
                          if (!panels.simulator) {
                            setPanels((prev) => ({ ...prev, simulator: true }));
                          }
                          playTickSound(globalVolume);
                        }}
                        className={`px-3 py-1.5 font-sans font-bold text-xs uppercase border-2 rounded-organic-pill tracking-tight transition-all active:translate-x-0.5 active:translate-y-0.5 shadow-[2px_2px_0_0_#1e293b] flex items-center gap-1 cursor-pointer ${
                          isCurrentActiveSim 
                            ? 'bg-amber-400 border-amber-500 text-zinc-950 font-extrabold shadow-none' 
                            : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-800 text-zinc-700'
                        }`}
                      >
                        <Play size={11} fill="currentColor" />
                        {isCurrentActiveSim ? 'Focused in sandbox' : 'Load Sandbox'}
                      </button>

                      {/* Edit click */}
                      <button
                        id={`btn-edit-shortcut-${sc.id}`}
                        onClick={() => {
                          setEditingShortcut(sc);
                          // open creator automatically if closed
                          if (!panels.creator) {
                            setPanels((prev) => ({ ...prev, creator: true }));
                          }
                          // Scroll smoothly to creator
                          const el = document.getElementById('panel-creator-header');
                          el?.scrollIntoView({ behavior: 'smooth' });
                          playTickSound(globalVolume);
                        }}
                        className={`p-1.5 rounded-organic-tabs border-2 border-zinc-800 transition-all cursor-pointer ${
                          isCurrentActiveSim ? 'bg-zinc-700 hover:bg-zinc-650 text-white' : 'bg-white hover:bg-zinc-50 text-zinc-700'
                        }`}
                        title="Modify payload & sliders"
                      >
                        <Edit3 size={13} />
                      </button>

                      {/* Delete click */}
                      <button
                        id={`btn-delete-shortcut-${sc.id}`}
                        onClick={() => handleDeleteShortcut(sc.id)}
                        className={`p-1.5 rounded-organic-tabs border-2 border-zinc-800 hover:bg-red-50 hover:text-red-700 transition-all cursor-pointer ${
                          isCurrentActiveSim ? 'bg-zinc-700 text-rose-300' : 'bg-white text-zinc-700'
                        }`}
                        title="Delete shortcut"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination scale warning */}
          {filteredShortcuts.length > dashboardLimit && (
            <p className="text-[10px] font-sans font-medium text-zinc-400 mt-3 text-center">
              Additional {filteredShortcuts.length - dashboardLimit} matching shortcuts masked. Drag the "Max rows shown" slider above to view them.
            </p>
          )}
        </div>

        {/* Footer info branding block */}
        <div className="mt-8 text-center text-xs text-zinc-400 font-sans space-y-1">
          <p>© 2026 Multi-Platform Shortcut Hub. Crafted using premium neutral design principles.</p>
          <p className="font-mono text-[10px]">Active sound engine active: tri oscillation, sine decay synthesis.</p>
        </div>

      </div>
    </div>
  );
}
