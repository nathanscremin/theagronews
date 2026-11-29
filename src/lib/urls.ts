export const SITE_URL = 'https://tan.agro.br';

function normalizeSlugSegment(slug: string): string {
  const clean = slug.trim().replace(/^\/+|\/+$/g, '');
  if (!clean || clean.includes('/')) {
    throw new Error(`Slug inválido para rota estática: "${slug}"`);
  }
  return clean;
}

export function getNewsUrl(slug: string): string {
  return `/noticia/${normalizeSlugSegment(slug)}/`;
}

export function getEditionUrl(slug: string): string {
  return `/noticias/${normalizeSlugSegment(slug)}/`;
}

export function getCategoryUrl(slug: string): string {
  return `/categorias/${normalizeSlugSegment(slug)}/`;
}

export function getCanonicalUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${cleanPath}`;
}
