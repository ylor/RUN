import { Hono } from "hono";
import { search } from "@api/search.js";
import { suggest } from "@api/suggest.js";
import { hxSuggest } from "@api/hx/suggest.js";
// import index from "@app/index.html";

const app = new Hono();

// app.get("/", (c) => c.html(index));

app.get("/search", search);
app.get("/suggest", suggest);
app.get("/hx/suggestions", hxSuggest);

export default app;
