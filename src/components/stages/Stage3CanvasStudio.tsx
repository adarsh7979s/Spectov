// ========================================================
// Stage 3: Neural Noir Canvas Studio (65% Left Workbench)
// ========================================================
import React, { useEffect, useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { SlidingCounter } from '../MotionPrimitives';
import {
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  Sliders,
  Link2,
  Search,
  X,
  ArrowRight
} from 'lucide-react';
import type { CanvasWidget } from '../../types/index.ts';

export const Stage3CanvasStudio: React.FC = () => {
  const { state, updateState, updatePath } = useOperationalState();
  const searchQuery = state.navigation.searchQuery.trim().toLowerCase();
  const widgets = searchQuery
    ? state.unsavedWork.widgets.filter(
        w =>
          w.title.toLowerCase().includes(searchQuery) ||
          w.metric.toLowerCase().includes(searchQuery) ||
          String(w.value).toLowerCase().includes(searchQuery)
      )
    : state.unsavedWork.widgets;

  const selectedWidgetId = state.selection.selectedWidgetIds[0] || null;
  const selectedWidget = state.unsavedWork.widgets.find(w => w.id === selectedWidgetId) || null;
  const [showInspector, setShowInspector] = useState(false);

  useEffect(() => {
    if (state.ui.scrollPosition.scrollTop > 0) {
      window.scrollTo({ top: state.ui.scrollPosition.scrollTop, behavior: 'auto' });
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    const handleScroll = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        updatePath('ui.scrollPosition.scrollTop', window.scrollY, 'Scrolled viewport');
      }, 400);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timer) clearTimeout(timer);
    };
  }, [updatePath]);

  const zoom = state.ui.canvasPanZoom.zoom || 1;
  const setZoom = (nextZoom: number) => {
    const clamped = Math.min(1.2, Math.max(0.85, Math.round(nextZoom * 100) / 100));
    updatePath('ui.canvasPanZoom.zoom', clamped, `Adjusted canvas zoom to ${Math.round(clamped * 100)}%`);
  };

  const handleSelectWidget = (widgetId: string) => {
    updatePath('selection.selectedWidgetIds', [widgetId], `Selected widget: ${widgetId}`);
  };

  const handleAddWidget = (type: CanvasWidget['type']) => {
    const newWidget: CanvasWidget = {
      id: 'w-draft-' + Date.now().toString(36),
      type,
      title: type === 'kpi' ? 'Customer Churn Rate' : 'Weekly Signups Velocity',
      metric: type === 'kpi' ? 'Churn %' : 'Signups',
      value: type === 'kpi' ? '1.82%' : '4,190 / wk',
      change: '+0.4% MoM',
      trend: 'down',
      x: 0,
      y: 0,
      w: type === 'kpi' ? 3 : 6,
      h: type === 'kpi' ? 2 : 3,
      color: '#D4B483',
      isDraft: true
    };

    updateState(prev => {
      prev.unsavedWork.widgets.push(newWidget);
      prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
      prev.selection.selectedWidgetIds = [newWidget.id];
      return prev;
    }, `Added new ${type} widget to canvas`);
  };

  const handleDeleteWidget = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    updateState(prev => {
      prev.unsavedWork.widgets = prev.unsavedWork.widgets.filter(w => w.id !== id);
      if (prev.selection.selectedWidgetIds.includes(id)) {
        prev.selection.selectedWidgetIds = [];
      }
      prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
      return prev;
    }, `Removed widget ${id}`);
  };

  const handleUpdateWidgetProp = (key: keyof CanvasWidget, value: any) => {
    if (!selectedWidgetId) return;

    updateState(prev => {
      const target = prev.unsavedWork.widgets.find(w => w.id === selectedWidgetId);
      if (target) {
        (target as any)[key] = value;
        target.isDraft = true;
      }
      prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
      return prev;
    }, `Updated widget property: ${String(key)}`);
  };

  return (
    <div id="main-stage-viewport" className="max-w-4xl mx-auto p-6 sm:p-8 space-y-6 animate-spring-up">
      {/* Editable Title + Subtitle + Clean Toolbar */}
      <div className="space-y-2.5 pb-4 border-b border-[#C8A97E]/15">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A857E]">
            03 · Visual Canvas Studio
          </span>
          {state.unsavedWork.dirtyFields['dashboardTitle'] && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#D4B483]/15 text-[#D4B483] border border-[#D4B483]/30">
              Unsaved Draft
            </span>
          )}
        </div>

        <input
          type="text"
          title={state.unsavedWork.dashboardTitle}
          value={state.unsavedWork.dashboardTitle}
          onChange={(e) => {
            updateState(prev => {
              prev.unsavedWork.dashboardTitle = e.target.value;
              prev.unsavedWork.dirtyFields['dashboardTitle'] = true;
              prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
              return prev;
            }, 'Updated dashboard title', 'unsavedWork.dashboardTitle');
          }}
          placeholder="Dashboard Title..."
          className="w-full font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] bg-transparent text-[#F3EFEA] focus:outline-none border-b border-transparent focus:border-[#D4B483]"
        />

        <input
          type="text"
          value={state.unsavedWork.dashboardDescription}
          onChange={(e) => {
            updateState(prev => {
              prev.unsavedWork.dashboardDescription = e.target.value;
              prev.unsavedWork.dirtyFields['dashboardDescription'] = true;
              return prev;
            }, 'Updated dashboard description', 'unsavedWork.dashboardDescription');
          }}
          placeholder="Add operational notes..."
          className="w-full text-xs text-[#8A857E] bg-transparent focus:outline-none"
        />

        <div className="flex items-center justify-end pt-1">
          <div className="flex flex-wrap items-center gap-1.5 flex-shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8A857E] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={state.navigation.searchQuery}
                onChange={(e) => updatePath('navigation.searchQuery', e.target.value, 'Updated navigation search filter')}
                placeholder="Filter..."
                className="pl-7 pr-6 py-1.5 rounded-lg bg-[#111111] border border-[#C8A97E]/20 text-xs text-[#F3EFEA] placeholder:text-[#6B665F] focus:outline-none focus:border-[#D4B483] w-28 sm:w-32"
              />
              {state.navigation.searchQuery && (
                <button
                  onClick={() => updatePath('navigation.searchQuery', '', 'Cleared filter')}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#8A857E] hover:text-[#F3EFEA]"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              onClick={() => handleAddWidget('kpi')}
              className="btn-noir px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5 text-[#D4B483]" />
              KPI
            </button>
            <button
              onClick={() => handleAddWidget('line_chart')}
              className="btn-noir px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5 text-[#D4B483]" />
              Chart
            </button>

            <div className="hidden sm:flex items-center gap-0.5 border border-[#C8A97E]/20 bg-[#111111] rounded-lg px-1 py-0.5">
              <button onClick={() => setZoom(zoom - 0.05)} className="p-1 text-[#8A857E] hover:text-[#F3EFEA]" title="Zoom Out">
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[10px] text-[#8A857E] w-9 text-center tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button onClick={() => setZoom(zoom + 0.05)} className="p-1 text-[#8A857E] hover:text-[#F3EFEA]" title="Zoom In">
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => setShowInspector(!showInspector)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                showInspector ? 'btn-champagne font-semibold' : 'btn-noir'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Inspector</span>
            </button>
          </div>
        </div>
      </div>

      {/* Widgets + Optional Collapsible Inspector */}
      <div className={`grid grid-cols-1 gap-5 ${showInspector ? 'xl:grid-cols-12' : ''}`}>
        <div className={showInspector ? 'xl:col-span-8' : ''}>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 origin-top-left transition-transform duration-200 ease-spring"
            style={{ transform: `scale(${zoom})` }}
          >
            {widgets.map(widget => {
              const isSelected = widget.id === selectedWidgetId;
              const isWide = widget.type === 'line_chart';

              return (
                <div
                  id={`widget-${widget.id}`}
                  key={widget.id}
                  onClick={() => handleSelectWidget(widget.id)}
                  onDoubleClick={() => setShowInspector(true)}
                  className={`group relative p-5 rounded-xl noir-card transition-all duration-150 cursor-pointer select-none ${
                    isWide ? 'sm:col-span-2' : ''
                  } ${
                    isSelected
                      ? 'border-[#D4B483] bg-[#151411]'
                      : 'hover:border-[#C8A97E]/40 hover:bg-[#141311]'
                  }`}
                >
                  {widget.isDraft && (
                    <span className="absolute top-4 right-4 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#D4B483]/15 text-[#D4B483] border border-[#D4B483]/30">
                      Draft
                    </span>
                  )}

                  <div className="pr-14">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8A857E]">
                      <span>{widget.title}</span>
                      {widget.formulaId && (
                        <span
                          className="inline-flex items-center gap-0.5 text-[10px] text-[#D4B483] lowercase tracking-normal"
                          title="Live bound to Stage 02 formula"
                        >
                          <Link2 className="w-3 h-3" />
                          live
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between gap-3 flex-wrap">
                    <div className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F3EFEA]">
                      <SlidingCounter value={widget.value} />
                    </div>
                    {widget.change && (
                      <span className="text-xs font-mono text-[#8A857E] whitespace-nowrap">
                        {widget.change}
                      </span>
                    )}
                  </div>

                  {/* Concept 3 Signature Smooth Champagne Curve with Gradient Fill */}
                  {widget.type === 'line_chart' && (
                    <div className="mt-5 pt-3 border-t border-[#C8A97E]/15">
                      <svg viewBox="0 0 640 150" className="w-full h-36 overflow-visible" aria-hidden="true">
                        <defs>
                          <linearGradient id="champagneAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#D4B483" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="#D4B483" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        {/* Hairline coordinate grid */}
                        <line x1="0" y1="24" x2="640" y2="24" stroke="rgba(200,169,126,0.12)" strokeWidth="1" />
                        <line x1="0" y1="68" x2="640" y2="68" stroke="rgba(200,169,126,0.12)" strokeWidth="1" />
                        <line x1="0" y1="112" x2="640" y2="112" stroke="rgba(200,169,126,0.12)" strokeWidth="1" />
                        <line x1="160" y1="12" x2="160" y2="122" stroke="rgba(200,169,126,0.09)" strokeWidth="1" />
                        <line x1="360" y1="12" x2="360" y2="122" stroke="rgba(200,169,126,0.09)" strokeWidth="1" />
                        <line x1="560" y1="12" x2="560" y2="122" stroke="rgba(200,169,126,0.09)" strokeWidth="1" />

                        <path
                          d="M 10 112 C 95 72, 180 60, 270 68 C 350 75, 415 86, 480 60 C 540 36, 585 26, 630 22 L 630 122 L 10 122 Z"
                          fill="url(#champagneAreaGrad)"
                        />
                        <path
                          d="M 10 112 C 95 72, 180 60, 270 68 C 350 75, 415 86, 480 60 C 540 36, 585 26, 630 22"
                          fill="none"
                          stroke="#D4B483"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />

                        <text x="10" y="140" fill="#8A857E" fontSize="10" fontFamily="JetBrains Mono">09:00</text>
                        <text x="160" y="140" fill="#8A857E" fontSize="10" fontFamily="JetBrains Mono">12:00</text>
                        <text x="360" y="140" fill="#8A857E" fontSize="10" fontFamily="JetBrains Mono">15:00</text>
                        <text x="580" y="140" fill="#8A857E" fontSize="10" fontFamily="JetBrains Mono">18:00</text>
                      </svg>
                    </div>
                  )}

                  {widget.type === 'bar_chart' && (
                    <div className="h-14 mt-4 flex items-end gap-2 pt-3 border-t border-[#C8A97E]/15">
                      {[65, 40, 85, 30, 95].map((v, i) => (
                        <div
                          key={i}
                          style={{ height: `${v}%` }}
                          className="flex-1 bar-hatched-champagne rounded-t-[2px]"
                        />
                      ))}
                    </div>
                  )}

                  {widget.type === 'donut' && (
                    <div className="mt-4 pt-3 border-t border-[#C8A97E]/15 space-y-2">
                      <div className="w-full h-2.5 rounded-full bg-[#0A0A0A] border border-[#C8A97E]/20 overflow-hidden flex">
                        <div className="h-full bg-[#D4B483]" style={{ width: '68%' }} />
                        <div className="h-full bg-[#3A352D]" style={{ width: '32%' }} />
                      </div>
                      <div className="flex justify-between font-mono text-[10px] text-[#8A857E]">
                        <span>Enterprise 68%</span>
                        <span>Pro 32%</span>
                      </div>
                    </div>
                  )}

                  <div className="absolute bottom-3.5 right-3.5 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectWidget(widget.id);
                        setShowInspector(true);
                      }}
                      className="btn-noir px-2 py-1 rounded text-[10px] font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={(e) => handleDeleteWidget(widget.id, e)}
                      className="p-1.5 rounded bg-[#0A0A0A] border border-[#C8A97E]/25 text-[#8A857E] hover:text-[#FDA4AF] hover:border-[#F43F5E]/50"
                      title="Delete widget"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collapsible Inspector */}
        {showInspector && (
          <div className="xl:col-span-4 animate-spring-up">
            <div className="p-5 rounded-xl noir-card sticky top-20">
              <div className="flex items-center justify-between pb-3 border-b border-[#C8A97E]/15 mb-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-[#D4B483]" />
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.1em] text-[#F3EFEA]">
                    Inspector
                  </h3>
                </div>
                <button
                  onClick={() => setShowInspector(false)}
                  className="p-1 rounded text-[#8A857E] hover:text-[#F3EFEA]"
                  title="Close Inspector"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {selectedWidget ? (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8A857E] block mb-1">
                      Widget Title
                    </label>
                    <input
                      type="text"
                      value={selectedWidget.title}
                      onChange={(e) => handleUpdateWidgetProp('title', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 text-xs text-[#F3EFEA] focus:outline-none focus:border-[#D4B483]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8A857E] block mb-1">
                      Metric Value
                    </label>
                    <input
                      type="text"
                      value={selectedWidget.value}
                      onChange={(e) => handleUpdateWidgetProp('value', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 text-xs font-mono text-[#D4B483] font-semibold focus:outline-none focus:border-[#D4B483]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8A857E] block mb-1">
                      Metric Label
                    </label>
                    <input
                      type="text"
                      value={selectedWidget.metric}
                      onChange={(e) => handleUpdateWidgetProp('metric', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/20 text-xs text-[#F3EFEA] focus:outline-none focus:border-[#D4B483]"
                    />
                  </div>

                  <div className="pt-3 border-t border-[#C8A97E]/15 flex items-center justify-between text-xs text-[#8A857E]">
                    <span className="font-mono text-[11px]">Draft Flag</span>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedWidget.isDraft || false}
                        onChange={(e) => handleUpdateWidgetProp('isDraft', e.target.checked)}
                        className="rounded bg-[#0A0A0A] border-[#C8A97E]/30 accent-[#D4B483]"
                      />
                      <span className="text-xs text-[#F3EFEA]">Mark as Draft</span>
                    </label>
                  </div>
                </div>
              ) : (
                <p className="py-6 text-center text-xs text-[#8A857E]">
                  Click any card on the canvas to edit its properties.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4 border-t border-[#C8A97E]/15">
        <button
          onClick={() => updatePath('workflow.currentStep', 2, 'Returned to Stage 2')}
          className="btn-noir px-4 py-2 rounded-lg font-medium text-xs"
        >
          Back to Stage 02
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 4, 'Advanced to Stage 4: Automations')}
          className="btn-champagne flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 04: Automations
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
