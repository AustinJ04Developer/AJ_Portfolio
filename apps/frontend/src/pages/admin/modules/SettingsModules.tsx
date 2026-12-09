import { FormEvent, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { EnergyButton } from '@/animations/EnergyButton';

interface SettingField {
  key: string;
  label: string;
  defaultValue: string;
}

export function SettingsCategoryModule({
  category,
  fields,
}: {
  category: string;
  fields: SettingField[];
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.defaultValue]))
  );
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest<{ settingKey: string; settingValue: string }[]>(`/admin/settings?category=${category}`)
      .then((rows) => {
        if (rows.length > 0) {
          setValues((prev) => {
            const next = { ...prev };
            rows.forEach((r) => {
              next[r.settingKey] = r.settingValue;
            });
            return next;
          });
        }
      })
      .catch(() => setNotice('Sign in with Spring Boot running on :8080 to persist settings.'));
  }, [category]);

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = fields.map((f) => ({
        settingKey: f.key,
        settingValue: values[f.key] ?? f.defaultValue,
        category,
      }));
      await apiRequest('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
      setNotice(`${category} settings saved.`);
    } catch (err) {
      setNotice(`Save failed: ${(err as Error).message}`);
    }
  };

  return (
    <form onSubmit={onSave} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="block font-mono text-xs text-slate-300">{f.label}</label>
            <input
              type="text"
              value={values[f.key] ?? ''}
              onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-cyan-300">{notice}</span>
        <EnergyButton type="submit">
          <Save className="h-4 w-4" />
          Save {category}
        </EnergyButton>
      </div>
    </form>
  );
}

const DEFAULT_NAV = [
  { label: 'Home', targetAnchor: 'command-center', visible: true },
  { label: 'About', targetAnchor: 'about-universe', visible: true },
  { label: 'Skills', targetAnchor: 'technology-nexus', visible: true },
  { label: 'Journey', targetAnchor: 'experience-education', visible: true },
  { label: 'Projects', targetAnchor: 'project-dimension', visible: true },
  { label: 'Certificates', targetAnchor: 'certifications', visible: true },
  { label: 'Contact', targetAnchor: 'contact-portal', visible: true },
];

export function NavigationModule() {
  const [items, setItems] = useState(DEFAULT_NAV);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest<typeof DEFAULT_NAV>('/admin/navigation')
      .then((rows) => {
        if (rows.length > 0) setItems(rows);
      })
      .catch(() => setNotice('Sign in with Spring Boot running on :8080 to save navigation.'));
  }, []);

  const onSave = async () => {
    try {
      await apiRequest('/admin/navigation', { method: 'PUT', body: JSON.stringify(items) });
      setNotice('Navigation visibility saved.');
    } catch (err) {
      setNotice(`Save failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div
            key={item.targetAnchor}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2.5"
          >
            <div>
              <span className="text-sm font-medium text-slate-100">{item.label}</span>
              <span className="ml-2 font-mono text-xs text-slate-400">#{item.targetAnchor}</span>
            </div>
            <label className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
              <input
                type="checkbox"
                checked={item.visible}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, visible: e.target.checked } : row))
                  )
                }
              />
              Visible
            </label>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-cyan-300">{notice}</span>
        <EnergyButton type="button" onClick={onSave}>
          <Save className="h-4 w-4" />
          Save Navigation
        </EnergyButton>
      </div>
    </div>
  );
}
