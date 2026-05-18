const dev = process.env.NODE_ENV === "development";
const urlPattern = /^(\w+:\/\/)?([^\s.]+\.\S{2,}|localhost\S*)$/;
const bangPattern = /[@!](\S+)/;
const slashPattern = /^(\w+)\/(.*)/;

export async function search(c) {
  const q = c.req.query("q")?.trim();
  if (!q) return c.redirect("/");

  const redirect = (url) => (dev ? c.json(url) : c.redirect(url, 303));
  if (urlPattern.test(q)) return redirect(q.startsWith("http") ? q : `https://${q}`);

  const bang = q.match(bangPattern)?.[1];
  const slash = q.match(slashPattern);
  const term = (slash?.[1] ?? bang ?? q).toLowerCase();

  const record = await c.env.DB.prepare(
    "SELECT * FROM link WHERE lower(name) = ? OR lower(keys) LIKE ? LIMIT 1",
  )
    .bind(term, `%"${term}"%`)
    .first();

  if (!record) return redirect(`https://google.com/search?q=${encodeURIComponent(q)}`);
  if (slash)
    return redirect(
      `${record.url.endsWith("/") ? record.url.slice(0, -1) : record.url}/${slash[2]}`,
    );
  if (bang)
    return redirect(
      record.engine.replace("{s}", encodeURIComponent(q.replace(bangPattern, "").trim())),
    );
  return redirect(record.url);
}
