// ========================================================
// Stage 2: In-Memory Metric Calculations & Scratchpad
// Solves: Temporary calculations and in-progress formula modeling
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { evaluateFormulaExpression, LIVE_METRIC_VARIABLES } from '../../engine/formulaEngine';
import {
  Calculator,
  Plus,
  ArrowRight,
  FileText,
  Hash,
  AlertCircle,
  Sparkles,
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

  // Update a formula's expression live with real evaluation + linked widget sync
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

          // Live-update any Canvas widget bound to this formula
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

  // Add new scratchpad formula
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
    <div className="space-y-6 max-w-6xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-indigo-400" />
              Stage 2: Temporary Calculations & Live Scratchpad
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Live Expression Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Safe real-time formula evaluation wired to Stage 1 telemetry and Stage 3 KPI widgets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!canEditFormulas && (
            <span className="px-2.5 py-1 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[11px] font-semibold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              Read-Only ({currentRole} Role)
            </span>
          )}
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono">
            <span className="text-slate-400">Live Net MRR: </span>
            <span className="text-emerald-400 font-bold">{mrrFormula?.sampleOutput || '$184,520'}</span>
          </div>
        </div>
      </div>

      {/* Clickable Live Dataset Variable Chips */}
      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Live Stage 1 Telemetry Variables (Click to append to focused formula)
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Supports SUM, AVG, MIN, MAX, ROUND, +, -, *, /</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LIVE_METRIC_VARIABLES.map(v => (
            <button
              key={v.key}
              type="button"
              disabled={!canEditFormulas}
              onClick={() => insertVariableToken(v.key)}
              title={`${v.label}: ${v.value.toLocaleString()}`}
              className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-indigo-950/60 border border-slate-800 hover:border-indigo-500/40 text-[11px] font-mono text-indigo-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {v.key} <span className="text-slate-500">= {v.value.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Active Formulas List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Staged Calculation Formulas</span>
            <span className="text-[11px] text-indigo-400 lowercase font-mono">
              {formulas.filter(f => f.isDirty).length} dirty drafts
            </span>
          </h3>

          <div className="space-y-3">
            {formulas.map(f => (
              <div
                key={f.id}
                className={`p-4 rounded-xl bg-slate-900/80 border transition-all ${
                  f.status === 'error'
                    ? 'border-rose-500/60 shadow-md shadow-rose-500/5'
                    : f.isDirty
                    ? 'border-amber-500/50 shadow-md shadow-amber-500/5'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 font-semibold text-sm text-white">
                    <Hash className="w-4 h-4 text-indigo-400" />
                    <span>{f.name}</span>
                    {f.isDirty && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        unsaved calculation
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-950 font-bold border ${
                        f.status === 'error'
                          ? 'text-rose-300 border-rose-500/40 flex items-center gap-1'
                          : 'text-emerald-300 border-slate-800'
                      }`}
                    >
                      {f.status === 'error' && <AlertCircle className="w-3 h-3" />}
                      {f.sampleOutput}
                    </span>
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={f.expression}
                    disabled={!canEditFormulas}
                    onFocus={() => setActiveFormulaId(f.id)}
                    onChange={(e) => handleFormulaChange(f.id, e.target.value)}
                    placeholder="Enter formula expression e.g. SUM(NewMRR, ExpansionMRR) - ChurnMRR"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-200 focus:outline-none focus:border-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Add Formula Form */}
          <form onSubmit={handleAddFormula} className="p-4 rounded-xl bg-slate-900/40 border border-dashed border-slate-800 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              disabled={!canEditFormulas}
              placeholder="Formula Name (e.g. Blended CAC)"
              value={newFormulaName}
              onChange={(e) => setNewFormulaName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 disabled:opacity-60"
            />
            <input
              type="text"
              disabled={!canEditFormulas}
              placeholder="Expression (e.g. TotalSpend / NewDeals)"
              value={newFormulaExpr}
              onChange={(e) => setNewFormulaExpr(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-200 focus:outline-none focus:border-indigo-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!canEditFormulas}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Formula
            </button>
          </form>
        </div>

        {/* Right: Operational Scratchpad Notes */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-400" />
              In-Flight Scratchpad Notes
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">Real-time sync</span>
          </h3>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col h-[320px]">
            <p className="text-[11px] text-slate-400 mb-2">
              Keystroke-level synchronized scratchpad. If you switch tabs, lose Wi-Fi, or switch to your tablet, these notes resume precisely.
            </p>
            <textarea
              value={notes}
              disabled={!canEditFormulas}
              onChange={(e) => {
                updatePath('temporaryCalculations.scratchpadNotes', e.target.value, 'Edited scratchpad notes');
              }}
              placeholder="Type temporary hypothesis notes, formula sanity checks, or uncommitted parameters..."
              className="w-full flex-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 resize-none focus:outline-none focus:border-indigo-500 disabled:opacity-60"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-slate-800">
        <button
          onClick={() => updatePath('workflow.currentStep', 1, 'Returned to Stage 1')}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
        >
          Back to Stage 1
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 3, 'Advanced to Stage 3: Canvas Layout')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/25 transition-all"
        >
          Proceed to Stage 3: Canvas Studio
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
