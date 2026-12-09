import { useEffect, useState } from 'react';
import { apiRequest } from '@/services/api';

interface DashboardData {
  stats: Record<string, number>;
  recentActivity: {
    id: string;
    action: string;
    entityType: string;
    details: string;
    createdAt: string;
  }[];
}

export function DashboardModule() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<DashboardData>('/admin/dashboard')
      .then(setData)
      .catch(() => setError('Sign in with Spring Boot running on :8080 to load live analytics.'));
  }, []);

  if (error) {
    return <p className="font-mono text-xs text-amber-300">{error}</p>;
  }

  if (!data) {
    return <p className="font-mono text-xs text-slate-400">Loading analytics...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Object.entries(data.stats).map(([key, count]) => (
          <div key={key} className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              {key}
            </span>
            <p className="mt-1 font-display text-2xl font-bold text-cyan-300">{count}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-400">
          Recent Admin Activity
        </h3>
        <div className="space-y-2">
          {data.recentActivity.length === 0 ? (
            <p className="text-sm text-slate-400">No activity recorded yet.</p>
          ) : (
            data.recentActivity.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/40 px-4 py-2.5 text-xs"
              >
                <span className="font-mono text-cyan-300">{log.action}</span>
                <span className="text-slate-300">{log.details}</span>
                <span className="font-mono text-slate-500">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
