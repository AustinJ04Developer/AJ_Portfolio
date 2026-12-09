import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { FileUp, Trash2 } from 'lucide-react';
import { API_ORIGIN, apiRequest } from '@/services/api';
import { EnergyButton } from '@/animations/EnergyButton';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB (matches spring.servlet.multipart.max-file-size)
const MAX_UPLOAD_LABEL = '10 MB';

interface MediaItem {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

interface ResumeItem {
  id: string;
  title: string;
  mediaAssetId: string | null;
  active: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibraryModule() {
  const [assets, setAssets] = useState<MediaItem[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    apiRequest<MediaItem[]>('/admin/media')
      .then(setAssets)
      .catch(() => setNotice('Sign in with Spring Boot running on :8080 to manage media.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (selected && selected.size > MAX_UPLOAD_BYTES) {
      setFile(null);
      setNotice(`File too large (${formatBytes(selected.size)}). Maximum allowed size is ${MAX_UPLOAD_LABEL}.`);
      return;
    }
    setNotice('');
    setFile(selected);
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      await apiRequest('/admin/media/upload', { method: 'POST', body: formData });
      setFile(null);
      setNotice('File uploaded to storage.');
      load();
    } catch (err) {
      setNotice(`Upload failed: ${(err as Error).message}`);
    }
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/admin/media/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleUpload} className="space-y-3 rounded-xl border border-white/10 bg-slate-950/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="font-mono text-xs text-slate-200">
            Select Media Asset
          </label>
          <span className="font-mono text-[11px] text-[#93C5FD]">
            Max file size: {MAX_UPLOAD_LABEL} • Formats: PNG, JPG, WEBP, SVG, PDF
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,image/*,application/pdf"
            onChange={handleFileChange}
            className="text-xs text-slate-300 file:mr-3 file:rounded-lg file:border file:border-[#E07048]/45 file:bg-[#E07048]/15 file:px-3 file:py-1.5 file:font-mono file:text-xs file:text-[#F3EFE6]"
          />
          <EnergyButton type="submit" disabled={!file}>
            <FileUp className="h-4 w-4" />
            Upload Asset
          </EnergyButton>
        </div>

        {file && (
          <p className="font-mono text-[11px] text-slate-400">
            Selected: {file.name} ({formatBytes(file.size)})
          </p>
        )}
        {notice && <p className="font-mono text-xs text-[#F0906A]">{notice}</p>}
      </form>

      <div className="space-y-2">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3"
          >
            <div>
              <a
                href={`${API_ORIGIN}/api/v1/public/media/${asset.id}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs text-[#93C5FD] hover:underline"
              >
                {asset.fileName}
              </a>
              <p className="font-mono text-[11px] text-slate-400">
                {asset.mimeType} · {formatBytes(asset.sizeBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(asset.id)}
              className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-[#F0906A]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResumeModule() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [title, setTitle] = useState('Primary Resume PDF');
  const [file, setFile] = useState<File | null>(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    apiRequest<ResumeItem[]>('/admin/resume')
      .then(setResumes)
      .catch(() => setNotice('Sign in with Spring Boot running on :8080 to manage resumes.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (selected && selected.size > MAX_UPLOAD_BYTES) {
      setFile(null);
      setNotice(`Resume too large (${formatBytes(selected.size)}). Maximum allowed size is ${MAX_UPLOAD_LABEL}.`);
      return;
    }
    setNotice('');
    setFile(selected);
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    try {
      await apiRequest('/admin/resume', { method: 'POST', body: formData });
      setFile(null);
      setNotice('Active resume updated.');
      load();
    } catch (err) {
      setNotice(`Upload failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleUpload} className="space-y-4 rounded-xl border border-white/10 bg-slate-950/40 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs text-slate-300">Resume Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3 py-2 text-sm text-slate-100"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <label className="block font-mono text-xs text-slate-300">PDF File</label>
              <span className="font-mono text-[10px] text-[#93C5FD]">
                Max: {MAX_UPLOAD_LABEL} (.pdf only)
              </span>
            </div>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="mt-1.5 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border file:border-[#E07048]/45 file:bg-[#E07048]/15 file:px-3 file:py-1 file:font-mono file:text-xs file:text-[#F3EFE6]"
            />
            {file && (
              <p className="mt-1 font-mono text-[11px] text-slate-400">
                Selected: {file.name} ({formatBytes(file.size)})
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-[#F0906A]">{notice}</span>
          <EnergyButton type="submit" disabled={!file}>
            <FileUp className="h-4 w-4" />
            Upload &amp; Activate Resume
          </EnergyButton>
        </div>
      </form>

      <div className="space-y-2">
        {resumes.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm"
          >
            <span className="text-slate-100">{r.title}</span>
            <span className="font-mono text-xs text-[#93C5FD]">
              {r.active ? 'ACTIVE' : 'ARCHIVED'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
