import { getCollection } from 'astro:content';
import type { NewsItem, Edition, Category } from '../types/content';

function assertUniqueCollectionEntries<T extends { id: string; slug: string }>(
  collectionName: string,
  items: Array<{ entryId: string; data: T }>
): T[] {
  const seenIds = new Map<string, string>();
  const seenSlugs = new Map<string, string>();

  return items.map(({ entryId, data }) => {
    const cleanId = data.id?.trim();
    const cleanSlug = data.slug?.trim().replace(/^\/+|\/+$/g, '');

    if (!cleanId) {
      throw new Error(`Coleção "${collectionName}" possui entrada "${entryId}" sem campo "id".`);
    }
    if (!cleanSlug || cleanSlug.includes('/')) {
      throw new Error(
        `Coleção "${collectionName}" possui entrada "${entryId}" (id="${cleanId}") com slug inválido: "${data.slug}".`
      );
    }

    const prevIdEntry = seenIds.get(cleanId);
    if (prevIdEntry) {
      throw new Error(
        `ID duplicado "${cleanId}" na coleção "${collectionName}": "${prevIdEntry}" e "${entryId}".`
      );
    }
    seenIds.set(cleanId, entryId);

    const prevSlugEntry = seenSlugs.get(cleanSlug);
    if (prevSlugEntry) {
      throw new Error(
        `Slug duplicado "${cleanSlug}" na coleção "${collectionName}": "${prevSlugEntry}" e "${entryId}".`
      );
    }
    seenSlugs.set(cleanSlug, entryId);

    return {
      ...data,
      id: cleanId,
      slug: cleanSlug,
    };
  });
}

export async function getAllNews(): Promise<NewsItem[]> {
  const newsEntries = await getCollection('news');
  const validated = assertUniqueCollectionEntries(
    'news',
    newsEntries.map((entry) => ({
      entryId: entry.id,
      data: entry.data as NewsItem,
    }))
  );
  return validated.sort(
    (a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
  );
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | undefined> {
  const normalized = slug.trim().replace(/^\/+|\/+$/g, '');
  const allNews = await getAllNews();
  return allNews.find((item) => item.slug === normalized);
}

export async function getNewsById(id: string): Promise<NewsItem | undefined> {
  const allNews = await getAllNews();
  return allNews.find((item) => item.id === id);
}

export async function getNewsByCategory(categorySlug: string): Promise<NewsItem[]> {
  const allNews = await getAllNews();
  return allNews.filter((item) => item.category.toLowerCase() === categorySlug.toLowerCase());
}

export async function getAllEditions(): Promise<Edition[]> {
  const editionEntries = await getCollection('editions');
  const validated = assertUniqueCollectionEntries(
    'editions',
    editionEntries.map((entry) => ({
      entryId: entry.id,
      data: entry.data as Edition,
    }))
  );
  return validated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getEditionBySlug(slug: string): Promise<Edition | undefined> {
  const normalized = slug.trim().replace(/^\/+|\/+$/g, '');
  const allEditions = await getAllEditions();
  return allEditions.find((item) => item.slug === normalized);
}

export async function getLatestEdition(): Promise<Edition | undefined> {
  const editions = await getAllEditions();
  return editions[0];
}

export async function getAllCategories(): Promise<Category[]> {
  const categoryEntries = await getCollection('categories');
  return assertUniqueCollectionEntries(
    'categories',
    categoryEntries.map((entry) => ({
      entryId: entry.id,
      data: entry.data as Category,
    }))
  );
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const categories = await getAllCategories();
  return categories.find((cat) => cat.slug.toLowerCase() === slug.toLowerCase());
}

export async function getRelatedNews(newsId: string, limit: number = 3): Promise<NewsItem[]> {
  const allNews = await getAllNews();
  const current = allNews.find((item) => item.id === newsId);
  if (!current) return [];

  if (current.related_news && current.related_news.length > 0) {
    const explicitRelated = allNews.filter((item) => current.related_news?.includes(item.id));
    if (explicitRelated.length > 0) return explicitRelated.slice(0, limit);
  }

  return allNews
    .filter((item) => item.id !== newsId && item.category === current.category)
    .slice(0, limit);
}
