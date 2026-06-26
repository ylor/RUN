const dev = process.env.NODE_ENV === "development";

const patterns = {
  url: /^(\w+:\/\/)?([^\s.]+\.\S{2,}|localhost\S*)$/,
  bang: /[@!](\S+)/,
  slash: /^(\w+)\/(.*)/,
};

function redirect(c, url) {
  return dev ? c.json(url) : c.redirect(url, 303);
}

function fallback(c, q) {
  return redirect(c, `https://google.com/search?q=${encodeURIComponent(q)}`);
}

export async function search(c) {
  const q = c.req.query("q")?.trim();
  if (!q) return c.redirect("/");

  if (patterns.url.test(q)) {
    return redirect(c, q.startsWith("http") ? q : `https://${q}`);
  }

  const bang = q.match(patterns.bang)?.[1];
  const slash = q.match(patterns.slash);
  if (!bang && !slash) return fallback(c, q);

  const term = (slash?.[1] ?? bang).toLowerCase();
  const record = await c.env.DB.prepare(
    "SELECT * FROM link WHERE lower(name) = ? OR lower(keys) LIKE ? LIMIT 1",
  )
    .bind(term, `%"${term}"%`)
    .first();

  if (!record) return fallback(c, q);

  if (slash) return redirect(c, `${record.url.replace(/\/$/, "")}/${slash[2]}`);
  return redirect(
    c,
    record.engine.replace("{s}", encodeURIComponent(q.replace(patterns.bang, "").trim())),
  );
}
