type MetaEntry = { title?: string; name?: string; property?: string; content?: string };
export function completePageMeta(
  entries: MetaEntry[],
  fallbackTitle: string,
  fallbackDescription: string,
): MetaEntry[] {
  const title = entries.find((m) => m.title)?.title ?? fallbackTitle;
  const description = entries.find((m) => m.name === "description")?.content ?? fallbackDescription;
  const defaults: MetaEntry[] = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
  return [
    ...entries,
    ...defaults.filter(
      (d) =>
        !entries.some((e) =>
          d.title ? Boolean(e.title) : d.name ? e.name === d.name : e.property === d.property,
        ),
    ),
  ];
}

