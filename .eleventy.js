module.exports = function (eleventyConfig) {
  ["src/css", "src/js", "src/images", "src/admin/config.yml", "src/ads.txt"].forEach((p) => eleventyConfig.addPassthroughCopy(p));
  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  );
  const byChapter = (a, b) => (a.data.chapter || 0) - (b.data.chapter || 0);
  eleventyConfig.addFilter("related", (items, url, category, n, novel) => {
    const seen = new Set();
    const pool = (items || [])
      .filter((i) => i.url !== url && !(novel && i.data.novel === novel))
      .reverse().sort(byChapter)
      .filter((i) => { const k = i.data.novel || i.url; if (seen.has(k)) return false; seen.add(k); return true; });
    return [...pool.filter((i) => i.data.category === category), ...pool.filter((i) => i.data.category !== category)].slice(0, n);
  });
  eleventyConfig.addFilter("chapterNav", (items, novel, url) => {
    const list = (items || []).filter((i) => i.data.novel === novel).sort(byChapter);
    const at = list.findIndex((i) => i.url === url);
    return { prev: list[at - 1] || null, next: list[at + 1] || null };
  });
  eleventyConfig.addCollection("shortStories", (api) =>
    api.getFilteredByTag("stories").filter((s) => !s.data.novel).reverse()
  );
  eleventyConfig.addCollection("novels", (api) => {
    const slugify = eleventyConfig.getFilter("slugify");
    const groups = {};
    api.getFilteredByTag("stories").forEach((s) => {
      if (s.data.novel) (groups[s.data.novel] = groups[s.data.novel] || []).push(s);
    });
    return Object.keys(groups).map((name) => {
      const chapters = groups[name].sort(byChapter);
      const first = chapters[0];
      return { name, slug: slugify(name), chapters, count: chapters.length, genre: first.data.genre,
        image: first.data.image, summary: first.data.summary, date: chapters[chapters.length - 1].date };
    }).sort((a, b) => b.date - a.date);
  });
  return { dir: { input: "src", output: "_site" } };
};
