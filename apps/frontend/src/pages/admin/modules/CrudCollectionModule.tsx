import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { EnergyButton } from '@/animations/EnergyButton';

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'select' | 'checkbox';
  options?: { value: string; label: string }[];
}

interface CrudCollectionModuleProps {
  endpoint: string;
  titleField: string;
  subtitleField?: string;
  fields: FieldDef[];
  extraDefaults?: Record<string, unknown>;
}

export function CrudCollectionModule({
  endpoint,
  titleField,
  subtitleField,
  fields,
  extraDefaults = {},
}: CrudCollectionModuleProps) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState<Record<string, unknown>>({ status: 'PUBLISHED', ...extraDefaults });
  const [notice, setNotice] = useState('');

  const loadItems = useCallback(() => {
    apiRequest<Record<string, unknown>[]>(endpoint)
      .then(setItems)
      .catch(() => setNotice('Sign in with Spring Boot running on :8080 to manage records.'));
  }, [endpoint]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      await apiRequest(endpoint, { method: 'POST', body: JSON.stringify(form) });
      setForm({ status: 'PUBLISHED', ...extraDefaults });
      setNotice('Record created.');
      loadItems();
    } catch (err) {
      setNotice(`Create failed: ${(err as Error).message}`);
    }
  };

  const handleToggleStatus = async (item: Record<string, unknown>) => {
    const nextStatus = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await apiRequest(`${endpoint}/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...item, status: nextStatus }),
      });
      loadItems();
    } catch (err) {
      setNotice(`Update failed: ${(err as Error).message}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`${endpoint}/${id}`, { method: 'DELETE' });
      loadItems();
    } catch (err) {
      setNotice(`Delete failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="space-y-4 rounded-xl border border-white/10 bg-slate-950/40 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              <label className="block font-mono text-xs text-slate-300">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={2}
                  value={String(form[f.key] ?? '')}
                  onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3 py-2 text-sm text-slate-100"
                />
              ) : f.type === 'select' ? (
                <select
                  value={String(form[f.key] ?? '')}
                  onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3 py-2 text-sm text-slate-100"
                >
                  {(f.options ?? []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={String(form[f.key] ?? '')}
                  onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3 py-2 text-sm text-slate-100"
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-cyan-300">{notice}</span>
          <EnergyButton type="submit">
            <Plus className="h-4 w-4" />
            Add Entry
          </EnergyButton>
        </div>
      </form>

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={String(item.id)}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3"
          >
            <div>
              <p className="font-display text-sm font-semibold text-slate-100">
                {String(item[titleField] ?? '')}
              </p>
              {subtitleField && (
                <p className="font-mono text-xs text-slate-400">
                  {String(item[subtitleField] ?? '')}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleStatus(item)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                  item.status === 'PUBLISHED'
                    ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                    : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                }`}
              >
                {String(item.status ?? 'DRAFT')}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(String(item.id))}
                aria-label="Delete record"
                className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:border-fuchsia-400/50 hover:text-fuchsia-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
