import { suggest } from "@api/suggest.js";

export async function hxSuggest(c) {
  if (!c.req.query("q")) return c.html("");
  const res = await suggest(c);
  const data = await res.json();
  const items = (data[1] ?? []).map((s) => `<li>${s}</li>`).join("");
  return c.html(`<ul>${items}</ul>`);
}
