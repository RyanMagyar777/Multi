import React, { useState } from 'react';
import { SimulationLog } from '../types';
import { Database, Trash2, ListFilter, HelpCircle, ChevronDown, ChevronUp, Sliders } from 'lucide-react';
import { playTickSound } from '../utils/audio';

interface PanelLogsProps {
  isOpen: boolean;
  onToggle: () => void;
  logs: SimulationLog[];
  onClearLogs: () => void;
}

export default function PanelLogs({
  isOpen,
  onToggle,
  logs,
  onClearLogs,
}: PanelLogsProps) {
  // Always use sliders! Slider configuration for logs panel
  const [minDurationFilter, setMinDurationFilter] = useState(0); // slider: minimum duration in ms
  const [logLimit, setLogLimit] = useState(15); // slider: log display limit (1 - 50 entries)

  // Filter logs via slider state
  const filteredLogs = logs
    .filter((log) => log.durationMs >= minDurationFilter)
    .slice(0, logLimit);

  return (
    <div className="border-2 border-zinc-800 bg-[#f9f9fb] rounded-organic-2 p-5 mb-6 transition-all duration-300 shadow-[4px_4px_0_0_#1e293b]">
      {/* Panel accordion header */}
      <div 
        id="panel-logs-header"
        onClick={onToggle}
        className="flex justify-between items-center cursor-pointer select-none pb-2 border-b-2 border-dashed border-zinc-200"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 text-indigo-800 rounded-organic-1 border-2 border-zinc-800">
            <Database size={20} />
          </div>
          <div>
            <h3 className="font-sans font-bold text-lg text-zinc-900 tracking-tight">
              Execution Pipelines History Database
            </h3>
            <p className="text-xs text-zinc-500 font-sans">
              Historic metadata and success rates mapped through duration threshold sliders.
            </p>
          </div>
        </div>
        <button 
          id="btn-logs-panel-toggle"
          className="p-1 rounded-organic-pill bg-zinc-100 border border-zinc-800 text-zinc-700 hover:bg-zinc-200 transition-colors"
        >
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-5 space-y-4 animate-fadeIn">
          {/* Logs Sliders filter */}
          <div className="bg-zinc-100 p-4 border-2 border-zinc-300 rounded-organic-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Slider 1: Min Duration Filter */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-zinc-700">
                <span className="font-bold">⏱️ Min Execution Duration Filter</span>
                <span className="font-bold bg-white px-2 border border-zinc-800 rounded-organic-pill text-[10px]">
                  &gt;= {minDurationFilter}ms
                </span>
              </div>
              <input
                id="logs-slider-duration-filter"
                type="range"
                min="0"
                max="5000"
                step="100"
                value={minDurationFilter}
                onChange={(e) => {
                  setMinDurationFilter(Number(e.target.value));
                  playTickSound(30);
                }}
                className="w-full accent-indigo-700 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-zinc-400">
                <span>0ms (all)</span>
                <span>5000ms (high delay only)</span>
              </div>
            </div>

            {/* Slider 2: Logs list display limit */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-zinc-700">
                <span className="font-bold">👁️ Logs Stack Render Limit</span>
                <span className="font-bold bg-white px-2 border border-zinc-800 rounded-organic-pill text-[10px]">
                  Show max {logLimit} items
                </span>
              </div>
              <input
                id="logs-slider-limit-filter"
                type="range"
                min="3"
                max="30"
                step="1"
                value={logLimit}
                onChange={(e) => {
                  setLogLimit(Number(e.target.value));
                  playTickSound(30);
                }}
                className="w-full accent-indigo-700 h-1.5 bg-zinc-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-zinc-400">
                <span>Show 3 items</span>
                <span>Show 30 items</span>
              </div>
            </div>

          </div>

          <div className="flex justify-between items-center">
            <span className="font-mono text-xs text-zinc-500">
              Showing {filteredLogs.length} of {logs.length} logged pipeline events
            </span>
            {logs.length > 0 && (
              <button
                id="btn-logs-clear"
                onClick={() => {
                  onClearLogs();
                  playTickSound(45);
                }}
                className="px-3 py-1 font-sans font-bold text-xs text-red-700 bg-red-50 hover:bg-red-100 border-2 border-red-800 rounded-organic-pill transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={12} />
                Purge All Log Records
              </button>
            )}
          </div>

          {filteredLogs.length === 0 ? (
            <div className="text-center py-8 bg-white border border-zinc-200 rounded-organic-1 text-zinc-400 italic text-sm font-sans">
              No log history records found matching current duration constraints.
            </div>
          ) : (
            <div className="overflow-x-auto border-2 border-zinc-800 rounded-organic-2">
              <table className="w-full border-collapse bg-white text-left text-xs font-sans">
                <thead className="bg-zinc-100 uppercase text-[10px] font-mono text-zinc-600 border-b-2 border-zinc-800">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Shortcut Name</th>
                    <th className="p-3">Platform</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Telemetry Remarks / Slider Settings</th>
                    <th className="p-3 text-right">Timer (Delay)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-zinc-700">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="p-3 font-mono whitespace-nowrap text-zinc-500">{log.timestamp}</td>
                      <td className="p-3 font-bold text-zinc-900">{log.shortcutName}</td>
                      <td className="p-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 text-[9px] font-mono uppercase bg-zinc-100 text-zinc-700 border border-zinc-400 rounded-organic-pill font-bold">
                          {log.platform.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 text-[9px] font-mono uppercase rounded-organic-pill font-bold border ${
                          log.status === 'success' 
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-500' 
                            : 'bg-red-50 text-red-800 border-red-400'
                        }`}>
                          {log.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 font-sans max-w-sm truncate text-zinc-600">
                        {log.message}
                      </td>
                      <td className="p-3 text-right font-mono text-zinc-500 font-bold whitespace-nowrap">
                        {log.durationMs}ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
