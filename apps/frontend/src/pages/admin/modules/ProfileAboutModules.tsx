import { FormEvent, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { EnergyButton } from '@/animations/EnergyButton';

export function ProfileModule() {
  const [form, setForm] = useState({
    displayName: '',
    headline: '',
    tagline: '',
    shortBio: '',
    locationLabel: '',
    availabilityStatus: '',
    githubUrl: '',
    linkedinUrl: '',
    status: 'PUBLISHED',
  });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest<typeof form>('/admin/profile')
      .then((res) => setForm((prev) => ({ ...prev, ...res })))
      .catch(() => setNotice('Connect to Spring Boot (:8080) to load/save profile.'));
  }, []);

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      await apiRequest('/admin/profile', { method: 'PUT', body: JSON.stringify(form) });
      setNotice('Profile saved and audit logged.');
    } catch (err) {
      setNotice(`Save failed: ${(err as Error).message}`);
    }
  };

  return (
    <form onSubmit={onSave} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {(
          [
            ['displayName', 'Display Name'],
            ['headline', 'Professional Headline'],
            ['tagline', 'Tagline'],
            ['locationLabel', 'Location'],
            ['availabilityStatus', 'Availability Status'],
            ['githubUrl', 'GitHub URL'],
            ['linkedinUrl', 'LinkedIn URL'],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <label className="block font-mono text-xs text-slate-300">{label}</label>
            <input
              type="text"
              value={form[key] ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        ))}

        <div>
          <label className="block font-mono text-xs text-slate-300">Publication Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            <option value="PUBLISHED">PUBLISHED</option>
            <option value="DRAFT">DRAFT</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block font-mono text-xs text-slate-300">Short Bio</label>
        <textarea
          rows={3}
          value={form.shortBio ?? ''}
          onChange={(e) => setForm((prev) => ({ ...prev, shortBio: e.target.value }))}
          className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-xs text-cyan-300">{notice}</span>
        <EnergyButton type="submit">
          <Save className="h-4 w-4" />
          Save Profile
        </EnergyButton>
      </div>
    </form>
  );
}

export function AboutModule() {
  const [sectionKey, setSectionKey] = useState('biography');
  const [title, setTitle] = useState('Biography');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('PUBLISHED');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest<{ sectionKey: string; title: string; content: string; status: string }[]>('/admin/about')
      .then((rows) => {
        const match = rows.find((r) => r.sectionKey === sectionKey);
        if (match) {
          setTitle(match.title);
          setContent(match.content);
          setStatus(match.status);
        } else {
          setContent('');
        }
      })
      .catch(() => setNotice('Connect to Spring Boot (:8080) to edit About sections.'));
  }, [sectionKey]);

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/about', {
        method: 'PUT',
        body: JSON.stringify({ sectionKey, title, content, status }),
      });
      setNotice(`Saved "${sectionKey}" section.`);
    } catch (err) {
      setNotice(`Save failed: ${(err as Error).message}`);
    }
  };

  return (
    <form onSubmit={onSave} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block font-mono text-xs text-slate-300">Section Key</label>
          <select
            value={sectionKey}
            onChange={(e) => setSectionKey(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100"
          >
            <option value="biography">biography</option>
            <option value="careerObjectives">careerObjectives</option>
            <option value="journeySummary">journeySummary</option>
          </select>
        </div>
        <div>
          <label className="block font-mono text-xs text-slate-300">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="block font-mono text-xs text-slate-300">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100"
          >
            <option value="PUBLISHED">PUBLISHED</option>
            <option value="DRAFT">DRAFT</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block font-mono text-xs text-slate-300">Content</label>
        <textarea
          rows={5}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100"
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-cyan-300">{notice}</span>
        <EnergyButton type="submit">
          <Save className="h-4 w-4" />
          Save About Section
        </EnergyButton>
      </div>
    </form>
  );
}
