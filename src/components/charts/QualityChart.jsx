import { TrendingUp } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, Skeleton } from '../common';

function computeImprovementPct(data) {
  if (!Array.isArray(data) || data.length < 2) return 0;
  const first = data[0]?.score ?? 0;
  const last = data[data.length - 1]?.score ?? 0;
  if (first <= 0) return 0;
  return Number((((last - first) / first) * 100).toFixed(1));
}

function QualityTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const score = payload[0]?.value;
  return (
    <div className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] shadow-card px-3 py-2 text-xs text-[var(--df-text)]">
      <p className="font-semibold">{label}</p>
      <p className="font-mono tabular-nums">
        Quality score: <strong>{score}/100</strong>
      </p>
    </div>
  );
}

/**
 * 7-day code quality line chart with dynamically calculated improvement percentage.
 */
export default function QualityChart({ data = [], loading = false }) {
  const improvement = computeImprovementPct(data);
  const sign = improvement >= 0 ? '+' : '';

  return (
    <Card
      title="Code Quality Overview"
      subtitle="Composite maintainability & test health over the last 7 days"
      actions={
        !loading ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/65 border border-accent/25 px-2.5 py-1 text-xs font-semibold text-text tabular-nums">
            <TrendingUp className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>
              {sign}
              {improvement}% improvement
            </span>
          </span>
        ) : null
      }
      className="h-full"
    >
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={100}
            minHeight={200}
            initialDimension={{ width: 480, height: 256 }}
          >
            <LineChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid stroke="var(--df-border)" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="day"
                stroke="var(--df-text-muted)"
                tick={{ fill: 'var(--df-text-muted)', fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                domain={[70, 100]}
                stroke="var(--df-text-muted)"
                tick={{ fill: 'var(--df-text-muted)', fontSize: 12 }}
                tickLine={false}
              />
              <Tooltip content={<QualityTooltip />} />
              <Line
                type="monotone"
                dataKey="score"
                name="Quality Score"
                stroke="var(--color-accent)"
                strokeWidth={3}
                dot={{
                  fill: 'var(--color-primary)',
                  stroke: 'var(--color-text)',
                  strokeWidth: 2,
                  r: 4,
                }}
                activeDot={{
                  r: 6,
                  fill: 'var(--color-accent)',
                  stroke: 'var(--color-text)',
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
