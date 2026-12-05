// ========================================================
// Stage 1: Data Modeling & Schema Connections
// ========================================================
import React from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { SectionIndex } from '../MotionPrimitives';
import { Table, Filter, ArrowRight } from 'lucide-react';

export const Stage1DataConnect: React.FC = () => {
  const { state, updatePath } = useOperationalState();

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
    <div className="space-y-6 max-w-6xl mx-auto p-4 sm:p-6 animate-spring-up">
      <SectionIndex
        index="01"
        label="Data Modeling & Schema"
        rightSlot={
          <span className="font-mono text-[10px] text-[#8E929B]">
            {activeFilters.length} ACTIVE FILTERS
          </span>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#FAFAFA]">
            Production Data Sources & Staging Filters
          </h2>
          <p className="text-xs text-[#8E929B] mt-1">
            Schema bindings and staging filter pills synchronized continuously across devices.
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {['2026-H2', 'Enterprise', 'US-East', 'Self-Serve'].map(pill => {
            const active = activeFilters.includes(pill);
            return (
              <button
                key={pill}
                onClick={() => toggleFilter(pill)}
                className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-medium border transition-colors ${
                  active
                    ? 'bg-[#E8913C]/15 text-[#E8913C] border-[#E8913C]/50'
                    : 'bg-[#0E1014] text-[#8E929B] border-white/[0.09] hover:text-[#FAFAFA]'
                }`}
              >
                {pill}
              </button>
            );
          })}
        </div>
      </div>

      {/* Exposed-hairline 3-column schema bento */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/[0.08] border border-white/[0.09] rounded-xl overflow-hidden">
        {tables.map(tbl => (
          <div key={tbl.name} className="p-5 bg-[#0E1014] hover:bg-[#13161C] transition-colors">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#FAFAFA]">
                <Table className="w-3.5 h-3.5 text-[#E8913C]" />
                {tbl.name}
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#07080A] text-[#8E929B] border border-white/[0.07]">
                {tbl.rows}
              </span>
            </div>

            <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6E737D] mb-2">
              Columns
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tbl.cols.map(c => (
                <span
                  key={c}
                  className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#07080A] text-[#D4D4D8] border border-white/[0.08]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* SQL Staging Query */}
      <div className="p-5 rounded-xl hairline-panel">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[#8E929B]">
            <Filter className="w-3.5 h-3.5 text-[#E8913C]" />
            Operational SQL Staging Query
          </div>
          <span className="text-[10px] font-mono text-[#22C55E] bg-[#22C55E]/10 px-2 py-0.5 rounded border border-[#22C55E]/25">
            EVALUATED
          </span>
        </div>

        <pre className="p-4 rounded-lg bg-[#07080A] font-mono text-xs text-[#E4E4E7] border border-white/[0.08] overflow-x-auto leading-relaxed">
{`SELECT s.customer_id, s.amount AS mrr, d.stage, d.arr_value
FROM stripe_subscriptions s
JOIN hubspot_deals_pipeline d ON s.customer_id = d.deal_id
WHERE s.status = 'active'
  AND d.stage IN (${activeFilters.map(f => `'${f}'`).join(', ') || "'Enterprise'"});`}
        </pre>
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={() => updatePath('workflow.currentStep', 2, 'Advanced to Stage 2')}
          className="btn-keycap flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs"
        >
          Proceed to Stage 02: Scratchpad
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
