import { AlertCircle, AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, Skeleton } from '../common';

const SEVERITY_META = {
  Critical: { color: 'var(--color-accent)', icon: AlertCircle },
  High: { color: 'var(--color-primary)', icon: ShieldAlert },
  Medium: { color: 'var(--color-surface)', icon: AlertTriangle },
  Low: { color: 'var(--color-text)', icon: Info },
};

function SecurityTooltip({ active, payload, total }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;

  return (
    <div className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] shadow-card px-3 py-2 text-xs text-[var(--df-text)]">
      <p className="font-semibold">{item.name} severity</p>
      <p className="font-mono tabular-nums">
        {item.count} open ({pct}%)
      </p>
    </div>
  );
}

/**
 * Recharts bar distribution + accessible icon legend of unresolved security vulnerabilities.
 */
export default function SecurityChart({ data = [], loading = false }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card
      title="Vulnerability Distribution"
      subtitle={`${total} unresolved ${total === 1 ? 'alert' : 'alerts'} across monitored repositories`}
      className="h-full"
    >
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={100}
              minHeight={180}
              initialDimension={{ width: 420, height: 224 }}
            >
              <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="var(--df-border)" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="var(--df-text-muted)"
                  tick={{ fill: 'var(--df-text-muted)', fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="var(--df-text-muted)"
                  tick={{ fill: 'var(--df-text-muted)', fontSize: 12 }}
                  tickLine={false}
                />
                <Tooltip content={<SecurityTooltip total={total} />} />
                <Bar dataKey="count" name="Open Alerts" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {data.map((entry) => {
                    const meta = SEVERITY_META[entry.name] || SEVERITY_META.Low;
                    return (
                      <Cell
                        key={entry.name}
                        fill={meta.color}
                        stroke="var(--df-text)"
                        strokeWidth={1.5}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ul
            aria-label="Vulnerability severity breakdown"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {data.map((item) => {
              const meta = SEVERITY_META[item.name] || SEVERITY_META.Low;
              const Icon = meta.icon;
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;

              return (
                <li
                  key={item.name}
                  className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border-subtle)] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 rounded-sm border border-[var(--df-border)] shrink-0"
                      style={{ backgroundColor: meta.color }}
                    />
                    <Icon className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
                    <span className="font-semibold text-[var(--df-text)] truncate">{item.name}</span>
                  </span>
                  <span className="font-mono text-[var(--df-text-muted)] tabular-nums shrink-0">
                    {item.count} ({pct}%)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}
