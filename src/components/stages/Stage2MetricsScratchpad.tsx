// ========================================================
// Stage 2: In-Memory Metric Calculations & Scratchpad
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { evaluateFormulaExpression, LIVE_METRIC_VARIABLES } from '../../engine/formulaEngine';
import { SectionIndex, SlidingCounter } from '../MotionPrimitives';
import { Plus, ArrowRight, FileText, Hash, AlertCircle, Lock } from 'lucide-react';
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
    <div className="space-y-6 max-w-5xl mx-auto p-6 sm:p-8 animate-spring-up">
      <SectionIndex
        index="02"
        label="Live Formula Engine"
        rightSlot={
          <div className="flex items-center gap-2">
            {!canEditFormulas && (
              <span className="px-2 py-0.5 rounded bg-[#DC2626]/10 text-[#B91C1C] border border-[#DC2626]/25 text-[10px] font-mono font-semibold flex items-center gap-1">
                <Lock className="w-3 h-3" />
                READ-ONLY ({currentRole.toUpperCase()})
              </span>
            )}
            <span className="px-2.5 py-1 rounded-md bg-[#F7F7F5] border border-[#141414]/[0.12] text-xs font-mono">
              <span className="text-[#73736D]">NET MRR </span>
              <SlidingCounter value={mrrFormula?.sampleOutput || '$184,520'} className="text-[#15803D] font-semibold" />
            </span>
          </div>
        }
      />

      <div>
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#141414]">
          Temporary Calculations & Live Scratchpad
        </h2>
        <p className="text-xs text-[#6B6B66] mt-1">
          Recursive-descent expression engine wired to Stage 01 telemetry and bound Stage 03 KPI cards.
        </p>
      </div>

      {/* Telemetry Variable Chips */}
      <div className="p-4 rounded-xl paper-card">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#73736D] font-semibold">
            Telemetry Variables (click to insert)
          </span>
          <span className="text-[10px] text-[#73736D] font-mono">SUM · AVG · MIN · MAX · ROUND</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LIVE_METRIC_VARIABLES.map(v => (
            <button
              key={v.key}
              type="button"
              disabled={!canEditFormulas}
              onClick={() => insertVariableToken(v.key)}
              title={`${v.label}: ${v.value.toLocaleString()}`}
              className="px-2 py-1 rounded-md bg-white hover:bg-[#ECECE8] border border-[#141414]/[0.12] hover:border-[#1351AA]/50 text-[11px] font-mono text-[#141414] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {v.key} <span className="text-[#73736D]">= {v.value.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#73736D] flex items-center justify-between">
            <span>Staged Formulas</span>
            <span className="text-[#B45309] font-semibold">
              {formulas.filter(f => f.isDirty).length} unsaved drafts
            </span>
          </div>

          <div className="divide-y divide-[#141414]/[0.08] border border-[#141414]/[0.12] rounded-xl overflow-hidden bg-[#F7F7F5] shadow-sm">
            {formulas.map(f => (
              <div
                key={f.id}
                className={`p-4 transition-colors ${
                  f.status === 'error'
                    ? 'bg-[#DC2626]/[0.04]'
                    : f.isDirty
                    ? 'bg-[#D97706]/[0.03]'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2.5 gap-2">
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#141414]">
                    <Hash className="w-3.5 h-3.5 text-[#1351AA]" />
                    <span>{f.name}</span>
                    {f.isDirty && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#D97706]/10 text-[#B45309] border border-[#D97706]/30">
                        DRAFT
                      </span>
                    )}
                  </div>

                  <span
                    className={`text-xs font-mono px-2.5 py-1 rounded-md bg-white font-semibold border ${
                      f.status === 'error'
                        ? 'text-[#B91C1C] border-[#DC2626]/35 flex items-center gap-1'
                        : 'text-[#15803D] border-[#141414]/[0.1]'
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
                  placeholder="Enter formula e.g. SUM(NewMRR, ExpansionMRR) - ChurnMRR"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#1351AA] disabled:opacity-55 disabled:cursor-not-allowed"
                />
              </div>
            ))}
          </div>

          <form onSubmit={handleAddFormula} className="p-3.5 rounded-xl bg-[#F7F7F5] border border-dashed border-[#141414]/[0.2] flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              disabled={!canEditFormulas}
              placeholder="Formula Name (e.g. Blended CAC)"
              value={newFormulaName}
              onChange={(e) => setNewFormulaName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] text-xs text-[#141414] focus:outline-none focus:border-[#1351AA] disabled:opacity-55"
            />
            <input
              type="text"
              disabled={!canEditFormulas}
              placeholder="e.g. TotalSpend / NewDeals"
              value={newFormulaExpr}
              onChange={(e) => setNewFormulaExpr(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#1351AA] disabled:opacity-55"
            />
            <button
              type="submit"
              disabled={!canEditFormulas}
              className="btn-cobalt px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Formula
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#73736D] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#1351AA]" />
              Scratchpad
            </span>
            <span className="text-[10px] text-[#15803D] font-semibold">LIVE SYNC</span>
          </div>

          <div className="p-3.5 rounded-xl paper-card flex flex-col h-[320px]">
            <p className="text-[11px] text-[#6B6B66] mb-2.5">
              Keystroke-level synced notes preserved across tab closes, crashes, and device switches.
            </p>
            <textarea
              value={notes}
              disabled={!canEditFormulas}
              onChange={(e) => {
                updatePath('temporaryCalculations.scratchpadNotes', e.target.value, 'Edited scratchpad notes');
              }}
              placeholder="Type temporary hypothesis notes..."
              className="w-full flex-1 p-3 rounded-lg bg-white border border-[#141414]/[0.12] text-xs font-mono text-[#141414] resize-none focus:outline-none focus:border-[#1351AA] disabled:opacity-55"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-[#141414]/[0.1]">
        <button
          onClick={() => updatePath('workflow.currentStep', 1, 'Returned to Stage 1')}
          className="btn-paper px-4 py-2 rounded-lg font-medium text-xs"
        >
          Back to Stage 01
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 3, 'Advanced to Stage 3: Canvas Layout')}
          className="btn-cobalt flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 03: Canvas
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
