import type { MetadataRoute } from "next";
import { getDocs, getSectionDocs, getSidebar } from "@/lib/docs";
import { absoluteUrl } from "@/lib/site";

/** Most recent modification time, or undefined when there is nothing to date. */
function latest(dates: Date[]): Date | undefined {
  if (dates.length === 0) return undefined;
  return dates.reduce((a, b) => (b > a ? b : a));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = getDocs();
  // Dates in the sitemap describe the pages the sitemap actually lists, so
  // derive them from indexable docs only — placeholder files change whenever
  // they are regenerated and would otherwise move every date with them.
  const indexableDocs = docs.filter((doc) => doc.indexable);
  const sidebar = getSidebar();

  const entries: MetadataRoute.Sitemap = [
    {
      // The homepage is a stable landing page; no content-derived date applies,
      // so leave lastModified off rather than assert a misleading one.
      url: absoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      // The index lists every section, so it changes whenever any listed
      // (indexable) doc changes.
      url: absoluteUrl("/docs"),
      lastModified: latest(indexableDocs.map((doc) => doc.lastModified)),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  // Section hub pages, but only once the section has real content. Their
  // lastModified tracks the indexable docs they list.
  for (const section of sidebar) {
    const sectionDocs = getSectionDocs(section.slug).filter(
      (doc) => doc.indexable,
    );
    if (sectionDocs.length === 0) continue;
    entries.push({
      url: absoluteUrl(`/docs/${section.slug}`),
      lastModified: latest(sectionDocs.map((doc) => doc.lastModified)),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  // Canonical, indexable documentation pages only. Placeholder pages are
  // noindexed, so they are deliberately excluded.
  for (const doc of docs) {
    if (!doc.indexable) continue;
    entries.push({
      url: absoluteUrl(`/docs/${doc.slug.join("/")}`),
      lastModified: doc.lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return entries;
}
