import { Award, ExternalLink, FileCheck2 } from 'lucide-react';
import { CERTIFICATIONS_PLACEHOLDER } from '@/features/placeholderData';
import { HolographicPanel } from '@/animations/HolographicPanel';
import { CertificationItem } from '@/types/portfolio';

export function CertificationsSection({
  certifications = CERTIFICATIONS_PLACEHOLDER,
}: {
  certifications?: CertificationItem[];
}) {
  return (
    <section id="certifications" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
            05 // Certifications &amp; Credentials
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
            Verified Credentials &amp; Achievements
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {certifications.map((cert) => (
            <HolographicPanel key={cert.id} className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-200">
                    <Award className="h-3.5 w-3.5" />
                    {cert.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-slate-900/60 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    <FileCheck2 className="h-3 w-3 text-cyan-400" />
                    {cert.fileTypeLabel}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-semibold text-slate-100">
                  {cert.title}
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  {cert.issuingOrganization} · {cert.issueDate}
                </p>
                <p className="mt-2 font-mono text-xs text-slate-400">
                  Credential ID: {cert.credentialId}
                </p>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <a
                  href={cert.verificationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300 transition hover:text-cyan-200"
                >
                  Verify Credential
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </HolographicPanel>
          ))}
        </div>
      </div>
    </section>
  );
}
