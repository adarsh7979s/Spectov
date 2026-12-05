// ========================================================
// Stage 3: Visual Canvas Studio & Dashboard Designer
// ========================================================
import React, { useRef, useEffect } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { SectionIndex, SlidingCounter } from '../MotionPrimitives';
import {
  Plus,
  Trash2,
  TrendingUp,
  BarChart2,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Sliders,
  Info,
  Link2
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
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (state.ui.scrollPosition.scrollTop > 0) {
      el.scrollTop = state.ui.scrollPosition.scrollTop;
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    const handleScroll = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        updatePath('ui.scrollPosition.scrollTop', el.scrollTop, 'Scrolled viewport');
      }, 400);
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', handleScroll);
      if (timer) clearTimeout(timer);
    };
  }, [updatePath]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (Math.abs(el.scrollTop - state.ui.scrollPosition.scrollTop) > 24) {
      el.scrollTo({ top: state.ui.scrollPosition.scrollTop, behavior: 'smooth' });
    }
  }, [state.ui.scrollPosition.scrollTop]);

  const zoom = state.ui.canvasPanZoom.zoom || 1;
  const setZoom = (nextZoom: number) => {
    const clamped = Math.min(1.25, Math.max(0.8, Math.round(nextZoom * 100) / 100));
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
      color: '#E8913C',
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
    <div
      id="main-stage-viewport"
      ref={containerRef}
      className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 overflow-y-auto max-h-[calc(100vh-170px)] animate-spring-up"
    >
      <SectionIndex
        index="03"
        label="Visual Canvas Studio"
        rightSlot={
          <span className="font-mono text-[10px] text-[#E8913C]">
            {widgets.filter(w => w.isDraft).length} DRAFT COMPONENTS
          </span>
        }
      />

      {/* Dashboard Title & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl hairline-panel">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#8E929B]">
              Dashboard Spec
            </span>
            {state.unsavedWork.dirtyFields['dashboardTitle'] && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#E8913C]/15 text-[#E8913C] border border-[#E8913C]/30">
                UNSAVED DRAFT
              </span>
            )}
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
            className="w-full font-display text-lg sm:text-2xl font-bold tracking-[-0.03em] bg-transparent text-[#FAFAFA] border-b border-transparent hover:border-white/[0.14] focus:border-[#E8913C] focus:outline-none transition-colors"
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
            placeholder="Add operational notes or description..."
            className="w-full text-xs text-[#8E929B] bg-transparent border-b border-transparent hover:border-white/[0.14] focus:border-[#E8913C] focus:outline-none transition-colors"
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => handleAddWidget('kpi')}
            className="px-2.5 py-1.5 rounded-lg bg-[#07080A] hover:bg-[#15181E] border border-white/[0.1] text-xs font-medium text-[#E4E4E7] flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#E8913C]" />
            KPI
          </button>
          <button
            onClick={() => handleAddWidget('line_chart')}
            className="px-2.5 py-1.5 rounded-lg bg-[#07080A] hover:bg-[#15181E] border border-white/[0.1] text-xs font-medium text-[#E4E4E7] flex items-center gap-1.5 transition-colors"
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#22C55E]" />
            Line
          </button>
          <button
            onClick={() => handleAddWidget('bar_chart')}
            className="px-2.5 py-1.5 rounded-lg bg-[#07080A] hover:bg-[#15181E] border border-white/[0.1] text-xs font-medium text-[#E4E4E7] flex items-center gap-1.5 transition-colors"
          >
            <BarChart2 className="w-3.5 h-3.5 text-[#38BDF8]" />
            Bar
          </button>
          <div className="flex items-center gap-1 pl-2 ml-1 border-l border-white/[0.09]">
            <button
              onClick={() => setZoom(zoom - 0.1)}
              title="Zoom Out"
              className="p-1.5 rounded-md bg-[#07080A] hover:bg-[#15181E] border border-white/[0.09] text-[#A1A1AA]"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-[#8E929B] w-10 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(zoom + 0.1)}
              title="Zoom In"
              className="p-1.5 rounded-md bg-[#07080A] hover:bg-[#15181E] border border-white/[0.09] text-[#A1A1AA]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace: Dot-Canvas Surface + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <div className="relative p-4 rounded-xl border border-white/[0.09] bg-[#07080A] dot-canvas overflow-hidden">
            {/* Architectural registration crosshairs */}
            <span aria-hidden="true" className="absolute top-2 left-2 font-mono text-[10px] text-white/20">+</span>
            <span aria-hidden="true" className="absolute top-2 right-2 font-mono text-[10px] text-white/20">+</span>
            <span aria-hidden="true" className="absolute bottom-2 left-2 font-mono text-[10px] text-white/20">+</span>
            <span aria-hidden="true" className="absolute bottom-2 right-2 font-mono text-[10px] text-white/20">+</span>

            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 origin-top-left transition-transform duration-200 ease-spring"
              style={{ transform: `scale(${zoom})` }}
            >
              {widgets.map(widget => {
                const isSelected = widget.id === selectedWidgetId;

                return (
                  <div
                    id={`widget-${widget.id}`}
                    key={widget.id}
                    onClick={() => handleSelectWidget(widget.id)}
                    className={`group relative p-4 rounded-xl transition-all duration-200 cursor-pointer select-none ${
                      isSelected
                        ? 'bg-[#15181E] border border-[#FAFAFA]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                        : 'bg-[#0E1014]/95 hover:bg-[#13161C] border border-white/[0.09] hover:border-white/[0.2]'
                    } ${widget.isDraft ? 'border-l-2 border-l-[#E8913C]' : ''}`}
                  >
                    {widget.isDraft && (
                      <div className="absolute top-3 right-3 px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-[#E8913C]/15 text-[#E8913C] border border-[#E8913C]/30">
                        DRAFT
                      </div>
                    )}

                    <div className="mb-3 pr-12">
                      <span className="text-[10px] uppercase font-semibold text-[#8E929B] font-mono flex items-center gap-1.5 tracking-[0.08em]">
                        {widget.metric}
                        {widget.formulaId && (
                          <span className="inline-flex items-center gap-0.5 text-[#E8913C] lowercase" title="Live linked to Stage 2 formula">
                            <Link2 className="w-3 h-3" />
                            live
                          </span>
                        )}
                      </span>
                      <h4 className="text-sm font-semibold text-[#FAFAFA] leading-tight mt-0.5">
                        {widget.title}
                      </h4>
                    </div>

                    <div className="my-2">
                      <div className="text-2xl font-bold text-[#FAFAFA]">
                        <SlidingCounter value={widget.value} />
                      </div>
                      {widget.change && (
                        <div className="text-[11px] font-mono text-[#22C55E] mt-1 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          {widget.change}
                        </div>
                      )}
                    </div>

                    {/* Corbel / Blueprint Diagonal-Hatched Sparkbars */}
                    {widget.type === 'line_chart' && (
                      <div className="h-14 mt-3 flex items-end gap-1.5 pt-2.5 border-t border-white/[0.07]">
                        {[35, 48, 42, 60, 55, 75, 82, 94].map((v, i) => (
                          <div
                            key={i}
                            style={{ height: `${v}%` }}
                            className="flex-1 bar-hatched-amber rounded-t-[2px]"
                          />
                        ))}
                      </div>
                    )}

                    {widget.type === 'bar_chart' && (
                      <div className="h-14 mt-3 flex items-end gap-2 pt-2.5 border-t border-white/[0.07]">
                        {[65, 40, 85, 30, 95].map((v, i) => (
                          <div
                            key={i}
                            style={{ height: `${v}%` }}
                            className="flex-1 bar-hatched-mono rounded-t-[2px]"
                          />
                        ))}
                      </div>
                    )}

                    <button
                      onClick={(e) => handleDeleteWidget(widget.id, e)}
                      className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 rounded-md bg-[#07080A] border border-white/[0.1] hover:border-[#F43F5E]/60 text-[#8E929B] hover:text-[#FDA4AF] transition-all"
                      title="Delete widget"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Component Inspector */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-xl hairline-panel sticky top-20">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-[#E8913C]" />
                <h3 className="text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[#FAFAFA]">
                  Inspector
                </h3>
              </div>
              {selectedWidget && (
                <span className="text-[10px] font-mono text-[#E8913C] px-2 py-0.5 rounded bg-[#07080A] border border-white/[0.09]">
                  {selectedWidget.id}
                </span>
              )}
            </div>

            {selectedWidget ? (
              <div className="space-y-3.5">
                <div>
                  <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8E929B] block mb-1.5">
                    Widget Title
                  </label>
                  <input
                    type="text"
                    value={selectedWidget.title}
                    onChange={(e) => handleUpdateWidgetProp('title', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] text-xs text-[#FAFAFA] focus:outline-none focus:border-[#E8913C]/60"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8E929B] block mb-1.5">
                    Metric Value
                  </label>
                  <input
                    type="text"
                    value={selectedWidget.value}
                    onChange={(e) => handleUpdateWidgetProp('value', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] text-xs font-mono text-[#22C55E] focus:outline-none focus:border-[#E8913C]/60"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8E929B] block mb-1.5">
                    Metric Label
                  </label>
                  <input
                    type="text"
                    value={selectedWidget.metric}
                    onChange={(e) => handleUpdateWidgetProp('metric', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] text-xs text-[#FAFAFA] focus:outline-none focus:border-[#E8913C]/60"
                  />
                </div>

                <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#8E929B]">
                  <span className="font-mono text-[11px]">Draft Flag</span>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedWidget.isDraft || false}
                      onChange={(e) => handleUpdateWidgetProp('isDraft', e.target.checked)}
                      className="rounded bg-[#07080A] border-white/20 accent-[#E8913C] focus:ring-0"
                    />
                    <span className="text-xs text-[#E4E4E7]">Mark as Draft</span>
                  </label>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-[#6E737D] text-xs">
                <Info className="w-7 h-7 mx-auto mb-2 opacity-60" />
                Select any component on the canvas to inspect parameters.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-white/[0.08]">
        <button
          onClick={() => updatePath('workflow.currentStep', 2, 'Returned to Stage 2')}
          className="px-4 py-2 rounded-lg bg-[#0E1014] hover:bg-[#15181E] border border-white/[0.1] text-[#A1A1AA] hover:text-[#FAFAFA] font-medium text-xs transition-colors"
        >
          Back to Stage 02
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 4, 'Advanced to Stage 4: Automations')}
          className="btn-keycap flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 04: Automations
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
