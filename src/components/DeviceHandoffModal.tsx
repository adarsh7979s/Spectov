// ========================================================
// Device Handoff & QR Code Pairing Modal
// ========================================================
import React, { useEffect, useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { QrCode, X, Copy, Check, Laptop, Tablet, Smartphone, Sparkles, ExternalLink } from 'lucide-react';
import QRCode from 'qrcode';

interface DeviceHandoffModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeviceHandoffModal: React.FC<DeviceHandoffModalProps> = ({ isOpen, onClose }) => {
  const { currentDevice, connectedDevices, state } = useOperationalState();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const pairingCode = '839-421';
  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'http://localhost:5173';

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(currentUrl, {
        width: 240,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      }).then(url => setQrDataUrl(url)).catch(err => console.error(err));
    }
  }, [isOpen, currentUrl]);

  if (!isOpen) return null;

  const copyUrl = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
                Cross-Device Handoff & Pairing
              </h2>
              <p className="text-xs text-slate-400">
                Instantly transfer your active operational state to another device.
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
              <img src={qrDataUrl} alt="Pairing QR Code" className="w-44 h-44 rounded-lg shadow-md" />
            ) : (
              <div className="w-44 h-44 bg-slate-800 rounded-lg animate-pulse" />
            )}
            <span className="text-[11px] text-slate-400 font-mono mt-3">
              Scan with Tablet or Phone camera
            </span>
          </div>

          {/* Device Transfer Code */}
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Direct Session URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={currentUrl}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300"
                />
                <button
                  onClick={copyUrl}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Copy URL"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Device Pairing PIN
              </label>
              <div className="text-2xl font-mono font-black text-indigo-300 tracking-wider p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-center">
                {pairingCode}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-200 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
              <span>
                Operational state transmits over WebSockets and local BroadcastChannel mesh without lost context.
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

