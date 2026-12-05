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
    <div className="space-y-6 max-w-6xl mx-auto p-4 sm:p-6 animate-spring-up">
      <SectionIndex
        index="04"
        label="Operational Automations"
        rightSlot={
          <span className="font-mono text-[10px] text-[#22C55E]">
            {rules.filter(r => r.enabled).length}/{rules.length} ACTIVE
          </span>
        }
      />

      <div>
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#FAFAFA]">
          Threshold Triggers & Alert Routing
        </h2>
        <p className="text-xs text-[#8E929B] mt-1">
          Persisted rule configurations synced across connected sessions and browser crashes.
        </p>
      </div>

      <div className="divide-y divide-white/[0.07] border border-white/[0.09] rounded-xl overflow-hidden bg-[#0E1014]">
        {rules.map(rule => (
          <div
            key={rule.id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#13161C] transition-colors"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-2 rounded-lg bg-[#07080A] border border-white/[0.09] text-[#E8913C] flex-shrink-0">
                {rule.action === 'slack' && <MessageSquare className="w-4 h-4 text-[#22C55E]" />}
                {rule.action === 'email' && <Mail className="w-4 h-4 text-[#E8913C]" />}
                {rule.action === 'webhook' && <Webhook className="w-4 h-4 text-[#38BDF8]" />}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#FAFAFA] leading-tight">
                  {rule.name}
                </h4>
                <p className="text-xs text-[#8E929B] font-mono mt-1">
                  IF <span className="text-[#E8913C]">{rule.triggerMetric}</span> {rule.condition}{' '}
                  <span className="text-[#22C55E]">{rule.threshold.toLocaleString()}</span> →{' '}
                  <span className="text-[#FAFAFA]">{rule.recipient}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => toggleRule(rule.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border transition-colors self-start sm:self-center ${
                rule.enabled
                  ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/35'
                  : 'bg-[#07080A] text-[#6E737D] border-white/[0.08]'
              }`}
            >
              {rule.enabled && <Check className="w-3.5 h-3.5" />}
              {rule.enabled ? 'ENABLED' : 'PAUSED'}
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddRule} className="p-3.5 rounded-xl bg-[#0E1014] border border-dashed border-white/[0.12] flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          placeholder="New Alert Rule Name (e.g. Runway < 18 Months)"
          value={newRuleName}
          onChange={(e) => setNewRuleName(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] text-xs text-[#FAFAFA] focus:outline-none focus:border-[#E8913C]/60"
        />
        <input
          type="text"
          placeholder="Channel (e.g. #ops-alerts)"
          value={newRecipient}
          onChange={(e) => setNewRecipient(e.target.value)}
          className="sm:w-48 px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] font-mono text-xs text-[#E4E4E7] focus:outline-none focus:border-[#E8913C]/60"
        />
        <button
          type="submit"
          className="btn-keycap px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Rule
        </button>
      </form>

      <div className="flex justify-between pt-4 border-t border-white/[0.08]">
        <button
          onClick={() => updatePath('workflow.currentStep', 3, 'Returned to Stage 3')}
          className="px-4 py-2 rounded-lg bg-[#0E1014] hover:bg-[#15181E] border border-white/[0.1] text-[#A1A1AA] hover:text-[#FAFAFA] font-medium text-xs transition-colors"
        >
          Back to Stage 03
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 5, 'Advanced to Stage 5: Review & Deploy')}
          className="btn-keycap flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 05: Deploy
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
