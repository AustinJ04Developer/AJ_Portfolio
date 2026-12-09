import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExperienceStore } from '@/store/useExperienceStore';

/**
 * Secret keyboard shortcut (`Alt + Shift + A`) that transitions the owner
 * from the public portfolio directly to `/admin/login` without exposing any
 * public admin link in the navigation bar.
 */
export function useSecretAdminShortcut() {
  const navigate = useNavigate();
  const triggerTransition = useExperienceStore((s) => s.triggerTransition);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (isTyping) return;

      if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        triggerTransition(() => {
          navigate('/admin/login');
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, triggerTransition]);
}
