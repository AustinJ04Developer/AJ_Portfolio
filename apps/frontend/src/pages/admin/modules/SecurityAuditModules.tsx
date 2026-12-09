import { useEffect, useState } from 'react';
import { apiRequest } from '@/services/api';

export function AdminUsersModule() {
  const [users, setUsers] = useState<{ id: string; email: string; displayName: string; active: boolean }[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<typeof users>('/admin/users')
      .then(setUsers)
      .catch(() => setError('Sign in with Spring Boot running on :8080 to view admin users.'));
  }, []);

  if (error) return <p className="font-mono text-xs text-amber-300">{error}</p>;

  return (
    <div className="space-y-2">
      {users.map((u) => (
        <div
          key={u.id}
          className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm"
        >
          <div>
            <p className="font-semibold text-slate-100">{u.displayName}</p>
            <p className="font-mono text-xs text-cyan-300">{u.email}</p>
          </div>
          <span className="font-mono text-xs text-slate-300">
            {u.active ? 'ROLE_SUPER_ADMIN · ACTIVE' : 'DISABLED'}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ActivityLogsModule() {
  const [logs, setLogs] = useState<
    { id: string; action: string; entityType: string; details: string; createdAt: string }[]
  >([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<typeof logs>('/admin/activity-logs')
      .then(setLogs)
      .catch(() => setError('Sign in with Spring Boot running on :8080 to view activity logs.'));
  }, []);

  if (error) return <p className="font-mono text-xs text-amber-300">{error}</p>;

  return (
    <div className="space-y-2">
      {logs.length === 0 ? (
        <p className="text-sm text-slate-400">No audit logs recorded yet.</p>
      ) : (
        logs.map((log) => (
          <div
            key={log.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2.5 text-xs"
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
  );
}
