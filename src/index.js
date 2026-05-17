import { Hono } from "hono";
import { search } from "./search.js";
import { suggest } from "./suggest.js";

const app = new Hono();

app.get("/", async (c) => {
  const { results } = await c.env.DB.prepare("SELECT * FROM link").all();
  return c.json(results);
});

app.get("/search", search);
app.get("/suggest", suggest);

export default app;
