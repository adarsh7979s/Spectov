// ========================================================
// Command Palette & Chaos Fault Injection Modal (Neural Noir)
// ========================================================
import React, { useEffect, useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { buildMagicResumeUrl } from '../engine/portableState';
import {
  Search,
  X,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  History,
  RotateCcw,
  Wifi,
  WifiOff,
  Gauge,
  Link2,
  Eye
} from 'lucide-react';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQR: () => void;
  onOpenHistory: () => void;
  onOpenInspector: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onOpenQR,
  onOpenHistory,
  onOpenInspector
}) => {
  const {
    state,
    networkState,
    setNetworkState,
    updatePath,
    simulateCrash,
    simulateConcurrentConflict,
    simulateDeviceHandoffTrigger,
    simulateStaleReturnDays,
    resetAll
  } = useOperationalState();

  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    {
      group: 'Fault Injection (Chaos Monkey)',
      items: [
        {
          id: 'crash',
          label: 'Simulate Browser Crash',
          hint: 'Reload page & hydrate from WAL',
          icon: <RefreshCw className="w-4 h-4 text-[#F43F5E]" />,
          run: () => simulateCrash()
        },
        {
          id: 'conflict',
          label: 'Inject Concurrent Edit Conflict',
          hint: 'Trigger 3-way merge diff modal',
          icon: <AlertTriangle className="w-4 h-4 text-[#D4B483]" />,
          run: () => simulateConcurrentConflict()
        },
        {
          id: 'handoff',
          label: 'Simulate Cross-Device Handoff',
          hint: 'Synthesize Tablet/MacBook handoff context',
          icon: <Sparkles className="w-4 h-4 text-[#D4B483]" />,
          run: () => simulateDeviceHandoffTrigger()
        },
        {
          id: 'stale4d',
          label: 'Simulate Return After 4 Days',
          hint: 'Multi-day stale session recovery',
          icon: <History className="w-4 h-4 text-[#C8A97E]" />,
          run: () => simulateStaleReturnDays(4)
        },
        {
          id: 'reset',
          label: 'Reset Session State',
          hint: 'Clear WAL & restore clean baseline',
          icon: <RotateCcw className="w-4 h-4 text-[#F43F5E]" />,
          run: () => resetAll()
        }
      ]
    },
    {
      group: 'Network Simulation',
      items: [
        {
          id: 'net-online',
          label: `Set Network: Online ${networkState === 'online' ? '(Active)' : ''}`,
          hint: 'Restore WebSocket & flush offline outbox',
          icon: <Wifi className="w-4 h-4 text-[#22C55E]" />,
          run: () => setNetworkState('online')
        },
        {
          id: 'net-offline',
          label: `Set Network: Offline ${networkState === 'offline' ? '(Active)' : ''}`,
          hint: 'Sever connection & queue edits in IndexedDB',
          icon: <WifiOff className="w-4 h-4 text-[#F43F5E]" />,
          run: () => setNetworkState('offline')
        },
        {
          id: 'net-3g',
          label: `Set Network: Slow 3G ${networkState === 'slow3g' ? '(Active)' : ''}`,
          hint: 'Simulate 1200ms sync latency',
          icon: <Gauge className="w-4 h-4 text-[#D4B483]" />,
          run: () => setNetworkState('slow3g')
        }
      ]
    },
    {
      group: 'Views & Tools',
      items: [
        {
          id: 'view-studio',
          label: 'View: Studio Designer',
          hint: 'Active 5-stage workflow workspace',
          icon: <Eye className="w-4 h-4 text-[#D4B483]" />,
          run: () => updatePath('navigation.activeView', 'dashboard_designer', 'Switched to Studio')
        },
        {
          id: 'view-data',
          label: 'View: Data Preview',
          hint: 'Inspect Stage 01 tables & SQL query',
          icon: <Eye className="w-4 h-4 text-[#8A857E]" />,
          run: () => updatePath('navigation.activeView', 'data_preview', 'Switched to Data Preview')
        },
        {
          id: 'view-audit',
          label: 'View: Causal Audit Log',
          hint: 'Full event-sourced checkpoint log',
          icon: <Eye className="w-4 h-4 text-[#8A857E]" />,
          run: () => updatePath('navigation.activeView', 'audit_log', 'Switched to Audit Log')
        },
        {
          id: 'copy-magic',
          label: 'Copy Magic Resume Link',
          hint: 'Portable URL token for Incognito handoff',
          icon: <Link2 className="w-4 h-4 text-[#D4B483]" />,
          run: () => navigator.clipboard.writeText(buildMagicResumeUrl(state))
        },
        {
          id: 'open-qr',
          label: 'Open QR Pairing Modal',
          hint: 'Scan on mobile or tablet',
          icon: <Sparkles className="w-4 h-4 text-[#8A857E]" />,
          run: () => onOpenQR()
        },
        {
          id: 'open-history',
          label: 'Open Time Machine Timeline',
          hint: 'Inspect & rollback checkpoints',
          icon: <History className="w-4 h-4 text-[#8A857E]" />,
          run: () => onOpenHistory()
        },
        {
          id: 'open-inspector',
          label: 'Open Raw State Telemetry',
          hint: 'Inspect JSON & Lamport clocks',
          icon: <Search className="w-4 h-4 text-[#8A857E]" />,
          run: () => onOpenInspector()
        }
      ]
    }
  ];

  const q = query.trim().toLowerCase();

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-[#0A0A0A]/75 backdrop-blur-sm animate-spring-up"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-[#111111] border border-[#C8A97E]/35 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-4 py-3 bg-[#0A0A0A] border-b border-[#C8A97E]/20">
          <Search className="w-4 h-4 text-[#D4B483]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Run Chaos test, switch network, or jump view..."
            className="flex-1 text-sm bg-transparent text-[#F3EFEA] placeholder:text-[#6B665F] focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded-md text-[#8A857E] hover:text-[#F3EFEA] hover:bg-[#171614]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {actions.map(group => {
            const visible = group.items.filter(
              item =>
                !q ||
                item.label.toLowerCase().includes(q) ||
                item.hint.toLowerCase().includes(q)
            );
            if (visible.length === 0) return null;

            return (
              <div key={group.group}>
                <div className="px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D4B483]">
                  {group.group}
                </div>
                <div className="space-y-0.5">
                  {visible.map(item => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onClose();
                        item.run();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#171614] border border-transparent hover:border-[#C8A97E]/25 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        {item.icon}
                        <div>
                          <div className="text-xs font-semibold text-[#F3EFEA]">{item.label}</div>
                          <div className="text-[11px] text-[#8A857E]">{item.hint}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
