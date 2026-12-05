// ========================================================
// Stage 2: In-Memory Metric Calculations & Scratchpad
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { evaluateFormulaExpression, LIVE_METRIC_VARIABLES } from '../../engine/formulaEngine';
import { SectionIndex, SlidingCounter } from '../MotionPrimitives';
import {
  Plus,
  ArrowRight,
  FileText,
  Hash,
  AlertCircle,
  Lock
} from 'lucide-react';
import type { MetricFormula } from '../../types/index.ts';

export const Stage2MetricsScratchpad: React.FC = () => {
  const { state, updateState, updatePath } = useOperationalState();
  const formulas = state.temporaryCalculations.formulas;
  const notes = state.temporaryCalculations.scratchpadNotes;
  const canEditFormulas = state.permissions.simulatedRestrictions.canEditFormulas;
  const currentRole = state.permissions.currentRole;

  const [newFormulaName, setNewFormulaName] = useState('');
  const [newFormulaExpr, setNewFormulaExpr] = useState('');
  const [activeFormulaId, setActiveFormulaId] = useState<string | null>(formulas[0]?.id ?? null);

  const handleFormulaChange = (id: string, expression: string) => {
    updateState(
      prev => {
        const target = prev.temporaryCalculations.formulas.find(f => f.id === id);
        if (target) {
          target.expression = expression;
          target.isDirty = true;
          const evalRes = evaluateFormulaExpression(expression, target.name);
          target.status = evalRes.status;
          target.sampleOutput = evalRes.formattedOutput;

          if (evalRes.status === 'valid') {
            prev.unsavedWork.widgets.forEach(w => {
              if (w.formulaId === id) {
                w.value = evalRes.formattedOutput;
                w.isDraft = true;
              }
            });
          }
        }
        prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
        return prev;
      },
      `Evaluated formula: ${id}`,
      `temporaryCalculations.formulas.${id}`
    );
  };

  const insertVariableToken = (varKey: string) => {
    const targetId = activeFormulaId || formulas[0]?.id;
    if (!targetId) return;
    const current = formulas.find(f => f.id === targetId);
    if (!current) return;
    const sep = current.expression.trim().length > 0 && !/[+\-*/(,]\s*$/.test(current.expression) ? ' + ' : '';
    handleFormulaChange(targetId, `${current.expression}${sep}${varKey}`);
  };

  const handleAddFormula = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormulaName.trim() || !newFormulaExpr.trim()) return;

    const evalRes = evaluateFormulaExpression(newFormulaExpr, newFormulaName);
    const newFormula: MetricFormula = {
      id: 'f-' + Date.now(),
      name: newFormulaName.trim(),
      expression: newFormulaExpr.trim(),
      sampleOutput: evalRes.formattedOutput,
      status: evalRes.status,
      isDirty: true
    };

    updateState(prev => {
      prev.temporaryCalculations.formulas.push(newFormula);
      prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
      return prev;
    }, `Created temporary formula "${newFormulaName.trim()}"`);

    setActiveFormulaId(newFormula.id);
    setNewFormulaName('');
    setNewFormulaExpr('');
  };

  const mrrFormula = formulas.find(f => f.id === 'f-1');

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 sm:p-6 animate-spring-up">
      <SectionIndex
        index="02"
        label="Live Formula Engine"
        rightSlot={
          <div className="flex items-center gap-2">
            {!canEditFormulas && (
              <span className="px-2 py-0.5 rounded bg-[#F43F5E]/15 text-[#FDA4AF] border border-[#F43F5E]/35 text-[10px] font-mono font-semibold flex items-center gap-1">
                <Lock className="w-3 h-3" />
                READ-ONLY ({currentRole.toUpperCase()})
              </span>
            )}
            <span className="px-2.5 py-1 rounded-md bg-[#0E1014] border border-white/[0.09] text-xs font-mono">
              <span className="text-[#8E929B]">NET MRR </span>
              <SlidingCounter value={mrrFormula?.sampleOutput || '$184,520'} className="text-[#22C55E] font-semibold" />
            </span>
          </div>
        }
      />

      <div>
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#FAFAFA]">
          Temporary Calculations & Live Scratchpad
        </h2>
        <p className="text-xs text-[#8E929B] mt-1">
          Recursive-descent expression engine wired to Stage 01 telemetry and bound Stage 03 KPI cards.
        </p>
      </div>

      {/* Telemetry Variable Chips */}
      <div className="p-3.5 rounded-xl hairline-panel">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#8E929B]">
            Telemetry Variables (click to insert)
          </span>
          <span className="text-[10px] text-[#6E737D] font-mono">SUM · AVG · MIN · MAX · ROUND</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LIVE_METRIC_VARIABLES.map(v => (
            <button
              key={v.key}
              type="button"
              disabled={!canEditFormulas}
              onClick={() => insertVariableToken(v.key)}
              title={`${v.label}: ${v.value.toLocaleString()}`}
              className="px-2 py-1 rounded-md bg-[#07080A] hover:bg-[#15181E] border border-white/[0.08] hover:border-[#E8913C]/50 text-[11px] font-mono text-[#FAFAFA] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {v.key} <span className="text-[#8E929B]">= {v.value.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulas */}
        <div className="lg:col-span-2 space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8E929B] flex items-center justify-between">
            <span>Staged Formulas</span>
            <span className="text-[#E8913C]">
              {formulas.filter(f => f.isDirty).length} unsaved drafts
            </span>
          </div>

          <div className="divide-y divide-white/[0.07] border border-white/[0.09] rounded-xl overflow-hidden bg-[#0E1014]">
            {formulas.map(f => (
              <div
                key={f.id}
                className={`p-4 transition-colors ${
                  f.status === 'error'
                    ? 'bg-[#F43F5E]/[0.05]'
                    : f.isDirty
                    ? 'bg-[#E8913C]/[0.03]'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2.5 gap-2">
                  <div className="flex items-center gap-2 font-medium text-sm text-[#FAFAFA]">
                    <Hash className="w-3.5 h-3.5 text-[#E8913C]" />
                    <span>{f.name}</span>
                    {f.isDirty && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#E8913C]/15 text-[#E8913C] border border-[#E8913C]/30">
                        DRAFT
                      </span>
                    )}
                  </div>

                  <span
                    className={`text-xs font-mono px-2.5 py-1 rounded-md bg-[#07080A] font-semibold border ${
                      f.status === 'error'
                        ? 'text-[#FDA4AF] border-[#F43F5E]/40 flex items-center gap-1'
                        : 'text-[#22C55E] border-white/[0.08]'
                    }`}
                  >
                    {f.status === 'error' && <AlertCircle className="w-3 h-3" />}
                    <SlidingCounter value={f.sampleOutput} />
                  </span>
                </div>

                <input
                  type="text"
                  value={f.expression}
                  disabled={!canEditFormulas}
                  onFocus={() => setActiveFormulaId(f.id)}
                  onChange={(e) => handleFormulaChange(f.id, e.target.value)}
                  placeholder="Enter formula expression e.g. SUM(NewMRR, ExpansionMRR) - ChurnMRR"
                  className="w-full px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] font-mono text-xs text-[#E4E4E7] focus:outline-none focus:border-[#E8913C]/60 disabled:opacity-55 disabled:cursor-not-allowed"
                />
              </div>
            ))}
          </div>

          <form onSubmit={handleAddFormula} className="p-3.5 rounded-xl bg-[#0E1014] border border-dashed border-white/[0.12] flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              disabled={!canEditFormulas}
              placeholder="Formula Name (e.g. Blended CAC)"
              value={newFormulaName}
              onChange={(e) => setNewFormulaName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] text-xs text-[#FAFAFA] focus:outline-none focus:border-[#E8913C]/60 disabled:opacity-55"
            />
            <input
              type="text"
              disabled={!canEditFormulas}
              placeholder="e.g. TotalSpend / NewDeals"
              value={newFormulaExpr}
              onChange={(e) => setNewFormulaExpr(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] font-mono text-xs text-[#E4E4E7] focus:outline-none focus:border-[#E8913C]/60 disabled:opacity-55"
            />
            <button
              type="submit"
              disabled={!canEditFormulas}
              className="btn-keycap px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Formula
            </button>
          </form>
        </div>

        {/* Scratchpad Notes */}
        <div className="space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8E929B] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#E8913C]" />
              Scratchpad
            </span>
            <span className="text-[10px] text-[#22C55E]">LIVE SYNC</span>
          </div>

          <div className="p-3.5 rounded-xl hairline-panel flex flex-col h-[320px]">
            <p className="text-[11px] text-[#8E929B] mb-2.5">
              Keystroke-level synced notes preserved across tab closes, crashes, and device switches.
            </p>
            <textarea
              value={notes}
              disabled={!canEditFormulas}
              onChange={(e) => {
                updatePath('temporaryCalculations.scratchpadNotes', e.target.value, 'Edited scratchpad notes');
              }}
              placeholder="Type temporary hypothesis notes..."
              className="w-full flex-1 p-3 rounded-lg bg-[#07080A] border border-white/[0.09] text-xs font-mono text-[#D4D4D8] resize-none focus:outline-none focus:border-[#E8913C]/60 disabled:opacity-55"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-white/[0.08]">
        <button
          onClick={() => updatePath('workflow.currentStep', 1, 'Returned to Stage 1')}
          className="px-4 py-2 rounded-lg bg-[#0E1014] hover:bg-[#15181E] border border-white/[0.1] text-[#A1A1AA] hover:text-[#FAFAFA] font-medium text-xs transition-colors"
        >
          Back to Stage 01
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 3, 'Advanced to Stage 3: Canvas Layout')}
          className="btn-keycap flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 03: Canvas
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
