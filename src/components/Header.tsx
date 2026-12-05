// ========================================================
// Single-Row Minimalist Top Bar (Concept 1 — Light Stone)
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { buildMagicResumeUrl } from '../engine/portableState';
import { GlideTabs, SlidingCounter } from './MotionPrimitives';
import {
  Laptop,
  Tablet,
  Smartphone,
  Wifi,
  WifiOff,
  Gauge,
  Check,
  ChevronDown,
  Command
} from 'lucide-react';
import type { DeviceType, NetworkState } from '../types/index.ts';

interface HeaderProps {
  onOpenCommand: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCommand }) => {
  const {
    state,
    currentDevice,
    setDeviceDetails,
    networkState,
    setNetworkState,
    conflicts,
    saveStatus,
    isDualSimulator,
    setIsDualSimulator
  } = useOperationalState();

  const [showEnvPopover, setShowEnvPopover] = useState(false);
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
    { name: 'Lenovo ThinkPad X1 (Edge)', type: 'desktop' }
  ];

  const networkTabOptions: Array<{
    id: NetworkState;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'online', label: 'Online', icon: <Wifi className="w-3 h-3 text-[#15803D]" /> },
    { id: 'offline', label: 'Offline', icon: <WifiOff className="w-3 h-3 text-[#B91C1C]" /> },
    { id: 'slow3g', label: '3G', icon: <Gauge className="w-3 h-3 text-[#B45309]" /> }
  ];

  const activeNetTab: NetworkState = networkState === 'flaky' ? 'slow3g' : networkState;

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#F7F7F5]/90 backdrop-blur-md border-b border-[#141414]/[0.11] px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Title + Clean Sync Pill */}
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="font-display font-bold text-sm sm:text-base tracking-[-0.02em] text-[#141414] truncate max-w-[210px] sm:max-w-[340px]">
          {state.unsavedWork.dashboardTitle || 'Executive ARR Q4'}
        </h1>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECECE8] border border-[#141414]/[0.1] text-[11px] font-medium flex-shrink-0">
          {saveStatus === 'saved' && (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
              <span className="text-[#141414]">
                Synced <SlidingCounter value={state.meta.version} prefix="v" />
              </span>
            </>
          )}
          {saveStatus === 'offline_queued' && (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
              <span className="text-[#B91C1C]">
                Queue <SlidingCounter value={state.unsavedWork.uncommittedEditsCount} />
              </span>
            </>
          )}
          {saveStatus === 'conflict' && (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
              <span className="text-[#B45309]">Conflict ({conflicts.length})</span>
            </>
          )}
        </div>
      </div>

      {/* Right: Device & Network Pill + Command/Chaos + Share + Dual View */}
      <div className="flex items-center gap-2">
        {/* Device & Network Unified Popover */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowEnvPopover(!showEnvPopover)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECECE8] hover:bg-[#E3E3DE] border border-[#141414]/[0.1] text-xs font-medium text-[#141414] transition-colors"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                networkState === 'offline'
                  ? 'bg-[#DC2626]'
                  : networkState === 'slow3g'
                  ? 'bg-[#D97706]'
                  : 'bg-[#16A34A]'
              }`}
            />
            <span>
              {networkState === 'offline' ? 'Offline' : networkState === 'slow3g' ? 'Slow 3G' : 'Synced'} ·{' '}
              {currentDevice.deviceName.split(' (')[0]}
            </span>
            <ChevronDown className="w-3 h-3 text-[#73736D]" />
          </button>

          {showEnvPopover && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-xl bg-[#F7F7F5] border border-[#141414]/[0.14] p-3 shadow-xl z-50 animate-spring-up space-y-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#73736D] mb-1.5">
                  Network State
                </div>
                <GlideTabs
                  size="xs"
                  options={networkTabOptions}
                  value={activeNetTab}
                  onChange={setNetworkState}
                  className="w-full justify-between"
                />
              </div>

              <div className="pt-2 border-t border-[#141414]/[0.09]">
                <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#73736D] mb-1.5">
                  Device Identity
                </div>
                <div className="space-y-1">
                  {devicePresets.map((dev, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setDeviceDetails(dev.name, dev.type);
                        setShowEnvPopover(false);
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left transition-colors ${
                        currentDevice.deviceName === dev.name
                          ? 'bg-white border border-[#141414]/[0.12] font-semibold text-[#141414]'
                          : 'hover:bg-[#ECECE8] text-[#444440]'
                      }`}
                    >
                      {dev.type === 'desktop' && <Laptop className="w-3.5 h-3.5 text-[#73736D]" />}
                      {dev.type === 'tablet' && <Tablet className="w-3.5 h-3.5 text-[#1351AA]" />}
                      {dev.type === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-[#15803D]" />}
                      <span className="truncate">{dev.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ⌘K / Chaos Menu Trigger */}
        <button
          onClick={onOpenCommand}
          title="Command Palette & Chaos Fault Injection (⌘K)"
          className="btn-paper px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
        >
          <Command className="w-3.5 h-3.5 text-[#73736D]" />
          <span className="hidden sm:inline font-mono text-[11px]">K</span>
        </button>

        {/* Share (Copies Magic Resume Link) */}
        <button
          onClick={handleCopyMagicLink}
          title="Copy Portable Magic Resume Link (Works in Incognito)"
          className="btn-paper px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5"
        >
          {copiedLink && <Check className="w-3.5 h-3.5 text-[#15803D]" />}
          <span>{copiedLink ? 'Copied' : 'Share'}</span>
        </button>

        {/* Primary CTA: Dual View */}
        <button
          onClick={() => setIsDualSimulator(!isDualSimulator)}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            isDualSimulator ? 'btn-paper border-[#1351AA] text-[#1351AA]' : 'btn-cobalt'
          }`}
        >
          {isDualSimulator ? 'Exit Dual View' : 'Dual View'}
        </button>
      </div>
    </header>
  );
};
