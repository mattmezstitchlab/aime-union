import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { useAuth } from '../contexts/AuthContext';

type Props = ImgHTMLAttributes<HTMLImageElement> & { src: string };
const PRIVATE_MEDIA = /^\/api\/media\?id=[1-9][0-9]*$/;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

export default function PrivateMediaImage({ src, alt = '', className, ...rest }: Props) {
  const { session } = useAuth();
  const token = session?.access_token;
  const isPrivate = PRIVATE_MEDIA.test(src);
  const [resolved, setResolved] = useState<{ source: string; token: string; url: string } | null>(null);
  const [failed, setFailed] = useState<{ source: string; token: string } | null>(null);

  useEffect(() => {
    if (!isPrivate || !token) return;
    const controller = new AbortController();
    let objectUrl: string | undefined;
    (async () => {
      try {
        const response = await fetch(src, {
          headers: { Authorization: 'Bearer ' + token },
          credentials: 'same-origin',
          cache: 'no-store',
          redirect: 'error',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Image inaccessible');
        const blob = await response.blob();
        if (!IMAGE_TYPES.has(blob.type) || !blob.size || blob.size > 6 * 1024 * 1024) throw new Error('Image invalide');
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setResolved({ source: src, token, url: objectUrl });
      } catch {
        if (!controller.signal.aborted) setFailed({ source: src, token });
      }
    })();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, isPrivate, token]);

  if (!isPrivate) return <img {...rest} src={src} alt={alt} className={className} />;
  if (token && resolved?.source === src && resolved.token === token) {
    return <img {...rest} src={resolved.url} alt={alt} className={className} />;
  }
  const unavailable = !token || (failed?.source === src && failed.token === token);
  return <span className={className} role="img" aria-label={unavailable ? 'Image privée indisponible' : 'Chargement de l’image'} />;
}
