// ========================================================
// Device Handoff, QR Code Pairing & Magic Link Modal
// ========================================================
import React, { useEffect, useMemo, useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { buildMagicResumeUrl } from '../engine/portableState';
import { QrCode, X, Copy, Check, Laptop, Tablet, Smartphone, Link2 } from 'lucide-react';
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
          dark: '#141414',
          light: '#FFFFFF'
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/40 backdrop-blur-sm animate-spring-up">
      <div className="relative w-full max-w-xl overflow-hidden rounded-xl bg-[#F7F7F5] border border-[#141414]/[0.16] p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#141414]/[0.1]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white border border-[#141414]/[0.12] text-[#1351AA]">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#141414]">
                Magic Resume Link & Pairing
              </h2>
              <p className="text-xs text-[#6B6B66]">
                Portable URL snapshot + live WebSocket handoff across devices.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#73736D] hover:text-[#141414] hover:bg-[#ECECE8]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-white border border-[#141414]/[0.1]">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Portable Operational State QR Code" className="w-44 h-44 rounded-lg" />
            ) : (
              <div className="w-44 h-44 bg-[#ECECE8] rounded-lg" />
            )}
            <span className="text-[10px] text-[#73736D] font-mono mt-3 text-center">
              STAGE 0{state.workflow.currentStep} SNAPSHOT · {payloadKB} KB
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#73736D] mb-1.5 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#1351AA]" />
                Portable Magic URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={magicResumeUrl}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] text-xs font-mono text-[#141414] truncate"
                />
                <button
                  onClick={copyMagicUrl}
                  className="btn-cobalt p-2 rounded-lg flex-shrink-0"
                  title="Copy Magic Resume Link"
                >
                  {copiedMagic ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-[#6B6B66] mt-1.5">
                Works in a clean Incognito tab with zero shared storage.
              </p>
            </div>

            <div>
              <label className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#73736D] block mb-1.5">
                Session ID
              </label>
              <div className="text-xs font-mono font-semibold text-[#15803D] p-2.5 rounded-lg bg-white border border-[#141414]/[0.1] text-center">
                {state.meta.sessionId}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-white border border-[#141414]/[0.1] text-[11px] font-mono text-[#444440]">
              Captures Stage 0{state.workflow.currentStep}, {state.unsavedWork.widgets.length} widgets, live formulas & scroll offset.
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#141414]/[0.1]">
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#73736D] mb-2">
            Active Devices ({connectedDevices.length})
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {connectedDevices.map(dev => (
              <div
                key={dev.deviceId}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.1] text-xs"
              >
                <div className="flex items-center gap-2.5">
                  {dev.deviceType === 'desktop' && <Laptop className="w-3.5 h-3.5 text-[#73736D]" />}
                  {dev.deviceType === 'tablet' && <Tablet className="w-3.5 h-3.5 text-[#1351AA]" />}
                  {dev.deviceType === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-[#15803D]" />}
                  <div>
                    <span className="font-medium text-[#141414]">{dev.deviceName}</span>
                    {dev.isCurrentDevice && (
                      <span className="ml-2 text-[10px] text-[#1351AA] font-mono">(local)</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[#15803D] font-mono text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                  ONLINE
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
