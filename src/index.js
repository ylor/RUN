/**
 * 1. mise trust
 * 1. wrangler dev
 * 1. http://localhost:8787/
 * 1. wrangler deploy
 */

import { handleSearch } from "./search.js";
import { handleSuggest } from "./suggest.js";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/") {
      const { results } = await env.DB.prepare("SELECT * FROM link").all();
      return Response.json(results);
    }

    if (pathname === "/search") return handleSearch(request);
    if (pathname === "/suggest") return handleSuggest(request);

    return new Response("Not found", { status: 404 });
  },
};
