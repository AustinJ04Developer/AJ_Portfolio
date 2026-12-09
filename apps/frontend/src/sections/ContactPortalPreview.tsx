import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Send } from 'lucide-react';
import { HolographicPanel } from '@/animations/HolographicPanel';
import { EnergyButton } from '@/animations/EnergyButton';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your name (min 2 characters).'),
  email: z.string().email('Please enter a valid email address.'),
  subject: z.string().min(3, 'Please enter a subject (min 3 characters).'),
  message: z.string().min(10, 'Message must be at least 10 characters.'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPortalPreview() {
  const [submitted, setSubmitted] = useState(false);
  const [submitNote, setSubmitNote] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';
    try {
      const response = await fetch(`${apiBase}/public/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      setSubmitNote('Message persisted in PostgreSQL via Spring Boot API.');
    } catch {
      setSubmitNote('Validated locally (start Spring Boot API on :8080 for database persistence).');
    }
    setSubmitted(true);
    reset();
  };

  return (
    <section id="contact-portal" className="relative py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
            04 // Contact Portal
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
            Establish Transmission
          </h2>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            Client-validated contact portal (will connect directly to Spring Boot persistence in
            Phase 4).
          </p>
        </div>

        <HolographicPanel className="p-6 sm:p-8">
          {submitted ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-cyan-400" />
              <h3 className="mt-4 font-display text-xl font-semibold text-slate-100">
                Transmission Validated
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {submitNote}
              </p>
              <div className="mt-6">
                <EnergyButton variant="secondary" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </EnergyButton>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block font-mono text-xs text-slate-300">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    {...register('name')}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-fuchsia-300">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block font-mono text-xs text-slate-300">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    {...register('email')}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-fuchsia-300">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block font-mono text-xs text-slate-300">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  {...register('subject')}
                  placeholder="Collaboration or inquiry"
                  className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                {errors.subject && (
                  <p className="mt-1 text-xs text-fuchsia-300">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="block font-mono text-xs text-slate-300">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  {...register('message')}
                  placeholder="Share details about your project or opportunity..."
                  className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-fuchsia-300">{errors.message.message}</p>
                )}
              </div>

              <div className="flex justify-end">
                <EnergyButton type="submit" disabled={isSubmitting}>
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'Transmitting...' : 'Send Transmission'}
                </EnergyButton>
              </div>
            </form>
          )}
        </HolographicPanel>
      </div>
    </section>
  );
}
