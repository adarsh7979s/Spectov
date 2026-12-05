// ========================================================
// Stage 4: Alert Triggers & Operational Automations
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { initialAutomations } from '../../engine/defaultState';
import { BellRing, Plus, MessageSquare, Mail, Webhook, ArrowRight, Check } from 'lucide-react';
import type { AutomationRule } from '../../types/index.ts';

export const Stage4Automations: React.FC = () => {
  const { state, updateState, updatePath } = useOperationalState();
  const rules = state.automations && state.automations.length > 0 ? state.automations : initialAutomations;

  const [newRuleName, setNewRuleName] = useState('');
  const [newRecipient, setNewRecipient] = useState('#ops-alerts');

  const toggleRule = (id: string) => {
    updateState(prev => {
      const current = prev.automations && prev.automations.length > 0 ? prev.automations : [...initialAutomations];
      prev.automations = current.map(r => (r.id === id ? { ...r, enabled: !r.enabled } : r));
      prev.unsavedWork.dirtyFields.automations = true;
      prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
      return prev;
    }, `Toggled automation rule ${id}`, 'automations');
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;
    const rule: AutomationRule = {
      id: 'rule-' + Date.now().toString(36),
      name: newRuleName.trim(),
      triggerMetric: 'Net Expansion MRR',
      condition: '>',
      threshold: 200000,
      action: 'slack',
      recipient: newRecipient.trim() || '#ops-alerts',
      enabled: true
    };
    updateState(prev => {
      const current = prev.automations && prev.automations.length > 0 ? prev.automations : [...initialAutomations];
      prev.automations = [...current, rule];
      prev.unsavedWork.dirtyFields.automations = true;
      prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
      return prev;
    }, `Added automation rule "${rule.name}"`, 'automations');
    setNewRuleName('');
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
            Real-time threshold triggers synced across devices and preserved across browser crashes.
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
                  IF <span className="text-amber-300">{rule.triggerMetric}</span> {rule.condition}{' '}
                  <span className="text-emerald-400">{rule.threshold.toLocaleString()}</span> THEN send to{' '}
                  <span className="text-indigo-300">{rule.recipient}</span>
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

      <form onSubmit={handleAddRule} className="p-4 rounded-xl bg-slate-900/40 border border-dashed border-slate-800 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="New Alert Rule Name (e.g. Runway < 18 Months)"
          value={newRuleName}
          onChange={(e) => setNewRuleName(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
        />
        <input
          type="text"
          placeholder="Channel (e.g. #ops-alerts)"
          value={newRecipient}
          onChange={(e) => setNewRecipient(e.target.value)}
          className="sm:w-48 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-200 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Alert Rule
        </button>
      </form>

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
