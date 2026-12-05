// ========================================================
// Device Handoff, QR Code Pairing & Magic Resume Link Modal
// ========================================================
import React, { useEffect, useMemo, useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { buildMagicResumeUrl } from '../engine/portableState';
import { QrCode, X, Copy, Check, Laptop, Tablet, Smartphone, Sparkles, Link2 } from 'lucide-react';
import QRCode from 'qrcode';

interface DeviceHandoffModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeviceHandoffModal: React.FC<DeviceHandoffModalProps> = ({ isOpen, onClose }) => {
  const { connectedDevices, state } = useOperationalState();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedMagic, setCopiedMagic] = useState(false);

  const magicResumeUrl = useMemo(() => buildMagicResumeUrl(state), [state]);
  const payloadKB = (new Blob([magicResumeUrl]).size / 1024).toFixed(1);

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(magicResumeUrl, {
        width: 240,
        margin: 2,
        errorCorrectionLevel: 'L',
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error(err));
    }
  }, [isOpen, magicResumeUrl]);

  if (!isOpen) return null;

  const copyMagicUrl = () => {
    navigator.clipboard.writeText(magicResumeUrl);
    setCopiedMagic(true);
    setTimeout(() => setCopiedMagic(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Magic Resume Link & Cross-Device Pairing
              </h2>
              <p className="text-xs text-slate-400">
                Portable URL snapshot + live WebSocket handoff (works even in a clean Incognito window).
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          {/* QR Code */}
          <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-950 border border-slate-800">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Portable Operational State QR Code" className="w-44 h-44 rounded-lg shadow-md" />
            ) : (
              <div className="w-44 h-44 bg-slate-800 rounded-lg animate-pulse" />
            )}
            <span className="text-[11px] text-slate-400 font-mono mt-3 text-center">
              Encodes full Stage {state.workflow.currentStep} state ({payloadKB} KB)
            </span>
          </div>

          {/* Portable Magic Resume Link */}
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1 flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5 text-indigo-400" />
                Magic Resume URL (Portable Snapshot)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={magicResumeUrl}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-200 truncate"
                />
                <button
                  onClick={copyMagicUrl}
                  className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors flex-shrink-0"
                  title="Copy Magic Resume Link"
                >
                  {copiedMagic ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Paste into any Incognito tab or another browser to reconstruct this exact state instantly.
              </p>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Active Session ID
              </label>
              <div className="text-sm font-mono font-bold text-emerald-300 p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-center">
                {state.meta.sessionId}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-200 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
              <span>
                Zero-loss handoff: embeds Stage {state.workflow.currentStep}, {state.unsavedWork.widgets.length} widgets, live formulas, and scroll position.
              </span>
            </div>
          </div>
        </div>

        {/* Connected Devices List */}
        <div className="pt-4 border-t border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Active Devices in Mesh ({connectedDevices.length})
          </div>
          <div className="space-y-2 max-h-36 overflow-y-auto">
            {connectedDevices.map(dev => (
              <div
                key={dev.deviceId}
                className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  {dev.deviceType === 'desktop' && <Laptop className="w-4 h-4 text-sky-400" />}
                  {dev.deviceType === 'tablet' && <Tablet className="w-4 h-4 text-indigo-400" />}
                  {dev.deviceType === 'mobile' && <Smartphone className="w-4 h-4 text-emerald-400" />}
                  <div>
                    <span className="font-semibold text-white">{dev.deviceName}</span>
                    {dev.isCurrentDevice && (
                      <span className="ml-2 text-[10px] text-indigo-400 font-mono">(This Machine)</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-400 font-mono text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
