import { AnimatedDialog } from '@/animations/AnimatedDialog';
import { PROFILE_PLACEHOLDER } from '@/features/placeholderData';
import { API_ORIGIN } from '@/services/api';
import { ProfilePlaceholder } from '@/types/portfolio';

interface ResumePreviewDialogProps {
  open: boolean;
  onClose: () => void;
  profile?: ProfilePlaceholder;
  resumeUrl?: string | null;
  resumeTitle?: string | null;
}

export function ResumePreviewDialog({
  open,
  onClose,
  profile = PROFILE_PLACEHOLDER,
  resumeUrl,
  resumeTitle,
}: ResumePreviewDialogProps) {
  return (
    <AnimatedDialog
      open={open}
      onClose={onClose}
      title={resumeTitle || 'Resume & Credentials Preview'}
      subtitle="DOCUMENTATION // RESUME"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4 text-sm text-slate-300">
        <div className="rounded-xl border border-cyan-400/20 bg-slate-900/60 p-4">
          <p className="font-display text-base font-semibold text-slate-100">
            {profile.displayName}
          </p>
          <p className="text-cyan-300">{profile.headline}</p>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {profile.locationPlaceholder}
          </p>
        </div>

        {resumeUrl ? (
          <div className="flex items-center justify-between rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-4">
            <span className="font-mono text-xs text-cyan-100">Active Resume PDF Ready</span>
            <a
              href={`${API_ORIGIN}${resumeUrl}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-4 py-2 font-mono text-xs text-cyan-100 hover:bg-cyan-500/30"
            >
              Download / View PDF
            </a>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 font-mono text-xs text-slate-400">
            Status: Upload a Resume PDF from Admin CMS → Resume to enable direct download.
          </div>
        )}
      </div>
    </AnimatedDialog>
  );
}
