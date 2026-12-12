import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, Skeleton } from '../common';

const PALETTE_SLICE_COLORS = [
  'var(--color-accent)',
  'var(--color-primary)',
  'var(--color-text)',
  'var(--color-surface)',
];

function IssueTooltip({ active, payload, total }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;

  return (
    <div className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] shadow-card px-3 py-2 text-xs text-[var(--df-text)]">
      <p className="font-semibold">{item.name}</p>
      <p className="font-mono tabular-nums">
        {item.count} issues ({pct}%)
      </p>
    </div>
  );
}

/**
 * Pie/donut distribution chart for Bugs, Code Smells, Vulnerabilities, and Performance Issues.
 */
export default function IssueChart({ data = [], loading = false }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card
      title="Issues Distribution"
      subtitle={`${total} active findings across connected repositories`}
      className="h-full"
    >
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="h-64 w-full sm:w-56 min-w-0 shrink-0">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={100}
              minHeight={200}
              initialDimension={{ width: 224, height: 256 }}
            >
              <PieChart>
                <Pie
                  data={data}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={76}
                  paddingAngle={2}
                  label={({ value }) => value}
                  labelLine={false}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={PALETTE_SLICE_COLORS[index % PALETTE_SLICE_COLORS.length]}
                      stroke="var(--df-bg)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<IssueTooltip total={total} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul aria-label="Issues distribution legend" className="flex-1 w-full flex flex-col gap-2.5">
            {data.map((item, index) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              const swatch = PALETTE_SLICE_COLORS[index % PALETTE_SLICE_COLORS.length];
              return (
                <li
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="inline-block h-3 w-3 rounded-sm border border-[var(--df-border)] shrink-0"
                      style={{ backgroundColor: swatch }}
                    />
                    <span className="text-[var(--df-text)] truncate">{item.name}</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--df-text-muted)] tabular-nums shrink-0">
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
