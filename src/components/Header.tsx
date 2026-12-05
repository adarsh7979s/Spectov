// ========================================================
// Top Navigation Header — Obsidian Hairline Command Bar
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
  RefreshCw,
  QrCode,
  History,
  Terminal,
  Columns,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Flame,
  Link2,
  Check,
  Gauge
} from 'lucide-react';
import type { DeviceType, NetworkState } from '../types/index.ts';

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

  const networkTabOptions: Array<{
    id: NetworkState;
    label: string;
    icon: React.ReactNode;
    activeTextClass?: string;
  }> = [
    {
      id: 'online',
      label: 'Online',
      icon: <Wifi className="w-3 h-3 text-[#22C55E]" />,
      activeTextClass: 'text-[#22C55E]'
    },
    {
      id: 'offline',
      label: 'Offline',
      icon: <WifiOff className="w-3 h-3 text-[#F43F5E]" />,
      activeTextClass: 'text-[#F43F5E]'
    },
    {
      id: 'slow3g',
      label: '3G',
      icon: <Gauge className="w-3 h-3 text-[#E8913C]" />,
      activeTextClass: 'text-[#E8913C]'
    }
  ];

  const activeNetTab: NetworkState = networkState === 'flaky' ? 'slow3g' : networkState;

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-white/[0.09] bg-[#07080A]/80 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] px-4 flex items-center justify-between gap-3">
      {/* Brand Mark */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#15181E] border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#E8913C]" />
        </div>
        <div className="flex items-center gap-2.5">
          <h1 className="font-display font-bold text-sm sm:text-[15px] tracking-[-0.03em] text-[#FAFAFA]">
            StateSync
          </h1>
          <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-white/[0.04] text-[10px] font-mono font-medium text-[#8E929B] border border-white/[0.08] tracking-[0.08em]">
            SNH-WD-01
          </span>
        </div>
      </div>

      {/* Center: Device Identity, Network GlideTabs & Telemetry */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <button
            onClick={() => setShowDevicePicker(!showDevicePicker)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0E1014] border border-white/[0.09] hover:border-white/[0.2] text-xs font-medium text-[#E4E4E7] transition-colors"
          >
            {currentDevice.deviceType === 'desktop' && <Laptop className="w-3.5 h-3.5 text-[#8E929B]" />}
            {currentDevice.deviceType === 'tablet' && <Tablet className="w-3.5 h-3.5 text-[#E8913C]" />}
            {currentDevice.deviceType === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-[#22C55E]" />}
            <span className="max-w-[120px] sm:max-w-[165px] truncate">{currentDevice.deviceName}</span>
            <ChevronDown className="w-3 h-3 text-[#8E929B]" />
          </button>

          {showDevicePicker && (
            <div className="absolute top-full left-0 mt-1.5 w-60 rounded-xl bg-[#0E1014] border border-white/[0.12] p-1.5 shadow-2xl z-50 animate-spring-up">
              <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#8E929B] px-2.5 py-1.5">
                Device Identity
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
                      ? 'bg-white/[0.07] text-[#FAFAFA] border border-white/[0.12]'
                      : 'hover:bg-white/[0.04] text-[#A1A1AA]'
                  }`}
                >
                  {dev.type === 'desktop' && <Laptop className="w-3.5 h-3.5 text-[#8E929B]" />}
                  {dev.type === 'tablet' && <Tablet className="w-3.5 h-3.5 text-[#E8913C]" />}
                  {dev.type === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-[#22C55E]" />}
                  <span className="truncate">{dev.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <GlideTabs
          size="xs"
          options={networkTabOptions}
          value={activeNetTab}
          onChange={setNetworkState}
          className="hidden md:inline-flex"
        />

        {/* Sync Status Readout */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0E1014] border border-white/[0.08] font-mono text-[11px]">
          {saveStatus === 'saved' && (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              <span className="text-[#A1A1AA]">
                SYNC <SlidingCounter value={state.meta.version} prefix="v" className="text-[#FAFAFA]" />
              </span>
            </>
          )}
          {saveStatus === 'offline_queued' && (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F43F5E]" />
              <span className="text-[#FDA4AF]">
                QUEUE <SlidingCounter value={state.unsavedWork.uncommittedEditsCount} />
              </span>
            </>
          )}
          {saveStatus === 'conflict' && (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
              <span className="text-[#F5B87A]">
                CONFLICT ({conflicts.length})
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setIsDualSimulator(!isDualSimulator)}
          title="Toggle Dual Device Side-by-Side Live Simulator"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            isDualSimulator
              ? 'btn-keycap'
              : 'bg-[#0E1014] text-[#E4E4E7] border border-white/[0.1] hover:border-white/[0.22]'
          }`}
        >
          <Columns className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Dual-Device</span>
        </button>

        <button
          onClick={handleCopyMagicLink}
          title="Copy Portable Magic Resume Link (Open in Incognito or another device)"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0E1014] border border-white/[0.09] hover:border-[#E8913C]/60 text-xs font-medium text-[#E4E4E7] transition-colors"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Link2 className="w-3.5 h-3.5 text-[#E8913C]" />}
          <span className="hidden xl:inline">{copiedLink ? 'Copied' : 'Magic Link'}</span>
        </button>

        <button
          onClick={onOpenQR}
          title="Device Pairing & QR Code"
          className="p-1.5 rounded-lg bg-[#0E1014] border border-white/[0.09] hover:border-white/[0.22] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
        >
          <QrCode className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenHistory}
          title="Time-Travel Event History"
          className="p-1.5 rounded-lg bg-[#0E1014] border border-white/[0.09] hover:border-white/[0.22] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
        >
          <History className="w-4 h-4" />
        </button>

        {/* Chaos Monkey Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowChaosMenu(!showChaosMenu)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#15181E] border border-[#FF5A3A]/35 hover:border-[#FF5A3A]/70 text-[#F4F4F5] text-xs font-medium transition-colors"
          >
            <Flame className="w-3.5 h-3.5 text-[#FF5A3A]" />
            <span className="hidden sm:inline">Chaos</span>
            <ChevronDown className="w-3 h-3 text-[#8E929B]" />
          </button>

          {showChaosMenu && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-xl bg-[#0E1014] border border-white/[0.14] p-2 shadow-2xl z-50 animate-spring-up">
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#FF5A3A] px-2 py-1.5 flex items-center justify-between border-b border-white/[0.07] mb-1">
                <span>Fault Injection</span>
                <Flame className="w-3 h-3" />
              </div>

              <div className="space-y-0.5">
                <button
                  onClick={() => {
                    setShowChaosMenu(false);
                    simulateCrash();
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-white/[0.05] text-xs text-[#E4E4E7] flex items-start gap-2.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#FF5A3A] mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold">Simulate Browser Crash</div>
                    <div className="text-[10px] text-[#8E929B]">Abrupt reload from WAL snapshot</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowChaosMenu(false);
                    simulateConcurrentConflict();
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-white/[0.05] text-xs text-[#E4E4E7] flex items-start gap-2.5 transition-colors"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-[#E8913C] mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold">Inject Edit Conflict</div>
                    <div className="text-[10px] text-[#8E929B]">Triggers 3-way merge diff modal</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowChaosMenu(false);
                    simulateDeviceHandoffTrigger();
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-white/[0.05] text-xs text-[#E4E4E7] flex items-start gap-2.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#38BDF8] mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold">Simulate Device Handoff</div>
                    <div className="text-[10px] text-[#8E929B]">Synthesizes context from Tablet B</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowChaosMenu(false);
                    simulateStaleReturnDays(4);
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-white/[0.05] text-xs text-[#E4E4E7] flex items-start gap-2.5 transition-colors"
                >
                  <History className="w-3.5 h-3.5 text-[#A1A1AA] mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold">Return After 4 Days</div>
                    <div className="text-[10px] text-[#8E929B]">Multi-day operational recall</div>
                  </div>
                </button>

                <div className="border-t border-white/[0.07] my-1 pt-1">
                  <button
                    onClick={() => {
                      setShowChaosMenu(false);
                      resetAll();
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-[#F43F5E]/10 text-xs text-[#FDA4AF] flex items-center gap-2 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="font-medium">Reset Session State</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onOpenInspector}
          title="Operational State Telemetry"
          className="p-1.5 rounded-lg bg-[#0E1014] border border-white/[0.09] hover:border-white/[0.22] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
        >
          <Terminal className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
