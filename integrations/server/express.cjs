const express = require("express");
const theme = require("./theme-data.cjs");
const app = express();
app.get("/theme", (_req, res) => res.json(theme));
app.listen(process.env.PORT || 3000);
