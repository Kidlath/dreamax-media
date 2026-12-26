module.exports = class {
  data() { return { permalink: "/sitemap.xml", eleventyExcludeFromCollections: true }; }
  render(data) {
    const base = "https://dreamaxmediatz.com";
    const c = data.collections;
    const items = [
      ...["/", "/about/", "/contact/", "/privacy/", "/stories/"].map((u) => ({ u })),
      ...(c.posts || []).map((p) => ({ u: p.url, d: p.date })),
      ...(c.stories || []).map((p) => ({ u: p.url, d: p.date })),
      ...(c.novels || []).map((n) => ({ u: "/novels/" + n.slug + "/", d: n.date })),
    ];
    const esc = (s) => s.replace(/&/g, "&amp;");
    const rows = items.map((i) =>
      "<url><loc>" + esc(base + i.u) + "</loc>" +
      (i.d ? "<lastmod>" + new Date(i.d).toISOString().slice(0, 10) + "</lastmod>" : "") + "</url>"
    ).join("");
    return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + rows + "</urlset>";
  }
};
