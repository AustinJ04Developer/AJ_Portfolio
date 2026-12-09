import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export function MessagesModule() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    apiRequest<ContactMessage[]>('/admin/messages')
      .then(setMessages)
      .catch(() => setNotice('Sign in with Spring Boot running on :8080 to view messages.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id: string, status: string) => {
    await apiRequest(`/admin/messages/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    load();
  };

  const remove = async (id: string) => {
    await apiRequest(`/admin/messages/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-4">
      {notice && <p className="font-mono text-xs text-amber-300">{notice}</p>}
      {messages.length === 0 ? (
        <p className="text-sm text-slate-400">No contact messages yet.</p>
      ) : (
        messages.map((m) => (
          <div key={m.id} className="space-y-3 rounded-xl border border-white/10 bg-slate-950/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="font-display text-base font-semibold text-slate-100">{m.subject}</h4>
                <p className="font-mono text-xs text-cyan-300">
                  {m.senderName} &lt;{m.senderEmail}&gt;
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={m.status}
                  onChange={(e) => setStatus(m.id, e.target.value)}
                  className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-200"
                >
                  <option value="NEW">NEW</option>
                  <option value="READ">READ</option>
                  <option value="REPLIED">REPLIED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
                <button
                  type="button"
                  onClick={() => remove(m.id)}
                  className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-fuchsia-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">{m.message}</p>
          </div>
        ))
      )}
    </div>
  );
}
