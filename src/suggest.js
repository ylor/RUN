export async function handleSuggest(req) {
  const q = new URL(req.url).searchParams.get("q") ?? "";

  if (!q) return new Response("aw fuck", { status: 200 });
  // const url = `https://duckduckgo.com/ac/?q=${encodeURIComponent(q)}&type=list`;
  // const url = `https://kagi.com/api/autosuggest?q=${encodeURIComponent(q)}`;
  const url = `https://google.com/complete/search?client=firefox&q=${encodeURIComponent(q)}`;
  const res = await fetch(url);
  const data = (await res.json())[1];

  return Response.json(data);
}
