// ========================================================
// Stage 3: Visual Canvas Studio & Dashboard Designer
// Solves: Unsaved work, UI position, selected components, canvas drafts
// ========================================================
import React, { useRef, useEffect } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import {
  LayoutDashboard,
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

  // Synchronize scroll position into operational state (debounced)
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

  // Apply remote scroll updates smoothly when changed externally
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

  // Widget selection handler
  const handleSelectWidget = (widgetId: string) => {
    updatePath('selection.selectedWidgetIds', [widgetId], `Selected widget: ${widgetId}`);
  };

  // Add new draft widget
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
      color: '#6366f1',
      isDraft: true // Marked as unsaved draft
    };

    updateState(prev => {
      prev.unsavedWork.widgets.push(newWidget);
      prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
      prev.selection.selectedWidgetIds = [newWidget.id];
      return prev;
    }, `Added new ${type} widget to canvas`);
  };

  // Remove widget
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

  // Update selected widget properties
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
      className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 overflow-y-auto max-h-[calc(100vh-140px)]"
    >
      {/* Title & Unsaved Meta Editor */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Dashboard Specification (Uncommitted Draft)
            </span>
            {state.unsavedWork.dirtyFields['dashboardTitle'] && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                unsaved title draft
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
            className="w-full text-lg sm:text-2xl font-black bg-transparent text-white border-b border-transparent hover:border-slate-700 focus:border-indigo-500 focus:outline-none transition-colors"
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
            className="w-full text-xs text-slate-400 bg-transparent border-b border-transparent hover:border-slate-700 focus:border-indigo-500 focus:outline-none transition-colors"
          />
        </div>

        {/* Toolbar: Add Widgets & Zoom */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleAddWidget('kpi')}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-400" />
            + KPI Card
          </button>
          <button
            onClick={() => handleAddWidget('line_chart')}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
            + Line Chart
          </button>
          <button
            onClick={() => handleAddWidget('bar_chart')}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />
            + Bar Chart
          </button>
          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
            <button
              onClick={() => setZoom(zoom - 0.1)}
              title="Zoom Out"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-slate-400 w-10 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(zoom + 0.1)}
              title="Zoom In"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout: Canvas Grid (Left) + Selected Widget Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Canvas Visual Grid (8 or 9 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span className="flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-indigo-400" />
              Active Canvas Surface ({widgets.length} Components)
            </span>
            <span className="text-[11px] font-mono text-indigo-300">
              {widgets.filter(w => w.isDraft).length} Draft Components
            </span>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 origin-top-left transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          >
            {widgets.map(widget => {
              const isSelected = widget.id === selectedWidgetId;

              return (
                <div
                  id={`widget-${widget.id}`}
                  key={widget.id}
                  onClick={() => handleSelectWidget(widget.id)}
                  className={`group relative p-4 rounded-2xl transition-all cursor-pointer select-none ${
                    isSelected
                      ? 'bg-slate-900 ring-2 ring-indigo-500 shadow-xl shadow-indigo-500/10'
                      : 'bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700'
                  } ${widget.isDraft ? 'border-dashed border-amber-500/50' : ''}`}
                >
                  {/* Draft Badge */}
                  {widget.isDraft && (
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      draft
                    </div>
                  )}

                  {/* Header */}
                  <div className="flex items-center justify-between mb-3 pr-10">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 font-mono flex items-center gap-1.5">
                        {widget.metric}
                        {widget.formulaId && (
                          <span className="inline-flex items-center gap-0.5 text-indigo-400 lowercase" title="Live linked to Stage 2 formula">
                            <Link2 className="w-3 h-3" />
                            live
                          </span>
                        )}
                      </span>
                      <h4 className="text-sm font-bold text-white leading-tight">
                        {widget.title}
                      </h4>
                    </div>
                  </div>

                  {/* Value / Graphic Preview */}
                  <div className="my-2">
                    <div className="text-2xl font-black text-white font-mono">
                      {widget.value}
                    </div>
                    {widget.change && (
                      <div className="text-xs text-emerald-400 font-semibold mt-1 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        {widget.change}
                      </div>
                    )}
                  </div>

                  {/* Mock Visual Graph Sparklines */}
                  {widget.type === 'line_chart' && (
                    <div className="h-16 mt-3 flex items-end gap-1.5 pt-2 border-t border-slate-800">
                      {[35, 48, 42, 60, 55, 75, 82, 94].map((v, i) => (
                        <div
                          key={i}
                          style={{ height: `${v}%` }}
                          className="flex-1 bg-gradient-to-t from-indigo-600 to-sky-400 rounded-t-sm opacity-80"
                        />
                      ))}
                    </div>
                  )}

                  {widget.type === 'bar_chart' && (
                    <div className="h-16 mt-3 flex items-end gap-2 pt-2 border-t border-slate-800">
                      {[65, 40, 85, 30, 95].map((v, i) => (
                        <div
                          key={i}
                          style={{ height: `${v}%` }}
                          className="flex-1 bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-sm opacity-80"
                        />
                      ))}
                    </div>
                  )}

                  {/* Delete Button on Hover */}
                  <button
                    onClick={(e) => handleDeleteWidget(widget.id, e)}
                    className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 transition-all"
                    title="Delete widget"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Component Inspector (Right Sidebar) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 sticky top-20">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Component Inspector
                </h3>
              </div>
              {selectedWidget && (
                <span className="text-[10px] font-mono text-indigo-300 px-2 py-0.5 rounded bg-indigo-950 border border-indigo-500/30">
                  {selectedWidget.id}
                </span>
              )}
            </div>

            {selectedWidget ? (
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    Widget Title
                  </label>
                  <input
                    type="text"
                    value={selectedWidget.title}
                    onChange={(e) => handleUpdateWidgetProp('title', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    Metric Value (Operational Draft)
                  </label>
                  <input
                    type="text"
                    value={selectedWidget.value}
                    onChange={(e) => handleUpdateWidgetProp('value', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    Metric Label
                  </label>
                  <input
                    type="text"
                    value={selectedWidget.metric}
                    onChange={(e) => handleUpdateWidgetProp('metric', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Draft Status:</span>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedWidget.isDraft || false}
                      onChange={(e) => handleUpdateWidgetProp('isDraft', e.target.checked)}
                      className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
                    />
                    <span className="text-xs text-slate-300 font-medium">Mark as Draft</span>
                  </label>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-xs">
                <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
                Select any widget on the canvas to inspect and edit its operational parameters.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex justify-between pt-4 border-t border-slate-800">
        <button
          onClick={() => updatePath('workflow.currentStep', 2, 'Returned to Stage 2')}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
        >
          Back to Stage 2
        </button>

        <button
          onClick={() => updatePath('workflow.currentStep', 4, 'Advanced to Stage 4: Automations')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/25 transition-all"
        >
          Proceed to Stage 4: Automations
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

