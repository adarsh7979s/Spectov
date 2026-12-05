// ========================================================
// Device Handoff, QR Code Pairing & Magic Link Modal (Neural Noir)
// ========================================================
import React, { useEffect, useMemo, useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { buildMagicResumeUrl, buildQrPairingUrl } from '../engine/portableState';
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
  const qrPairing = useMemo(() => buildQrPairingUrl(state), [state]);
  const payloadKB = (new Blob([magicResumeUrl]).size / 1024).toFixed(1);

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(qrPairing.url, {
        width: 240,
        margin: 2,
        errorCorrectionLevel: 'L',
        color: {
          dark: '#0A0A0A',
          light: '#F3EFEA'
        }
      })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error(err));
    }
  }, [isOpen, qrPairing.url]);

  if (!isOpen) return null;

  const copyMagicUrl = () => {
    navigator.clipboard.writeText(magicResumeUrl);
    setCopiedMagic(true);
    setTimeout(() => setCopiedMagic(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-spring-up">
      <div className="relative w-full max-w-xl overflow-hidden rounded-xl bg-[#111111] border border-[#C8A97E]/30 p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#C8A97E]/15">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/25 text-[#D4B483]">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#F3EFEA]">
                Magic Resume Link & Pairing
              </h2>
              <p className="text-xs text-[#8A857E]">
                Portable URL snapshot + live WebSocket handoff across devices.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8A857E] hover:text-[#F3EFEA] hover:bg-[#171614]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#0A0A0A] border border-[#C8A97E]/20">
            {qrDataUrl ? (
              <div className="p-1.5 rounded-lg bg-[#F3EFEA]">
                <img src={qrDataUrl} alt="Portable Operational State QR Code" className="w-44 h-44 rounded" />
              </div>
            ) : (
              <div className="w-44 h-44 bg-[#171614] rounded-lg" />
            )}
            <span className="text-[10px] text-[#8A857E] font-mono mt-3 text-center">
              {qrPairing.isCompact
                ? `STAGE 0${state.workflow.currentStep} COMPACT QR · ${payloadKB} KB FULL LINK`
                : `STAGE 0${state.workflow.currentStep} SNAPSHOT · ${payloadKB} KB`}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#8A857E] mb-1.5 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#D4B483]" />
                Portable Magic URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={magicResumeUrl}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/25 text-xs font-mono text-[#F3EFEA] truncate"
                />
                <button
                  onClick={copyMagicUrl}
                  className="btn-champagne p-2 rounded-lg flex-shrink-0"
                  title="Copy Magic Resume Link"
                >
                  {copiedMagic ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-[#8A857E] mt-1.5">
                Works in a clean Incognito tab with zero shared storage.
              </p>
            </div>

            <div>
              <label className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#8A857E] block mb-1.5">
                Session ID
              </label>
              <div className="text-xs font-mono font-semibold text-[#D4B483] p-2.5 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 text-center">
                {state.meta.sessionId}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/15 text-[11px] font-mono text-[#B8B2AA]">
              Captures Stage 0{state.workflow.currentStep}, {state.unsavedWork.widgets.length} widgets, live formulas & scroll offset.
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#C8A97E]/15">
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#8A857E] mb-2">
            Active Devices ({connectedDevices.length})
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {connectedDevices.map(dev => (
              <div
                key={dev.deviceId}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/15 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  {dev.deviceType === 'desktop' && <Laptop className="w-3.5 h-3.5 text-[#8A857E]" />}
                  {dev.deviceType === 'tablet' && <Tablet className="w-3.5 h-3.5 text-[#D4B483]" />}
                  {dev.deviceType === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-[#4ADE80]" />}
                  <div>
                    <span className="font-medium text-[#F3EFEA]">{dev.deviceName}</span>
                    {dev.isCurrentDevice && (
                      <span className="ml-2 text-[10px] text-[#D4B483] font-mono">(local)</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[#4ADE80] font-mono text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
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
