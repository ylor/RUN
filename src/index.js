import { Hono } from "hono";
import { cors } from "hono/cors";

import { search } from "@api/search.js";
import { suggest } from "@api/suggest.js";
import { hxSuggest } from "@api/hx/suggest.js";

const app = new Hono();

// app.use("*", cors());
// app.get("/", (c) => c.html(index));

app.get("/search", search);
app.get("/suggest", suggest);
app.get("/hx/suggestions", hxSuggest);

export default app;
