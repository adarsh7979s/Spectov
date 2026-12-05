// ========================================================
// Stage 2: In-Memory Metric Calculations (Neural Noir)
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
    <div className="space-y-6 max-w-4xl mx-auto p-6 sm:p-8 animate-spring-up">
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
            <span className="px-2.5 py-1 rounded-md bg-[#111111] border border-[#C8A97E]/25 text-xs font-mono">
              <span className="text-[#8A857E]">NET MRR </span>
              <SlidingCounter value={mrrFormula?.sampleOutput || '$184,520'} className="text-[#D4B483] font-semibold" />
            </span>
          </div>
        }
      />

      <div>
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F3EFEA]">
          Temporary Calculations & Live Scratchpad
        </h2>
        <p className="text-xs text-[#8A857E] mt-1">
          Recursive-descent expression engine wired to Stage 01 telemetry and bound Stage 03 KPI cards.
        </p>
      </div>

      {/* Telemetry Variables */}
      <div className="p-4 rounded-xl noir-card">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#8A857E]">
            Telemetry Variables (click to insert)
          </span>
          <span className="text-[10px] text-[#8A857E] font-mono">SUM · AVG · MIN · MAX · ROUND</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LIVE_METRIC_VARIABLES.map(v => (
            <button
              key={v.key}
              type="button"
              disabled={!canEditFormulas}
              onClick={() => insertVariableToken(v.key)}
              title={`${v.label}: ${v.value.toLocaleString()}`}
              className="px-2 py-1 rounded-md bg-[#0A0A0A] hover:bg-[#171614] border border-[#C8A97E]/20 hover:border-[#D4B483]/60 text-[11px] font-mono text-[#F3EFEA] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {v.key} <span className="text-[#8A857E]">= {v.value.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8A857E] flex items-center justify-between">
            <span>Staged Formulas</span>
            <span className="text-[#D4B483]">
              {(() => {
                const draftCount = formulas.filter(f => f.isDirty).length;
                return `${draftCount} unsaved ${draftCount === 1 ? 'draft' : 'drafts'}`;
              })()}
            </span>
          </div>

          <div className="divide-y divide-[#C8A97E]/15 border border-[#C8A97E]/20 rounded-xl overflow-hidden bg-[#111111]">
            {formulas.map(f => (
              <div
                key={f.id}
                className={`p-4 transition-colors ${
                  f.status === 'error'
                    ? 'bg-[#F43F5E]/[0.05]'
                    : f.isDirty
                    ? 'bg-[#D4B483]/[0.04]'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2.5 gap-2">
                  <div className="flex items-center gap-2 font-medium text-sm text-[#F3EFEA]">
                    <Hash className="w-3.5 h-3.5 text-[#D4B483]" />
                    <span>{f.name}</span>
                    {f.isDirty && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#D4B483]/15 text-[#D4B483] border border-[#D4B483]/30">
                        DRAFT
                      </span>
                    )}
                  </div>

                  <span
                    className={`text-xs font-mono px-2.5 py-1 rounded-md bg-[#0A0A0A] font-semibold border ${
                      f.status === 'error'
                        ? 'text-[#FDA4AF] border-[#F43F5E]/40 flex items-center gap-1'
                        : 'text-[#E8D5B7] border-[#C8A97E]/25'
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
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 font-mono text-xs text-[#F3EFEA] focus:outline-none focus:border-[#D4B483] disabled:opacity-55 disabled:cursor-not-allowed"
                />
              </div>
            ))}
          </div>

          <form onSubmit={handleAddFormula} className="p-3.5 rounded-xl bg-[#111111] border border-dashed border-[#C8A97E]/30 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              disabled={!canEditFormulas}
              placeholder="Name (e.g. Blended CAC)"
              value={newFormulaName}
              onChange={(e) => setNewFormulaName(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 text-xs text-[#F3EFEA] focus:outline-none focus:border-[#D4B483] disabled:opacity-55"
            />
            <input
              type="text"
              disabled={!canEditFormulas}
              placeholder="Formula (e.g. Spend / Deals)"
              value={newFormulaExpr}
              onChange={(e) => setNewFormulaExpr(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 font-mono text-xs text-[#F3EFEA] focus:outline-none focus:border-[#D4B483] disabled:opacity-55"
            />
            <button
              type="submit"
              disabled={!canEditFormulas}
              className="btn-champagne px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap flex-shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Formula
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8A857E] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#D4B483]" />
              Scratchpad
            </span>
            <span className="text-[10px] text-[#22C55E]">LIVE SYNC</span>
          </div>

          <div className="p-3.5 rounded-xl noir-card flex flex-col h-[320px]">
            <p className="text-[11px] text-[#8A857E] mb-2.5">
              Keystroke-level synced notes preserved across tab closes, crashes, and device switches.
            </p>
            <textarea
              value={notes}
              disabled={!canEditFormulas}
              onChange={(e) => {
                updatePath('temporaryCalculations.scratchpadNotes', e.target.value, 'Edited scratchpad notes');
              }}
              placeholder="Type temporary hypothesis notes..."
              className="w-full flex-1 p-3 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 text-xs font-mono text-[#E5DFD5] resize-none focus:outline-none focus:border-[#D4B483] disabled:opacity-55"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-[#C8A97E]/15">
        <button
          onClick={() => updatePath('workflow.currentStep', 1, 'Returned to Stage 1')}
          className="btn-noir px-4 py-2 rounded-lg font-medium text-xs"
        >
          Back to Stage 01
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 3, 'Advanced to Stage 3: Canvas Layout')}
          className="btn-champagne flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 03: Canvas
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
