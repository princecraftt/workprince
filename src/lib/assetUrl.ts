export function resolveAssetUrl(url: string | undefined, fallback = 'hero-prince.png'): string {
  const raw = (url || '').trim();
  const base = import.meta.env.BASE_URL || '/';
  if (!raw) return `${base}${fallback.replace(/^\/+/, '')}`;
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  if (raw.startsWith('/uploads/') || raw.startsWith('/api/')) return raw;
  if (base !== '/' && raw.startsWith(base)) return raw;
  return `${base}${raw.replace(/^\/+/, '')}`;
}
