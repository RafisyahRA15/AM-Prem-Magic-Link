import { Hono } from "hono";
import theme from "./theme-data.cjs";
const app = new Hono();
app.get("/theme", c => c.json(theme));
export default app;
