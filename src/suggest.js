export async function suggest(c) {
  const q = c.req.query("q") ?? "";

  if (!q) return c.body("aw fuck");

  const url = `https://google.com/complete/search?client=firefox&q=${encodeURIComponent(q)}`;
  const res = await fetch(url);
  const data = (await res.json())[1];

  return c.json(data);
}
