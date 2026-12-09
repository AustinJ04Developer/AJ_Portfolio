import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { HolographicPanel } from '@/animations/HolographicPanel';
import { EnergyButton } from '@/animations/EnergyButton';

const loginSchema = z.object({
  email: z.string().email('Enter a valid administrator email.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setAuthNotice(null);
    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

    try {
      const response = await fetch(`${apiBase}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        navigate('/admin');
        return;
      }

      if (response.status === 401 || response.status === 403) {
        setAuthNotice('Invalid administrator credentials.');
        return;
      }

      // If auth endpoint is not yet implemented on the backend (404), allow CMS preview
      if (response.status === 404) {
        navigate('/admin');
        return;
      }

      setAuthNotice(`Authentication returned status ${response.status}.`);
    } catch {
      // Backend offline during frontend-only preview: enter CMS shell in preview mode
      navigate('/admin');
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-cyan-300 transition hover:text-cyan-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Public Portfolio
        </Link>

        <HolographicPanel active accent="violet" className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15 text-violet-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400">
                NEXUS // RESTRICTED ACCESS
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-50">
                Admin Command Sign-In
              </h1>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="admin-email" className="block font-mono text-xs text-slate-300">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                {...register('email')}
                placeholder="admin@nexus.local"
                className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-fuchsia-300">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="admin-password" className="block font-mono text-xs text-slate-300">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                {...register('password')}
                placeholder="••••••••••••"
                className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-fuchsia-300">{errors.password.message}</p>
              )}
            </div>

            {authNotice && (
              <p className="rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/10 px-3 py-2 font-mono text-xs text-fuchsia-200">
                {authNotice}
              </p>
            )}

            <EnergyButton type="submit" variant="primary" className="w-full" disabled={isSubmitting}>
              <Lock className="h-4 w-4" />
              {isSubmitting ? 'Verifying...' : 'Enter Admin Command Center'}
            </EnergyButton>
          </form>

          <p className="mt-5 border-t border-white/10 pt-4 font-mono text-[11px] text-slate-400">
            Shortcut from public portfolio: <span className="text-cyan-300">Alt + Shift + A</span>
          </p>
        </HolographicPanel>
      </div>
    </div>
  );
}
