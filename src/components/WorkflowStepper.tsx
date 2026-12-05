// ========================================================
// 5-Stage Architectural Workflow Stepper + Synced Nav Bar
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { GlideTabs } from './MotionPrimitives';
import { Database, Calculator, LayoutDashboard, BellRing, Rocket, Check, Search, ChevronRight, X } from 'lucide-react';
import type { OperationalState } from '../types/index.ts';

export const steps = [
  { id: 1, title: 'Data Connect', subtitle: 'Schema & Filters', icon: Database },
  { id: 2, title: 'Scratchpad', subtitle: 'Live Formulas', icon: Calculator },
  { id: 3, title: 'Canvas Studio', subtitle: 'Widgets & Grid', icon: LayoutDashboard },
  { id: 4, title: 'Automations', subtitle: 'Threshold Rules', icon: BellRing },
  { id: 5, title: 'Review & Deploy', subtitle: 'RBAC & Pipeline', icon: Rocket }
];

export const WorkflowStepper: React.FC = () => {
  const { state, updateState, updatePath } = useOperationalState();
  const currentStep = state.workflow.currentStep;

  const handleStepClick = (stepId: number) => {
    updateState(prev => {
      prev.workflow.currentStep = stepId;
      prev.navigation.activeView = 'dashboard_designer';
      if (!prev.workflow.completedSteps.includes(currentStep)) {
        prev.workflow.completedSteps.push(currentStep);
      }
      prev.workflow.lastStepChangeAt = Date.now();
      return prev;
    }, `Navigated to Stage ${stepId}: ${steps[stepId - 1].title}`, 'workflow.currentStep');
  };

  const viewTabs: Array<{ id: OperationalState['navigation']['activeView']; label: string }> = [
    { id: 'dashboard_designer', label: 'Studio' },
    { id: 'data_preview', label: 'Data' },
    { id: 'audit_log', label: 'Audit' }
  ];

  const breadcrumbs = [
    ...state.navigation.breadcrumb.slice(0, 2),
    state.unsavedWork.dashboardTitle || 'Untitled Dashboard',
    `0${currentStep}`
  ];

  return (
    <div className="w-full bg-[#090B0F] border-b border-white/[0.09] px-4 py-2.5">
      <div className="max-w-7xl mx-auto grid grid-cols-5 border border-white/[0.08] rounded-xl overflow-hidden bg-[#0E1014]">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = state.workflow.completedSteps.includes(step.id);

          const isDirty =
            (step.id === 2 && state.temporaryCalculations.formulas.some(f => f.isDirty)) ||
            (step.id === 3 && state.unsavedWork.widgets.some(w => w.isDraft)) ||
            (step.id === 4 && Boolean(state.unsavedWork.dirtyFields['automations'])) ||
            (step.id === 1 && Boolean(state.unsavedWork.dirtyFields['data_schema']));

          return (
            <button
              key={step.id}
              onClick={() => handleStepClick(step.id)}
              className={`relative flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                idx < steps.length - 1 ? 'border-r border-white/[0.07]' : ''
              } ${
                isActive
                  ? 'bg-[#15181E] text-[#FAFAFA]'
                  : 'hover:bg-white/[0.02] text-[#8E929B]'
              }`}
            >
              {/* Active top accent bar */}
              {isActive && (
                <span className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#FF5A3A] to-[#E8913C]" />
              )}

              <div
                className={`w-7 h-7 rounded-md flex items-center justify-center text-xs flex-shrink-0 border transition-colors ${
                  isActive
                    ? 'bg-[#E8913C]/15 text-[#E8913C] border-[#E8913C]/40'
                    : isCompleted
                    ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/25'
                    : 'bg-[#07080A] text-[#8E929B] border-white/[0.08]'
                }`}
              >
                {isCompleted && !isActive ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </div>

              <div className="min-w-0 hidden md:block">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-[#8E929B]">0{step.id}</span>
                  <span className={`text-xs font-semibold truncate ${isActive ? 'text-[#FAFAFA]' : 'text-[#A1A1AA]'}`}>
                    {step.title}
                  </span>
                  {isDirty && (
                    <span
                      title="Unsaved draft changes"
                      className="w-1.5 h-1.5 rounded-full bg-[#E8913C] flex-shrink-0"
                    />
                  )}
                </div>
                <p className="text-[10px] text-[#6E737D] truncate">{step.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Synced Breadcrumb + View Switcher + Filter */}
      <div className="max-w-7xl mx-auto mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 text-[11px] text-[#8E929B] font-mono overflow-x-auto whitespace-nowrap">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={`${crumb}-${idx}`}>
              {idx > 0 && <ChevronRight className="w-3 h-3 text-white/20 flex-shrink-0" />}
              <span className={idx === breadcrumbs.length - 1 ? 'text-[#E8913C] font-semibold' : 'truncate max-w-[180px]'}>
                {crumb}
              </span>
            </React.Fragment>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <GlideTabs
            size="xs"
            options={viewTabs}
            value={state.navigation.activeView}
            onChange={(val) => updatePath('navigation.activeView', val, `Switched view to ${val}`)}
          />

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8E929B] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={state.navigation.searchQuery}
              onChange={(e) => updatePath('navigation.searchQuery', e.target.value, 'Updated navigation search filter')}
              placeholder="Filter widgets..."
              className="pl-8 pr-7 py-1 rounded-lg bg-[#07080A] border border-white/[0.09] text-[11px] font-mono text-[#FAFAFA] placeholder:text-[#6E737D] focus:outline-none focus:border-[#E8913C]/60 w-44"
            />
            {state.navigation.searchQuery && (
              <button
                onClick={() => updatePath('navigation.searchQuery', '', 'Cleared navigation search filter')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8E929B] hover:text-[#FAFAFA]"
                title="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
