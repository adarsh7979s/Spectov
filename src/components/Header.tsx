// ========================================================
// Top Navigation Header with Device & Sync Controls
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { buildMagicResumeUrl } from '../engine/portableState';
import {
  Laptop,
  Tablet,
  Smartphone,
  Wifi,
  WifiOff,
  RefreshCw,
  QrCode,
  History,
  Terminal,
  Columns,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Layers,
  Flame,
  Link2,
  Check
} from 'lucide-react';
import type { DeviceType } from '../types/index.ts';

interface HeaderProps {
  onOpenQR: () => void;
  onOpenHistory: () => void;
  onOpenInspector: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenQR,
  onOpenHistory,
  onOpenInspector
}) => {
  const {
    state,
    currentDevice,
    setDeviceDetails,
    networkState,
    setNetworkState,
    connectedDevices,
    conflicts,
    saveStatus,
    isDualSimulator,
    setIsDualSimulator,
    simulateCrash,
    simulateConcurrentConflict,
    simulateDeviceHandoffTrigger,
    simulateStaleReturnDays,
    resetAll
  } = useOperationalState();

  const [showChaosMenu, setShowChaosMenu] = useState(false);
  const [showDevicePicker, setShowDevicePicker] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyMagicLink = () => {
    const url = buildMagicResumeUrl(state);
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const devicePresets: Array<{ name: string; type: DeviceType }> = [
    { name: 'MacBook Pro 16" (Chrome)', type: 'desktop' },
    { name: 'iPad Pro 12.9" (Safari)', type: 'tablet' },
    { name: 'iPhone 15 Pro (Safari Mobile)', type: 'mobile' },
    { name: 'Lenovo ThinkPad X1 (Edge)', type: 'desktop' },
    { name: 'Pixel Tablet (Chrome)', type: 'tablet' }
  ];

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md px-4 flex items-center justify-between gap-4">
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 text-white shadow-lg shadow-indigo-500/25">
          <Layers className="w-5 h-5 animate-pulse-subtle" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-extrabold text-sm sm:text-base tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-200 bg-clip-text text-transparent">
              StateSync Web
            </h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              SNH-WD-01
            </span>
          </div>
          <p className="hidden md:block text-[11px] text-slate-400 font-medium">
            Websites That Resume Themselves Across Devices & Connectivity
          </p>
        </div>
      </div>

      {/* Center: Device Identity & Network Control Badges */}
      <div className="flex items-center gap-2">
        {/* Device Identity Selector */}
        <div className="relative">
          <button
            onClick={() => setShowDevicePicker(!showDevicePicker)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 hover:border-indigo-500/50 text-xs font-medium text-slate-200 transition-all shadow-sm"
          >
            {currentDevice.deviceType === 'desktop' && <Laptop className="w-3.5 h-3.5 text-sky-400" />}
            {currentDevice.deviceType === 'tablet' && <Tablet className="w-3.5 h-3.5 text-indigo-400" />}
            {currentDevice.deviceType === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-emerald-400" />}
            <span className="max-w-[130px] sm:max-w-[170px] truncate">{currentDevice.deviceName}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showDevicePicker && (
            <div className="absolute top-full left-0 mt-1.5 w-60 rounded-xl bg-slate-900 border border-slate-800 p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2">
              <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1">
                Switch Device Identity
              </div>
              {devicePresets.map((dev, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setDeviceDetails(dev.name, dev.type);
                    setShowDevicePicker(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                    currentDevice.deviceName === dev.name
                      ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                      : 'hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  {dev.type === 'desktop' && <Laptop className="w-3.5 h-3.5 text-sky-400" />}
                  {dev.type === 'tablet' && <Tablet className="w-3.5 h-3.5 text-indigo-400" />}
                  {dev.type === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-emerald-400" />}
                  <span className="truncate">{dev.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Network State Pill & Quick Selector */}
        <div className="flex items-center rounded-xl bg-slate-900 border border-slate-800 p-0.5">
          <button
            onClick={() => setNetworkState('online')}
            title="Switch to Online"
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors ${
              networkState === 'online'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wifi className="w-3 h-3" />
            <span className="hidden sm:inline">Online</span>
          </button>

          <button
            onClick={() => setNetworkState('offline')}
            title="Simulate Offline Network Drop"
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors ${
              networkState === 'offline'
                ? 'bg-rose-500/25 text-rose-300 border border-rose-500/40 shadow-sm'
                : 'text-slate-400 hover:text-rose-400'
            }`}
          >
            <WifiOff className="w-3 h-3" />
            <span className="hidden sm:inline">Offline</span>
          </button>

          <button
            onClick={() => setNetworkState(networkState === 'slow3g' ? 'online' : 'slow3g')}
            title="Simulate Slow 3G (1200ms Latency)"
            className={`hidden lg:flex px-2 py-1 rounded-lg text-[11px] font-semibold items-center gap-1 transition-colors ${
              networkState === 'slow3g'
                ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span>Slow 3G</span>
          </button>
        </div>

        {/* Sync Status Badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-slate-900 border border-slate-800">
          {saveStatus === 'saved' && (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300 font-mono text-[11px]">Synced (v{state.meta.version})</span>
            </>
          )}
          {saveStatus === 'offline_queued' && (
            <>
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span className="text-rose-300 font-mono text-[11px]">Offline Queue ({state.unsavedWork.uncommittedEditsCount})</span>
            </>
          )}
          {saveStatus === 'conflict' && (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-amber-300 font-mono text-[11px]">Conflict ({conflicts.length})</span>
            </>
          )}
        </div>
      </div>

      {/* Right Controls: Simulator, QR, History, Chaos Dropdown */}
      <div className="flex items-center gap-2">
        {/* Dual Device Simulator Toggle */}
        <button
          onClick={() => setIsDualSimulator(!isDualSimulator)}
          title="Toggle Dual Device Side-by-Side Live Simulator"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            isDualSimulator
              ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
          }`}
        >
          <Columns className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Dual-Device Simulator</span>
        </button>

        {/* Copy Magic Resume Link */}
        <button
          onClick={handleCopyMagicLink}
          title="Copy Portable Magic Resume Link (Open in Incognito or another device)"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-xs font-semibold text-indigo-300 hover:text-white transition-colors"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5 text-indigo-400" />}
          <span className="hidden xl:inline">{copiedLink ? 'Copied!' : 'Magic Link'}</span>
        </button>

        {/* QR Code Handoff Button */}
        <button
          onClick={onOpenQR}
          title="Open Device Pairing & QR Code"
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-white transition-colors"
        >
          <QrCode className="w-4 h-4 text-indigo-400" />
        </button>

        {/* Time-Travel Event History */}
        <button
          onClick={onOpenHistory}
          title="Time-Travel Event Sourcing Timeline"
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-white transition-colors"
        >
          <History className="w-4 h-4 text-sky-400" />
        </button>

        {/* Chaos Monkey Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowChaosMenu(!showChaosMenu)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-950/70 to-amber-950/70 border border-rose-500/40 text-rose-200 hover:text-white text-xs font-bold transition-all shadow-sm"
          >
            <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span className="hidden sm:inline">Chaos Monkey</span>
            <ChevronDown className="w-3 h-3 text-rose-300" />
          </button>

          {showChaosMenu && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-slate-900 border border-rose-500/30 p-2.5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400 px-2 py-1 flex items-center justify-between">
                <span>Resilience Stress Testing</span>
                <Flame className="w-3 h-3 text-rose-400" />
              </div>

              <div className="space-y-1 mt-1">
                <button
                  onClick={() => {
                    setShowChaosMenu(false);
                    simulateCrash();
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800 text-xs text-slate-200 flex items-start gap-2.5 transition-colors"
                >
                  <RefreshCw className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-rose-200">Simulate Browser Crash</div>
                    <div className="text-[10px] text-slate-400">Abrupt reload: verifies crash-proof state hydration</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowChaosMenu(false);
                    simulateConcurrentConflict();
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800 text-xs text-slate-200 flex items-start gap-2.5 transition-colors"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-amber-200">Inject Concurrent Edit Conflict</div>
                    <div className="text-[10px] text-slate-400">Forces 3-way merge conflict resolution modal</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowChaosMenu(false);
                    simulateDeviceHandoffTrigger();
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800 text-xs text-slate-200 flex items-start gap-2.5 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-indigo-200">Simulate Cross-Device Handoff</div>
                    <div className="text-[10px] text-slate-400">Reconstructs exact context from Tablet B</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowChaosMenu(false);
                    simulateStaleReturnDays(4);
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800 text-xs text-slate-200 flex items-start gap-2.5 transition-colors"
                >
                  <History className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-purple-200">Simulate Return After 4 Days</div>
                    <div className="text-[10px] text-slate-400">Demonstrates deep multi-day operational recall</div>
                  </div>
                </button>

                <div className="border-t border-slate-800 my-1 pt-1">
                  <button
                    onClick={() => {
                      setShowChaosMenu(false);
                      resetAll();
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-rose-950/40 text-xs text-rose-300 flex items-center gap-2 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
                    <span className="font-semibold">Reset to Default State</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* State Telemetry Drawer Trigger */}
        <button
          onClick={onOpenInspector}
          title="Open Operational State Inspector"
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-white transition-colors"
        >
          <Terminal className="w-4 h-4 text-emerald-400" />
        </button>
      </div>
    </header>
  );
};

