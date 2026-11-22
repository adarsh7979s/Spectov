// ========================================================
// Stage 4: Alert Triggers & Operational Automations
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { BellRing, Plus, MessageSquare, Mail, Webhook, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { AutomationRule } from '../../types';

export const Stage4Automations: React.FC = () => {
  const { state, updateState, updatePath } = useOperationalState();

  const [rules, setRules] = useState<AutomationRule[]>([
    {
      id: 'rule-1',
      name: 'High Churn Alert Threshold',
      triggerMetric: 'Churn Rate',
      condition: '>',
      threshold: 2.5,
      action: 'slack',
      recipient: '#growth-executives',
      enabled: true
    },
    {
      id: 'rule-2',
      name: 'ARR Milestone Notification',
      triggerMetric: 'Gross ARR',
      condition: '>',
      threshold: 2500000,
      action: 'email',
      recipient: 'cfo@pulseanalytics.io',
      enabled: true
    }
  ]);

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
    updatePath('unsavedWork.dirtyFields.automations', true, `Toggled automation rule ${id}`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BellRing className="w-5 h-5 text-indigo-400" />
            Stage 4: Operational Automations & Alert Routing
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time threshold triggers and notification channels configured during this working session.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {rules.map(rule => (
          <div
            key={rule.id}
            className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-slate-800 text-indigo-400 flex-shrink-0">
                {rule.action === 'slack' && <MessageSquare className="w-5 h-5 text-emerald-400" />}
                {rule.action === 'email' && <Mail className="w-5 h-5" />}
                {rule.action === 'webhook' && <Webhook className="w-5 h-5" />}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">
                  {rule.name}
                </h4>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  IF <span className="text-amber-300">{rule.triggerMetric}</span> {rule.condition} <span className="text-emerald-400">{rule.threshold.toLocaleString()}</span> THEN send to <span className="text-indigo-300">{rule.recipient}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleRule(rule.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  rule.enabled
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {rule.enabled ? <Check className="w-3.5 h-3.5" /> : null}
                {rule.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-4 border-t border-slate-800">
        <button
          onClick={() => updatePath('workflow.currentStep', 3, 'Returned to Stage 3')}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
        >
          Back to Stage 3
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 5, 'Advanced to Stage 5: Review & Deploy')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/25 transition-all"
        >
          Proceed to Stage 5: Review & Deploy
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
