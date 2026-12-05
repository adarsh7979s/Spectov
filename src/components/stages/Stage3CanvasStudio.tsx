// ========================================================
// Stage 3: Calm Airy Canvas Studio (Concept 1 — Light Stone)
// ========================================================
import React, { useEffect, useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { SlidingCounter } from '../MotionPrimitives';
import {
  Plus,
  Trash2,
  TrendingUp,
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

  // Sync window scroll position cleanly (debounced) without nested clipping containers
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
      color: '#1351AA',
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
    <div id="main-stage-viewport" className="max-w-5xl mx-auto p-6 sm:p-10 space-y-6 animate-spring-up">
      {/* Full-Width Editable Title + Clean Action Strip */}
      <div className="space-y-3 pb-4 border-b border-[#141414]/[0.1]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#73736D]">
              Stage 03 · Visual Canvas
            </span>
            {state.unsavedWork.dirtyFields['dashboardTitle'] && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#D97706]/10 text-[#B45309] border border-[#D97706]/25">
                Unsaved Draft
              </span>
            )}
          </div>
        </div>

        <input
          type="text"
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
          className="w-full font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] bg-transparent text-[#141414] focus:outline-none border-b border-transparent focus:border-[#1351AA]"
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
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
            className="flex-1 text-xs text-[#6B6B66] bg-transparent focus:outline-none"
          />

          {/* Minimal Action Bar */}
          <div className="flex flex-wrap items-center gap-1.5 flex-shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#73736D] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={state.navigation.searchQuery}
              onChange={(e) => updatePath('navigation.searchQuery', e.target.value, 'Updated navigation search filter')}
              placeholder="Filter..."
              className="pl-7 pr-6 py-1.5 rounded-lg bg-[#F7F7F5] border border-[#141414]/[0.12] text-xs text-[#141414] placeholder:text-[#8E8E87] focus:outline-none focus:border-[#1351AA] w-28 sm:w-32"
            />
            {state.navigation.searchQuery && (
              <button
                onClick={() => updatePath('navigation.searchQuery', '', 'Cleared filter')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#73736D] hover:text-[#141414]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            onClick={() => handleAddWidget('kpi')}
            className="btn-paper px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5 text-[#1351AA]" />
            KPI
          </button>
          <button
            onClick={() => handleAddWidget('line_chart')}
            className="btn-paper px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5 text-[#1351AA]" />
            Chart
          </button>

          <div className="hidden sm:flex items-center gap-0.5 border border-[#141414]/[0.12] bg-[#F7F7F5] rounded-lg px-1 py-0.5">
            <button onClick={() => setZoom(zoom - 0.05)} className="p-1 text-[#73736D] hover:text-[#141414]" title="Zoom Out">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[10px] text-[#6B6B66] w-9 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button onClick={() => setZoom(zoom + 0.05)} className="p-1 text-[#73736D] hover:text-[#141414]" title="Zoom In">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setShowInspector(!showInspector)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-colors ${
              showInspector
                ? 'bg-[#1351AA] text-white border-[#0F428D]'
                : 'btn-paper'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Inspector</span>
          </button>
        </div>
        </div>
      </div>

      {/* Main Layout: Spacious Stone Cards + Collapsible Inspector */}
      <div className={`grid grid-cols-1 gap-6 ${showInspector ? 'lg:grid-cols-12' : ''}`}>
        <div className={showInspector ? 'lg:col-span-8' : ''}>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-5 origin-top-left transition-transform duration-200 ease-spring"
            style={{ transform: `scale(${zoom})` }}
          >
            {widgets.map(widget => {
              const isSelected = widget.id === selectedWidgetId;
              const isWide = widget.type === 'line_chart';

              return (
                <div
                  id={`widget-${widget.id}`}
                  key={widget.id}
                  onClick={() => {
                    handleSelectWidget(widget.id);
                  }}
                  onDoubleClick={() => setShowInspector(true)}
                  className={`group relative p-6 rounded-xl paper-card transition-all duration-150 cursor-pointer select-none ${
                    isWide ? 'sm:col-span-2' : ''
                  } ${
                    isSelected
                      ? 'border-[#1351AA] ring-1 ring-[#1351AA]/30 bg-white'
                      : 'hover:border-[#141414]/25'
                  }`}
                >
                  {widget.isDraft && (
                    <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[#D97706]/10 text-[#B45309] border border-[#D97706]/25">
                      Draft
                    </span>
                  )}

                  <div className="pr-14">
                    <div className="flex items-center gap-2 text-xs text-[#6B6B66] font-medium">
                      <span>{widget.title}</span>
                      {widget.formulaId && (
                        <span
                          className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#1351AA]"
                          title="Live bound to Stage 02 formula"
                        >
                          <Link2 className="w-3 h-3" />
                          live
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-3 flex-wrap">
                    <div className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#141414]">
                      <SlidingCounter value={widget.value} />
                    </div>
                    {widget.change && (
                      <span className="text-xs font-mono text-[#15803D] flex items-center gap-1 whitespace-nowrap">
                        <TrendingUp className="w-3.5 h-3.5" />
                        {widget.change}
                      </span>
                    )}
                  </div>

                  {/* Crisp Electric Cobalt SVG Trajectory Chart */}
                  {widget.type === 'line_chart' && (
                    <div className="mt-5 pt-4 border-t border-[#141414]/[0.08]">
                      <svg viewBox="0 0 640 130" className="w-full h-32 overflow-visible" aria-hidden="true">
                        <line x1="0" y1="20" x2="640" y2="20" stroke="#E3E3DE" strokeWidth="1" />
                        <line x1="0" y1="65" x2="640" y2="65" stroke="#E3E3DE" strokeWidth="1" />
                        <line x1="0" y1="110" x2="640" y2="110" stroke="#E3E3DE" strokeWidth="1" />
                        <text x="0" y="16" fill="#8E8E87" fontSize="10" fontFamily="JetBrains Mono">10k</text>
                        <text x="0" y="61" fill="#8E8E87" fontSize="10" fontFamily="JetBrains Mono">5k</text>
                        <text x="0" y="106" fill="#8E8E87" fontSize="10" fontFamily="JetBrains Mono">0</text>
                        <polyline
                          fill="none"
                          stroke="#1351AA"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points="36,108 160,84 310,64 460,40 620,16"
                        />
                        <circle cx="620" cy="16" r="4" fill="#1351AA" />
                      </svg>
                    </div>
                  )}

                  {widget.type === 'bar_chart' && (
                    <div className="h-14 mt-4 flex items-end gap-2 pt-3 border-t border-[#141414]/[0.08]">
                      {[65, 40, 85, 30, 95].map((v, i) => (
                        <div
                          key={i}
                          style={{ height: `${v}%` }}
                          className="flex-1 bar-hatched-cobalt rounded-t-[2px]"
                        />
                      ))}
                    </div>
                  )}

                  {widget.type === 'donut' && (
                    <div className="mt-4 pt-3 border-t border-[#141414]/[0.08] space-y-2">
                      <div className="w-full h-3 rounded-full bg-[#ECECE8] overflow-hidden flex">
                        <div className="h-full bg-[#1351AA]" style={{ width: '68%' }} />
                        <div className="h-full bg-[#141414]/25" style={{ width: '32%' }} />
                      </div>
                      <div className="flex justify-between font-mono text-[10px] text-[#6B6B66]">
                        <span>Enterprise 68%</span>
                        <span>Pro 32%</span>
                      </div>
                    </div>
                  )}

                  {/* Quick Hover Actions */}
                  <div className="absolute bottom-3.5 right-3.5 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectWidget(widget.id);
                        setShowInspector(true);
                      }}
                      className="px-2 py-1 rounded bg-white border border-[#141414]/[0.14] text-[10px] font-medium text-[#141414] hover:border-[#1351AA]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={(e) => handleDeleteWidget(widget.id, e)}
                      className="p-1.5 rounded bg-white border border-[#141414]/[0.14] text-[#73736D] hover:text-[#B91C1C] hover:border-[#DC2626]/40"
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

        {/* Collapsible Component Inspector */}
        {showInspector && (
          <div className="lg:col-span-4 animate-spring-up">
            <div className="p-5 rounded-xl paper-card sticky top-20">
              <div className="flex items-center justify-between pb-3 border-b border-[#141414]/[0.1] mb-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-[#1351AA]" />
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.1em] text-[#141414]">
                    Inspector
                  </h3>
                </div>
                <button
                  onClick={() => setShowInspector(false)}
                  className="p-1 rounded text-[#73736D] hover:text-[#141414]"
                  title="Close Inspector"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {selectedWidget ? (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#73736D] block mb-1">
                      Widget Title
                    </label>
                    <input
                      type="text"
                      value={selectedWidget.title}
                      onChange={(e) => handleUpdateWidgetProp('title', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] text-xs text-[#141414] focus:outline-none focus:border-[#1351AA]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#73736D] block mb-1">
                      Metric Value
                    </label>
                    <input
                      type="text"
                      value={selectedWidget.value}
                      onChange={(e) => handleUpdateWidgetProp('value', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] text-xs font-mono text-[#15803D] font-semibold focus:outline-none focus:border-[#1351AA]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#73736D] block mb-1">
                      Metric Label
                    </label>
                    <input
                      type="text"
                      value={selectedWidget.metric}
                      onChange={(e) => handleUpdateWidgetProp('metric', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#141414]/[0.12] text-xs text-[#141414] focus:outline-none focus:border-[#1351AA]"
                    />
                  </div>

                  <div className="pt-3 border-t border-[#141414]/[0.1] flex items-center justify-between text-xs text-[#6B6B66]">
                    <span className="font-mono text-[11px]">Draft Flag</span>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedWidget.isDraft || false}
                        onChange={(e) => handleUpdateWidgetProp('isDraft', e.target.checked)}
                        className="rounded border-[#141414]/25 accent-[#1351AA]"
                      />
                      <span className="text-xs text-[#141414]">Mark as Draft</span>
                    </label>
                  </div>
                </div>
              ) : (
                <p className="py-6 text-center text-xs text-[#73736D]">
                  Click any card on the canvas to edit its properties.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Simple Footer Nav */}
      <div className="flex justify-between pt-4 border-t border-[#141414]/[0.1]">
        <button
          onClick={() => updatePath('workflow.currentStep', 2, 'Returned to Stage 2')}
          className="btn-paper px-4 py-2 rounded-lg font-medium text-xs"
        >
          Back to Stage 02
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 4, 'Advanced to Stage 4: Automations')}
          className="btn-cobalt flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 04: Automations
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
