export async function suggest(c) {
  const q = c.req.query("q") ?? "";
  if (!q) return c.body("aw fuck", 400);

  // const url = "https://duckduckgo.com/ac/?q=" + q + "&type=list"
  // const curl = "https://kagi.com/api/autosuggest?q=" + q;
  const url = `https://google.com/complete/search?client=firefox&q=${
    encodeURIComponent(q)
  }`;
  const res = await fetch(url);
  const data = await res.json();

  return c.json(data);
}
