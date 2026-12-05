// ========================================================
// Stage 4: Alert Triggers & Automations (Neural Noir)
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
    <div className="space-y-6 max-w-4xl mx-auto p-6 sm:p-8 animate-spring-up">
      <SectionIndex
        index="04"
        label="Operational Automations"
        rightSlot={
          <span className="font-mono text-[10px] text-[#D4B483]">
            {rules.filter(r => r.enabled).length}/{rules.length} ACTIVE
          </span>
        }
      />

      <div>
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F3EFEA]">
          Threshold Triggers & Alert Routing
        </h2>
        <p className="text-xs text-[#8A857E] mt-1">
          Persisted rule configurations synced across connected sessions and browser crashes.
        </p>
      </div>

      <div className="divide-y divide-[#C8A97E]/15 border border-[#C8A97E]/20 rounded-xl overflow-hidden bg-[#111111]">
        {rules.map(rule => (
          <div
            key={rule.id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#171614] transition-colors"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 flex-shrink-0">
                {rule.action === 'slack' && <MessageSquare className="w-4 h-4 text-[#22C55E]" />}
                {rule.action === 'email' && <Mail className="w-4 h-4 text-[#D4B483]" />}
                {rule.action === 'webhook' && <Webhook className="w-4 h-4 text-[#E8D5B7]" />}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#F3EFEA] leading-tight">
                  {rule.name}
                </h4>
                <p className="text-xs text-[#8A857E] font-mono mt-1">
                  IF <span className="text-[#D4B483]">{rule.triggerMetric}</span> {rule.condition}{' '}
                  <span className="text-[#E8D5B7]">{rule.threshold.toLocaleString()}</span> →{' '}
                  <span className="text-[#F3EFEA]">{rule.recipient}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => toggleRule(rule.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border transition-colors self-start sm:self-center ${
                rule.enabled
                  ? 'bg-[#D4B483]/15 text-[#D4B483] border-[#D4B483]/40'
                  : 'bg-[#0A0A0A] text-[#6B665F] border-[#C8A97E]/15'
              }`}
            >
              {rule.enabled && <Check className="w-3.5 h-3.5" />}
              {rule.enabled ? 'ENABLED' : 'PAUSED'}
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddRule} className="p-3.5 rounded-xl bg-[#111111] border border-dashed border-[#C8A97E]/30 flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          placeholder="New Alert Rule Name (e.g. Runway < 18 Months)"
          value={newRuleName}
          onChange={(e) => setNewRuleName(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 text-xs text-[#F3EFEA] focus:outline-none focus:border-[#D4B483]"
        />
        <input
          type="text"
          placeholder="Channel (e.g. #ops-alerts)"
          value={newRecipient}
          onChange={(e) => setNewRecipient(e.target.value)}
          className="sm:w-48 px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 font-mono text-xs text-[#F3EFEA] focus:outline-none focus:border-[#D4B483]"
        />
        <button
          type="submit"
          className="btn-champagne px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Rule
        </button>
      </form>

      <div className="flex justify-between pt-4 border-t border-[#C8A97E]/15">
        <button
          onClick={() => updatePath('workflow.currentStep', 3, 'Returned to Stage 3')}
          className="btn-noir px-4 py-2 rounded-lg font-medium text-xs"
        >
          Back to Stage 03
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 5, 'Advanced to Stage 5: Review & Deploy')}
          className="btn-champagne flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 05: Deploy
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
