import html from "./search.html";

const dev = process.env.NODE_ENV === "development";

export async function search(c) {
  const q = c.req.query("q")?.trim();
  if (!q) return c.html(html);

  const bang = q.match(/[@!](?<token>\S+)/)?.groups.token;
  const slash = q.match(/^(?<prefix>\w+)\/(?<path>.*)/)?.groups;
  const term = (slash?.prefix ?? bang ?? q).toLowerCase();

  const sql = "SELECT * FROM link WHERE lower(name) = ? OR lower(keys) LIKE ? LIMIT 1";
  const record = await c.env.DB.prepare(sql).bind(term, `%"${term}"%`).first();

  const redirect = (url) => (dev ? c.json(url) : c.redirect(url, 303));
  if (!record) return redirect(`https://google.com/search?q=${encodeURIComponent(q)}`);
  if (slash) return redirect(`${record.url.replace(/\/$/, "")}/${slash.path}`);
  if (bang) {
    const bare = q.replace(/[@!]\S+/, "").trim();
    return redirect(record.engine.replace("{s}", encodeURIComponent(bare)));
  }
  return redirect(record.url);
}
