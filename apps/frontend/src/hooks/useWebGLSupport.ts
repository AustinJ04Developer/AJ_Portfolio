import { useEffect, useState } from 'react';

/**
 * Detects whether WebGL rendering is available in the visitor's browser
 * so 3D scenes can gracefully fall back to a crisp 2D cosmic backdrop.
 */
export function useWebGLSupport(): boolean {
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setSupported(Boolean(gl));
    } catch {
      setSupported(false);
    }
  }, []);

  return supported;
}
