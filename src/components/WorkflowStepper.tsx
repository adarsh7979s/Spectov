// ========================================================
// 5-Stage Operational Workflow Pipeline Stepper
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { Database, Calculator, LayoutDashboard, BellRing, Rocket, Check, AlertCircle } from 'lucide-react';

export const steps = [
  { id: 1, title: 'Data Connect', subtitle: 'Postgres & Stripe Tables', icon: Database },
  { id: 2, title: 'Calculation Scratchpad', subtitle: 'Formulas & In-Memory Calcs', icon: Calculator },
  { id: 3, title: 'Canvas Layout', subtitle: 'Widgets & Visual Grid', icon: LayoutDashboard },
  { id: 4, title: 'Automations', subtitle: 'Alert Rules & Triggers', icon: BellRing },
  { id: 5, title: 'Review & Deploy', subtitle: 'Staging & Role Permissions', icon: Rocket }
];

export const WorkflowStepper: React.FC = () => {
  const { state, updateState } = useOperationalState();
  const currentStep = state.workflow.currentStep;

  const handleStepClick = (stepId: number) => {
    updateState(prev => {
      prev.workflow.currentStep = stepId;
      if (!prev.workflow.completedSteps.includes(currentStep)) {
        prev.workflow.completedSteps.push(currentStep);
      }
      prev.workflow.lastStepChangeAt = Date.now();
      return prev;
    }, `Navigated to Stage ${stepId}: ${steps[stepId - 1].title}`, 'workflow.currentStep');
  };

  return (
    <div className="w-full bg-slate-900/60 border-b border-slate-800/80 px-4 py-3 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = state.workflow.completedSteps.includes(step.id);
          
          // Dirty status flag per stage
          const isDirty = 
            (step.id === 2 && state.temporaryCalculations.formulas.some(f => f.isDirty)) ||
            (step.id === 3 && state.unsavedWork.widgets.some(w => w.isDraft)) ||
            (step.id === 1 && state.unsavedWork.dirtyFields['data_schema']);

          return (
            <React.Fragment key={step.id}>
              <button
                onClick={() => handleStepClick(step.id)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all flex-shrink-0 text-left group ${
                  isActive
                    ? 'bg-indigo-600/20 border border-indigo-500/50 shadow-md shadow-indigo-500/10'
                    : 'hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs transition-colors relative ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : isCompleted
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {isCompleted && !isActive ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}

                  {/* Stage-specific unsaved draft indicator */}
                  {isDirty && (
                    <span 
                      title="Unsaved draft operational changes at this stage"
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-slate-900 animate-pulse" 
                    />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs font-bold leading-tight ${
                        isActive
                          ? 'text-white'
                          : isCompleted
                          ? 'text-slate-200'
                          : 'text-slate-400 group-hover:text-slate-300'
                      }`}
                    >
                      Stage {step.id}: {step.title}
                    </span>
                    {isDirty && (
                      <span className="text-[10px] text-amber-400 font-mono font-medium px-1.5 py-0.2 rounded bg-amber-500/10 border border-amber-500/20">
                        draft
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {step.subtitle}
                  </p>
                </div>
              </button>

              {idx < steps.length - 1 && (
                <div className="hidden lg:block w-6 h-[1px] bg-slate-800 flex-shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

