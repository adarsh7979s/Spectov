// ========================================================
// Stage 1: Data Modeling & Schema Connections
// ========================================================
import React from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { Database, Table, CheckSquare, Square, RefreshCw, Key, Filter, ArrowRight } from 'lucide-react';

export const Stage1DataConnect: React.FC = () => {
  const { state, updateState, updatePath } = useOperationalState();

  const tables = [
    { name: 'stripe_subscriptions', rows: '14,290', cols: ['id', 'customer_id', 'amount', 'plan_tier', 'status', 'created_at'] },
    { name: 'hubspot_deals_pipeline', rows: '3,840', cols: ['deal_id', 'stage', 'arr_value', 'owner_email', 'close_date'] },
    { name: 'app_user_activity_logs', rows: '1,420,500', cols: ['event_id', 'user_id', 'feature_used', 'session_duration', 'client_ip'] }
  ];

  const activeFilters = state.navigation.filterPills;

  const toggleFilter = (pill: string) => {
    const nextFilters = activeFilters.includes(pill)
      ? activeFilters.filter(p => p !== pill)
      : [...activeFilters, pill];
    
    updatePath('navigation.filterPills', nextFilters, `Toggled data filter: ${pill}`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-400" />
            Stage 1: Production Data Sources & Schema
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Operational connections and staging query filters synced across all active sessions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">
            Active Filters ({activeFilters.length}):
          </span>
          {['2026-H2', 'Enterprise', 'US-East', 'Self-Serve'].map(pill => (
            <button
              key={pill}
              onClick={() => toggleFilter(pill)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                activeFilters.includes(pill)
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {pill}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tables.map(tbl => (
          <div key={tbl.name} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 font-mono text-sm font-bold text-indigo-300">
                <Table className="w-4 h-4 text-indigo-400" />
                {tbl.name}
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                {tbl.rows} rows
              </span>
            </div>

            <div className="text-xs text-slate-400 mb-2 font-medium">Included Columns:</div>
            <div className="flex flex-wrap gap-1.5">
              {tbl.cols.map(c => (
                <span key={c} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 border border-slate-700/50">
                  {c}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* SQL Staging Filter */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <Filter className="w-4 h-4 text-sky-400" />
            Operational SQL Staging Query
          </div>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            Live Query Evaluated
          </span>
        </div>

        <pre className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-indigo-300 border border-slate-800/80 overflow-x-auto">
{`SELECT s.customer_id, s.amount AS mrr, d.stage, d.arr_value
FROM stripe_subscriptions s
JOIN hubspot_deals_pipeline d ON s.customer_id = d.deal_id
WHERE s.status = 'active'
  AND d.stage IN (${activeFilters.map(f => `'${f}'`).join(', ') || "'Enterprise'"});`}
        </pre>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={() => updatePath('workflow.currentStep', 2, 'Advanced to Stage 2')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/25 transition-all"
        >
          Proceed to Stage 2: Metrics Scratchpad
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

