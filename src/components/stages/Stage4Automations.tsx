// ========================================================
// Stage 4: Alert Triggers & Operational Automations
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { initialAutomations } from '../../engine/defaultState';
import { SectionIndex } from '../MotionPrimitives';
import { Plus, MessageSquare, Mail, Webhook, ArrowRight, Check } from 'lucide-react';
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
    <div className="space-y-6 max-w-5xl mx-auto p-6 sm:p-8 animate-spring-up">
      <SectionIndex
        index="04"
        label="Operational Automations"
        rightSlot={
          <span className="font-mono text-[10px] text-[#15803D] font-semibold">
            {rules.filter(r => r.enabled).length}/{rules.length} ACTIVE
          </span>
        }
      />

      <div>
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#141414]">
          Threshold Triggers & Alert Routing
        </h2>
        <p className="text-xs text-[#6B6B66] mt-1">
          Persisted rule configurations synced across connected sessions and browser crashes.
        </p>
      </div>

      <div className="divide-y divide-[#141414]/[0.08] border border-[#141414]/[0.12] rounded-xl overflow-hidden bg-[#F7F7F5] shadow-sm">
        {rules.map(rule => (
          <div
            key={rule.id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white transition-colors"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-2 rounded-lg bg-[#ECECE8] border border-[#141414]/[0.1] flex-shrink-0">
                {rule.action === 'slack' && <MessageSquare className="w-4 h-4 text-[#15803D]" />}
                {rule.action === 'email' && <Mail className="w-4 h-4 text-[#1351AA]" />}
                {rule.action === 'webhook' && <Webhook className="w-4 h-4 text-[#141414]" />}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#141414] leading-tight">
                  {rule.name}
                </h4>
                <p className="text-xs text-[#6B6B66] font-mono mt-1">
                  IF <span className="text-[#1351AA] font-semibold">{rule.triggerMetric}</span> {rule.condition}{' '}
                  <span className="text-[#15803D] font-semibold">{rule.threshold.toLocaleString()}</span> →{' '}
                  <span className="text-[#141414]">{rule.recipient}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => toggleRule(rule.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border transition-colors self-start sm:self-center ${
                rule.enabled
                  ? 'bg-[#16A34A]/10 text-[#15803D] border-[#16A34A]/35'
                  : 'bg-white text-[#73736D] border-[#141414]/[0.12]'
              }`}
            >
              {rule.enabled && <Check className="w-3.5 h-3.5" />}
              {rule.enabled ? 'ENABLED' : 'PAUSED'}
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddRule} className="p-3.5 rounded-xl bg-[#F7F7F5] border border-dashed border-[#141414]/[0.2] flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          placeholder="New Alert Rule Name (e.g. Runway < 18 Months)"
          value={newRuleName}
          onChange={(e) => setNewRuleName(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] text-xs text-[#141414] focus:outline-none focus:border-[#1351AA]"
        />
        <input
          type="text"
          placeholder="Channel (e.g. #ops-alerts)"
          value={newRecipient}
          onChange={(e) => setNewRecipient(e.target.value)}
          className="sm:w-48 px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#1351AA]"
        />
        <button
          type="submit"
          className="btn-cobalt px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Rule
        </button>
      </form>

      <div className="flex justify-between pt-4 border-t border-[#141414]/[0.1]">
        <button
          onClick={() => updatePath('workflow.currentStep', 3, 'Returned to Stage 3')}
          className="btn-paper px-4 py-2 rounded-lg font-medium text-xs"
        >
          Back to Stage 03
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 5, 'Advanced to Stage 5: Review & Deploy')}
          className="btn-cobalt flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 05: Deploy
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
