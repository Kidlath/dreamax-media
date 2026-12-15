module.exports = class {
  data() { return { permalink: "/search.json", eleventyExcludeFromCollections: true }; }
  render(data) {
    const c = data.collections;
    const art = (c.posts || []).map((p) => ({ t: p.data.title, s: p.data.summary || "", u: p.url, k: "article", c: "Makala · " + (p.data.category || "") }));
    const short = (c.shortStories || []).map((p) => ({ t: p.data.title, s: p.data.summary || "", u: p.url, k: "story", c: "Hadithi · " + (p.data.genre || "") }));
    const novels = (c.novels || []).map((n) => ({ t: n.name, s: n.summary || "", u: "/novels/" + n.slug + "/", k: "story", c: "Riwaya · " + (n.genre || "") }));
    return JSON.stringify([...art, ...short, ...novels]);
  }
};
