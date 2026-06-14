import React, { useState, useEffect } from 'react';
import { Shortcut, SimulationLog, PlatformType } from '../types';
import { Play, Terminal, HelpCircle, Laptop, Smartphone, Globe, RefreshCcw, Sliders, ChevronDown, ChevronUp, CheckCircle, AlertTriangle } from 'lucide-react';
import { playSuccessSound, playTriggerSound, playFailureSound } from '../utils/audio';

interface PanelSimulatorProps {
  isOpen: boolean;
  onToggle: () => void;
  shortcuts: Shortcut[];
  activeShortcutId: string | null;
  setActiveShortcutId: (id: string | null) => void;
  onAddLog: (log: SimulationLog) => void;
}

export default function PanelSimulator({
  isOpen,
  onToggle,
  shortcuts,
  activeShortcutId,
  setActiveShortcutId,
  onAddLog,
}: PanelSimulatorProps) {
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState<'idle' | 'preparing' | 'delaying' | 'repeating' | 'completed' | 'failed'>('idle');
  const [currentRepeatIndex, setCurrentRepeatIndex] = useState(1);
  const [progress, setProgress] = useState(0);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  
  // Interactive Sliders for the simulator mechanics!
  const [simSpeedFactor, setSimSpeedFactor] = useState(100); // slider: speed scaling (50% to 200%)
  const [simNetworkJitter, setSimNetworkJitter] = useState(150); // slider: mock latency overhead (0ms to 800ms)

  const activeShortcut = shortcuts.find((s) => s.id === activeShortcutId) || shortcuts[0];

  useEffect(() => {
    if (activeShortcut && !activeShortcutId) {
      setActiveShortcutId(activeShortcut.id);
    }
  }, [shortcuts, activeShortcutId]);

  // Clean terminal line output
  const logToTerminal = (msg: string) => {
    setTerminalLines((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleSimulate = async () => {
    if (!activeShortcut || isSimulating) return;

    setIsSimulating(true);
    setTerminalLines([]);
    setProgress(0);
    
    const speedMultiplier = simSpeedFactor / 100; // 0.5 to 2.0x
    const adjustedDelay = Math.max(50, activeShortcut.delay / speedMultiplier);
    const loopRepetitions = activeShortcut.repeat;
    const baseLatency = simNetworkJitter;

    try {
      // Step 1: Initialize Task
      setSimStep('preparing');
      playTriggerSound(activeShortcut.soundVolume);
      logToTerminal(`🚀 INITIALIZING MULTI-PLATFORM AUTOMATION PATH`);
      logToTerminal(`📡 Target Platform: ${activeShortcut.platform.toUpperCase()} | Engine Protocol: ${activeShortcut.type.toUpperCase()}`);
      logToTerminal(`📋 Priority Rank: Level ${activeShortcut.priority} out of 5`);
      setProgress(15);
      await sleep(400);

      // Step 2: Simulate Delay Countdown
      setSimStep('delaying');
      logToTerminal(`⏳ Priming micro-scheduler delay... waiting ${activeShortcut.delay}ms`);
      
      const delaySteps = 5;
      for (let i = 1; i <= delaySteps; i++) {
        await sleep(adjustedDelay / delaySteps);
        setProgress(15 + Math.round((i / delaySteps) * 25));
        logToTerminal(`⏰ Sync count: ${Math.round((i / delaySteps) * 100)}% of delay completed`);
      }

      // Step 3: Loop Repeat Batches
      setSimStep('repeating');
      for (let rep = 1; rep <= loopRepetitions; rep++) {
        setCurrentRepeatIndex(rep);
        logToTerminal(`⚙️ Dispatched Action Loop: [Batch ${rep} of ${loopRepetitions}]`);
        logToTerminal(`⚡ Payload trigger: "${activeShortcut.actionValue.substring(0, 50)}${activeShortcut.actionValue.length > 50 ? '...' : ''}"`);
        
        // Simulating some async webhook or shell delay with network jitter slider
        if (baseLatency > 0) {
          await sleep(baseLatency * (0.8 + Math.random() * 0.4)); 
        }
        
        playTriggerSound(activeShortcut.soundVolume * 0.6); // smaller repetition tick Sound
        logToTerminal(`✅ Execution loop #${rep} resolved successfully with zero errors.`);
        setProgress(40 + Math.round((rep / loopRepetitions) * 50));
      }

      // Step 4: Complete and Log
      setProgress(100);
      setSimStep('completed');
      playSuccessSound(activeShortcut.soundVolume);
      logToTerminal(`🎉 ALL PIPELINE TASKS RESOLVED. Pipeline status code: 200 OK.`);

      // Log into permanent local database/history
      const newLog: SimulationLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        shortcutName: activeShortcut.name,
        platform: activeShortcut.platform,
        type: activeShortcut.type,
        status: 'success',
        message: `Successfully executed trigger loop ${loopRepetitions}x. Net latency: ${baseLatency}ms. Priority: L${activeShortcut.priority}`,
        durationMs: Math.round(activeShortcut.delay + (loopRepetitions * baseLatency)),
      };
      onAddLog(newLog);

    } catch (err) {
      setSimStep('failed');
      playFailureSound(activeShortcut.soundVolume);
      logToTerminal(`❌ automation scheduler pipeline breached or timeout.`);
      
      const failedLog: SimulationLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        shortcutName: activeShortcut ? activeShortcut.name : 'Unknown',
        platform: activeShortcut ? activeShortcut.platform : 'web',
        type: activeShortcut ? activeShortcut.type : 'url',
        status: 'failed',
        message: `Simulation interface aborted with error validation exceptions.`,
        durationMs: 0,
      };
      onAddLog(failedLog);
    } finally {
      setIsSimulating(false);
    }
  };

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  // Determine mockup device rendering style matching selected platform
  const getSimulatedScreenStyle = () => {
    switch (activeShortcut?.platform) {
      case 'macos':
      case 'linux':
        return {
          bg: 'bg-zinc-900 border-zinc-700',
          title: activeShortcut.platform === 'macos' ? ' Bash shell - Terminal.sh' : '🐧 GNU Bash Terminal - Console',
          headerBg: 'bg-zinc-800 text-zinc-300',
          dot: 'bg-red-400 bg-amber-400 bg-emerald-400',
        };
      case 'windows':
        return {
          bg: 'bg-[#0f172a] border-zinc-600',
          title: '❖ Windows PowerShell (CMD.exe)',
          headerBg: 'bg-sky-950 text-sky-200',
          dot: 'bg-indigo-300/60',
        };
      case 'ios':
      case 'android':
        return {
          bg: 'bg-[#e2e8f0] border-zinc-400',
          title: activeShortcut.platform === 'ios' ? '📱 Mobile Safari (iOS)' : '🤖 Android Custom Device WebView',
          headerBg: 'bg-slate-300 text-slate-800',
          dot: 'bg-slate-400',
        };
      default:
        return {
          bg: 'bg-zinc-50 border-zinc-400',
          title: '🌐 Web Dispatch Console (https://localhost:3000)',
          headerBg: 'bg-zinc-100 text-zinc-700',
          dot: 'bg-zinc-300',
        };
    }
  };

  const mockTheme = getSimulatedScreenStyle();

  return (
    <div className="border-2 border-zinc-800 bg-[#fefefe] rounded-organic-1 p-5 mb-6 transition-all duration-300 shadow-[4px_4px_0_0_#1e293b]">
      {/* Panel Accordion Header */}
      <div 
        id="panel-simulator-header"
        onClick={onToggle}
        className="flex justify-between items-center cursor-pointer select-none pb-2 border-b-2 border-dashed border-zinc-200"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded-organic-2 border-2 border-zinc-800">
            <Play size={20} />
          </div>
          <div>
            <h3 className="font-sans font-bold text-lg text-zinc-900 tracking-tight">
              Interactive Execution Simulator Sandbox
            </h3>
            <p className="text-xs text-zinc-500 font-sans">
              Run active shortcut pipelines, view live process logs on custom mockup screens.
            </p>
          </div>
        </div>
        <button 
          id="btn-simulator-panel-toggle"
          className="p-1 rounded-organic-pill bg-zinc-100 border border-zinc-800 text-zinc-700 hover:bg-zinc-200 transition-colors"
        >
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-5 space-y-6 animate-fadeIn">
          {shortcuts.length === 0 ? (
            <div className="text-center py-6 bg-zinc-50 border border-zinc-300 rounded-organic-2 font-sans text-zinc-500">
              No shortcuts registered yet. Register a shortcut or load system presets to begin simulations.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Simulator Options Column [3 cols] */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-zinc-50 p-4 border-2 border-zinc-300 rounded-organic-2">
                  <h4 className="text-xs font-mono font-bold text-zinc-800 uppercase mb-3 flex items-center gap-1.5">
                    <Sliders size={13} strokeWidth={2.5} /> Active Target
                  </h4>

                  <div className="space-y-2">
                    <label className="block text-xs font-mono uppercase text-zinc-500">Select Target Shortcut</label>
                    <select
                      id="simulator-shortcut-select"
                      value={activeShortcutId || ''}
                      onChange={(e) => {
                        setActiveShortcutId(e.target.value);
                        setTerminalLines([]);
                        setSimStep('idle');
                      }}
                      className="w-full bg-white px-3 py-1.5 text-xs text-zinc-800 font-sans border-2 border-zinc-800 rounded-organic-pill focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      {shortcuts.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.platform.toUpperCase()} - {s.name} ({s.type})
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeShortcut && (
                    <div className="mt-3 p-2.5 bg-white border border-zinc-200 rounded-organic-1 text-xs space-y-1">
                      <div className="flex justify-between font-mono font-bold text-[10px]" style={{ color: activeShortcut.colorHex }}>
                        <span>Target: {activeShortcut.platform.toUpperCase()}</span>
                        <span>{activeShortcut.type.toUpperCase()}</span>
                      </div>
                      <p className="font-sans text-zinc-700 line-clamp-2 leading-snug">{activeShortcut.description}</p>
                      <div className="text-[10px] font-mono text-zinc-500 bg-zinc-50 p-1 rounded overflow-hidden text-ellipsis whitespace-nowrap">
                        {activeShortcut.actionValue}
                      </div>
                    </div>
                  )}
                </div>

                {/* SIMULATOR SLIDERS SETTINGS */}
                <div className="bg-zinc-50 p-4 border-2 border-zinc-300 rounded-organic-1 space-y-4">
                  <h4 className="text-xs font-mono font-bold text-amber-800 uppercase flex items-center gap-1.5">
                    <Sliders size={13} /> Simulation Sliders
                  </h4>

                  {/* Simulator Slider 1: Speed Factor */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono text-zinc-700">
                      <span className="font-bold">⚡ Simulation Warp</span>
                      <span className="text-[10px] font-bold text-amber-900 bg-amber-100 border border-zinc-800 px-1 rounded">
                        {simSpeedFactor}% speed
                      </span>
                    </div>
                    <input
                      id="simulator-slider-speed"
                      type="range"
                      min="50"
                      max="200"
                      step="10"
                      value={simSpeedFactor}
                      onChange={(e) => setSimSpeedFactor(Number(e.target.value))}
                      className="w-full accent-emerald-700 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-zinc-400">
                      <span>0.5x Slow</span>
                      <span>1.0x Normal</span>
                      <span>2.0x Warp</span>
                    </div>
                  </div>

                  {/* Simulator Slider 2: Latency Network Jitter */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono text-zinc-700">
                      <span className="font-bold">🌐 Simulated Latency</span>
                      <span className="text-[10px] font-bold text-blue-900 bg-blue-100 border border-zinc-800 px-1 rounded">
                        {simNetworkJitter}ms jitter
                      </span>
                    </div>
                    <input
                      id="simulator-slider-latency"
                      type="range"
                      min="0"
                      max="800"
                      step="50"
                      value={simNetworkJitter}
                      onChange={(e) => setSimNetworkJitter(Number(e.target.value))}
                      className="w-full accent-emerald-700 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-zinc-400">
                      <span>0ms (LAN)</span>
                      <span>400ms (Broadband)</span>
                      <span>800ms (Satellite)</span>
                    </div>
                  </div>

                  {/* Trigger Action Button (Asymmetric Rounded shape, No regular boxes) */}
                  <button
                    id="btn-simulator-trigger"
                    onClick={handleSimulate}
                    disabled={isSimulating}
                    className={`w-full py-2.5 font-sans font-bold text-sm text-white rounded-organic-2 shadow-[3px_3px_0_0_#1e293b] hover:shadow-[1px_1px_0_0_#1e293b] active:translate-x-0.5 active:translate-y-0.5 border-2 border-zinc-800 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      isSimulating 
                        ? 'bg-zinc-400 border-zinc-500 cursor-not-allowed shadow-none active:translate-y-0' 
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {isSimulating ? (
                      <span className="flex items-center gap-1">
                        <RefreshCcw size={14} className="animate-spin" />
                        Executing...
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <Play size={14} fill="currentColor" />
                        Simulate Shortcut Pipeline
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Mockup Screen Sandbox Display [8 cols] */}
              <div className="lg:col-span-8 space-y-4">
                {/* Simulated Platform Frame (Asymmetrical rounded corners! No perfect squares!) */}
                <div 
                  className={`border-4 border-zinc-800 ${mockTheme.bg} rounded-[32px_14px_45px_18px] overflow-hidden shadow-[6px_6px_0_0_#1e293b] transition-all duration-500`}
                >
                  {/* Mock Device Header Layout */}
                  <div className={`px-4 py-2.5 ${mockTheme.headerBg} border-b-2 border-zinc-800 flex justify-between items-center`}>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 opacity-80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 opacity-80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 opacity-80" />
                      </div>
                      <span className="font-mono text-[10px] font-bold tracking-tight opacity-90 truncate max-w-xs sm:max-w-md">
                        {mockTheme.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[9px] opacity-75">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>SIMULATED DEV RIG</span>
                    </div>
                  </div>

                  {/* Mock System Core Output Display */}
                  <div className="p-4 min-h-[220px] max-h-[300px] overflow-y-auto font-mono text-xs space-y-2">
                    {/* Visual simulated device UI states */}
                    <div className="pb-3 border-b border-zinc-800/20 flex flex-wrap justify-between items-center gap-2">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full border border-zinc-800 flex-shrink-0"
                          style={{ backgroundColor: activeShortcut?.colorHex || '#d97706' }} 
                        />
                        <span className="text-[11px] text-zinc-500 font-bold">
                          Selected Pipeline: <code className="bg-zinc-800/10 text-zinc-950 px-1 rounded">{activeShortcut?.name}</code>
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <span className="text-[10px] bg-zinc-800/10 text-zinc-700 px-2 py-0.5 rounded-organic-pill border border-zinc-400 font-bold">
                          Delay slider: {activeShortcut?.delay}ms
                        </span>
                        <span className="text-[10px] bg-zinc-800/10 text-zinc-700 px-2 py-0.5 rounded-organic-pill border border-zinc-400 font-bold">
                          Loop repeats: {activeShortcut?.repeat}x
                        </span>
                      </div>
                    </div>

                    {/* Sim State Notification Banner */}
                    {simStep !== 'idle' && (
                      <div className={`p-2.5 rounded-organic-pill border-2 flex items-center justify-between text-[11px] leading-snug animate-fadeIn ${
                        simStep === 'preparing' ? 'bg-amber-50 border-amber-500 text-amber-900' :
                        simStep === 'delaying' ? 'bg-blue-50 border-blue-500 text-blue-900' :
                        simStep === 'repeating' ? 'bg-indigo-50 border-indigo-400 text-indigo-900' :
                        simStep === 'completed' ? 'bg-emerald-50 border-emerald-500 text-emerald-900' :
                        'bg-red-50 border-red-400 text-red-900'
                      }`}>
                        <div className="flex items-center gap-2">
                          {simStep === 'completed' && <CheckCircle size={14} className="text-emerald-700" />}
                          {simStep === 'failed' && <AlertTriangle size={14} className="text-red-700" />}
                          {simStep === 'repeating' && <span className="h-2 w-2 rounded-full bg-indigo-600 animate-ping" />}
                          <span>
                            {simStep === 'preparing' && 'Analyzing pipeline components...'}
                            {simStep === 'delaying' && `Trigger pending countdown delay slider: ${activeShortcut?.delay}ms`}
                            {simStep === 'repeating' && `Executing automation repeat step ${currentRepeatIndex} of ${activeShortcut?.repeat}...`}
                            {simStep === 'completed' && 'Execution sequence succeeded.'}
                            {simStep === 'failed' && 'Error compiling action block.'}
                          </span>
                        </div>
                        <div className="text-[10px] font-bold uppercase">
                          State: {simStep.toUpperCase()}
                        </div>
                      </div>
                    )}

                    {/* Simulated Console Text Logs */}
                    <div className="space-y-1 font-mono text-[11px]">
                      {terminalLines.length === 0 ? (
                        <div className="text-zinc-400 italic text-center py-8 font-sans">
                          &lt; Waiting for simulation trigger event. Tap button to deploy live execution pipeline logs. &gt;
                        </div>
                      ) : (
                        terminalLines.map((line, idx) => {
                          const isSuccess = line.includes('succeeded') || line.includes('resolved') || line.includes('RESOLVED');
                          const isError = line.includes('breached') || line.includes('aborted');
                          return (
                            <div 
                              key={idx} 
                              className={`leading-relaxed ${
                                isSuccess ? 'text-emerald-600 font-bold' : 
                                isError ? 'text-red-600 font-bold' : 
                                'text-zinc-700'
                              }`}
                            >
                              {line}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Simulator Sandbox Progress Bar (Asymmetric bar line shape) */}
                  {isSimulating && (
                    <div className="h-2 bg-zinc-200 w-full relative">
                      <div 
                        className="bg-emerald-600 h-full absolute left-0 bottom-0 top-0 transition-all duration-300 rounded-tr-[12px] rounded-br-[4px]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
