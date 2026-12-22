import { DOC_CATEGORIES, DOC_PAGES, type DocPage } from "./data";

export interface CategorySummary {
  id: string;
  name: string;
  description: string;
  documentCount: number;
  documents: Array<{
    slug: string;
    title: string;
    summary: string;
  }>;
}

export interface SearchResultItem {
  slug: string;
  category: string;
  categoryName: string;
  title: string;
  summary: string;
  score: number;
  snippet: string;
  headings: string[];
}

const categoryNameMap = new Map(DOC_CATEGORIES.map((c) => [c.id, c.name]));

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

function buildSnippet(page: DocPage, tokens: string[]): string {
  const plain = page.content.replace(/```[\s\S]*?```/g, " ").replace(/[#*`]/g, "");
  const lower = plain.toLowerCase();

  let matchIndex = -1;
  for (const token of tokens) {
    const idx = lower.indexOf(token);
    if (idx !== -1 && (matchIndex === -1 || idx < matchIndex)) {
      matchIndex = idx;
    }
  }

  if (matchIndex === -1) {
    return page.summary;
  }

  const start = Math.max(0, matchIndex - 60);
  const end = Math.min(plain.length, matchIndex + 160);
  const raw = plain.slice(start, end).replace(/\s+/g, " ").trim();
  const prefix = start > 0 ? "…" : "";
  const suffix = end < plain.length ? "…" : "";
  return `${prefix}${raw}${suffix}`;
}

export function listDocCategories(): CategorySummary[] {
  return DOC_CATEGORIES.map((category) => {
    const docs = DOC_PAGES.filter((page) => page.category === category.id);
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      documentCount: docs.length,
      documents: docs.map((doc) => ({
        slug: doc.slug,
        title: doc.title,
        summary: doc.summary,
      })),
    };
  });
}

export function getDocBySlug(slug: string): (DocPage & { categoryName: string }) | null {
  const normalized = slug.trim().toLowerCase();
  const doc = DOC_PAGES.find((page) => page.slug === normalized);
  if (!doc) return null;
  return {
    ...doc,
    categoryName: categoryNameMap.get(doc.category) ?? doc.category,
  };
}

export function searchDocs(params: {
  query: string;
  category?: string;
  limit?: number;
}): SearchResultItem[] {
  const query = params.query.trim();
  const limit = Math.min(Math.max(params.limit ?? 5, 1), 10);
  const categoryFilter = params.category?.trim().toLowerCase();

  const pool = categoryFilter
    ? DOC_PAGES.filter((p) => p.category === categoryFilter)
    : DOC_PAGES;

  if (!query) {
    return pool.slice(0, limit).map((page) => ({
      slug: page.slug,
      category: page.category,
      categoryName: categoryNameMap.get(page.category) ?? page.category,
      title: page.title,
      summary: page.summary,
      score: 0,
      snippet: page.summary,
      headings: page.headings,
    }));
  }

  const phrase = query.toLowerCase();
  const tokens = tokenize(query);

  const scored: SearchResultItem[] = [];

  for (const page of pool) {
    const titleLower = page.title.toLowerCase();
    const summaryLower = page.summary.toLowerCase();
    const tagsLower = page.tags.join(" ").toLowerCase();
    const headingsLower = page.headings.join(" ").toLowerCase();
    const bodyLower = page.content.toLowerCase();

    let score = 0;

    if (titleLower.includes(phrase)) score += 12;
    if (summaryLower.includes(phrase)) score += 6;
    if (tagsLower.includes(phrase)) score += 6;
    if (bodyLower.includes(phrase)) score += 4;

    for (const token of tokens) {
      if (titleLower.includes(token)) score += 5;
      if (tagsLower.includes(token)) score += 4;
      if (headingsLower.includes(token)) score += 3;
      if (summaryLower.includes(token)) score += 2;
      if (bodyLower.includes(token)) score += 1;
    }

    if (score > 0) {
      scored.push({
        slug: page.slug,
        category: page.category,
        categoryName: categoryNameMap.get(page.category) ?? page.category,
        title: page.title,
        summary: page.summary,
        score,
        snippet: buildSnippet(page, tokens),
        headings: page.headings,
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
