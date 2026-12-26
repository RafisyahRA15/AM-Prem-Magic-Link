import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(await readFile(resolve(root, "theme/tokens.json"), "utf8"));
const json = JSON.stringify(tokens);
const quoted = JSON.stringify(json);
const files = new Map();
const add = (path, content) => files.set(path, content.trimStart().trimEnd() + "\n");
const card = '<section class="am-blue-card"><h2>AM Blue</h2><p class="am-blue-muted">Pratinjau tema biru.</p></section>';
const jsx = '<section className="am-blue-card"><h2>AM Blue</h2><p className="am-blue-muted">Pratinjau tema biru.</p></section>';

add("integrations/react/BlueCard.jsx", "export default function BlueCard() {\n  return " + jsx + ";\n}");
add("integrations/nextjs/app/page.jsx", "export default function Page() {\n  return " + jsx + ";\n}");
add("integrations/vue/BlueCard.vue", "<template>\n  " + card + "\n</template>");
add("integrations/nuxt/BlueCard.vue", "<template>\n  " + card + "\n</template>");
add("integrations/svelte/BlueCard.svelte", card);
add("integrations/sveltekit/+page.svelte", card);
add("integrations/astro/BlueCard.astro", card);
add("integrations/angular/blue-card.component.ts",
  'import { Component } from "@angular/core";\n\n@Component({\n  selector: "am-blue-card",\n  standalone: true,\n  template: ' +
  JSON.stringify(card) + "\n})\nexport class BlueCardComponent {}");
add("integrations/jquery/theme-toggle.js",
  'jQuery(function ($) {\n  $("[data-blue-mode]").on("click", function () {\n    const mode = $(this).attr("data-blue-mode");\n    if (mode !== "light" && mode !== "dark") return;\n    document.documentElement.dataset.blueTheme = mode;\n    $("[data-blue-mode]").attr("aria-pressed", "false");\n    $(this).attr("aria-pressed", "true");\n  });\n});');
add("integrations/typescript/theme.ts",
  'export type BlueMode = "light" | "dark";\nexport function setBlueMode(element: HTMLElement, mode: BlueMode): void {\n  element.dataset.blueTheme = mode;\n}\n');
add("integrations/tailwind/theme.css",
  '@import "tailwindcss";\n@theme inline {\n  --color-am-background: var(--am-background);\n  --color-am-surface: var(--am-surface);\n  --color-am-text: var(--am-text);\n  --color-am-accent: var(--am-accent);\n  --color-am-border: var(--am-border);\n}');
add("integrations/bootstrap/theme.css",
  ':root {\n  --bs-body-bg: var(--am-background);\n  --bs-body-color: var(--am-text);\n  --bs-primary: #2563eb;\n  --bs-border-color: var(--am-border);\n}\n.am-blue-bootstrap .card {\n  --bs-card-bg: var(--am-surface);\n  --bs-card-color: var(--am-text);\n  --bs-card-border-color: var(--am-border);\n}\n.am-blue-bootstrap .btn-primary {\n  --bs-btn-bg: #2563eb;\n  --bs-btn-border-color: #2563eb;\n  --bs-btn-hover-bg: #1d4ed8;\n  --bs-btn-hover-border-color: #1d4ed8;\n}');
add("integrations/sass/_theme.scss",
  '$am-blue: #3b82f6 !default;\n$am-radius: 1.25rem !default;\n@mixin blue-card {\n  background: var(--am-surface);\n  color: var(--am-text);\n  border: 1px solid var(--am-border);\n  border-radius: $am-radius;\n  box-shadow: var(--am-shadow);\n}');

add("integrations/server/theme-data.cjs", "module.exports = " + json + ";");
add("integrations/server/express.cjs",
  'const express = require("express");\nconst theme = require("./theme-data.cjs");\nconst app = express();\napp.get("/theme", (_req, res) => res.json(theme));\napp.listen(process.env.PORT || 3000);');
add("integrations/server/node.cjs",
  'const http = require("node:http");\nconst theme = require("./theme-data.cjs");\nhttp.createServer((req, res) => {\n  if (req.method !== "GET" || req.url !== "/theme") { res.writeHead(404).end(); return; }\n  res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });\n  res.end(JSON.stringify(theme));\n}).listen(process.env.PORT || 3000);');
add("integrations/server/hono.mjs",
  'import { Hono } from "hono";\nimport theme from "./theme-data.cjs";\nconst app = new Hono();\napp.get("/theme", c => c.json(theme));\nexport default app;');
add("integrations/server/nest.ts",
  'import { Controller, Get, Module } from "@nestjs/common";\nimport { NestFactory } from "@nestjs/core";\nconst theme = require("./theme-data.cjs");\n@Controller("theme")\nclass ThemeController {\n  @Get() getTheme() { return theme; }\n}\n@Module({ controllers: [ThemeController] })\nclass ThemeModule {}\nNestFactory.create(ThemeModule).then(app => app.listen(process.env.PORT || 3000));');

add("integrations/python/theme_data.py", "import json\n\nTHEME = json.loads(" + quoted + ")");
add("integrations/python/__init__.py", "# Theme integration package.");
add("integrations/python/flask_app.py",
  'from flask import Flask, jsonify\nfrom theme_data import THEME\n\napp = Flask(__name__)\n\n@app.get("/theme")\ndef theme():\n    return jsonify(THEME)\n\nif __name__ == "__main__":\n    app.run()');
add("integrations/python/fastapi_app.py",
  'from fastapi import FastAPI\nfrom theme_data import THEME\n\napp = FastAPI()\n\n@app.get("/theme")\ndef theme():\n    return THEME');
add("integrations/python/django_views.py",
  'from django.http import JsonResponse\nfrom .theme_data import THEME\n\ndef theme(request):\n    return JsonResponse(THEME)');
add("integrations/python/django_urls.py",
  'from django.urls import path\nfrom .django_views import theme\n\nurlpatterns = [path("theme", theme)]');

add("integrations/php/theme-data.php", "<?php\nreturn json_decode('" + json + "', true, 512, JSON_THROW_ON_ERROR);");
add("integrations/php/plain.php",
  '<?php\nheader("Content-Type: application/json; charset=utf-8");\necho json_encode(require __DIR__ . "/theme-data.php", JSON_THROW_ON_ERROR);');
add("integrations/php/laravel-route.php",
  '<?php\nuse Illuminate\\Support\\Facades\\Route;\n\nRoute::get("/theme", fn () => response()->json(require __DIR__ . "/theme-data.php"));');
add("integrations/php/codeigniter-route.php",
  '<?php\n// Include from app/Config/Routes.php with theme-data.php alongside this file.\n$routes->get("theme", static function () {\n    return service("response")->setJSON(require __DIR__ . "/theme-data.php");\n});');

add("integrations/go/main.go",
  'package main\n\nimport (\n  "log"\n  "net/http"\n  "os"\n)\n\nconst themeJSON = ' + JSON.stringify(json) +
  '\n\nfunc main() {\n  http.HandleFunc("/theme", func(w http.ResponseWriter, r *http.Request) {\n    if r.Method != http.MethodGet { w.WriteHeader(http.StatusMethodNotAllowed); return }\n    w.Header().Set("Content-Type", "application/json; charset=utf-8")\n    _, _ = w.Write([]byte(themeJSON))\n  })\n  port := os.Getenv("PORT")\n  if port == "" { port = "3000" }\n  log.Fatal(http.ListenAndServe(":"+port, nil))\n}');
add("integrations/java/ThemeController.java",
  'package example.theme;\n\nimport org.springframework.http.MediaType;\nimport org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.RestController;\n\n@RestController\npublic class ThemeController {\n  @GetMapping(value = "/theme", produces = MediaType.APPLICATION_JSON_VALUE)\n  public String theme() { return ' + JSON.stringify(json) + '; }\n}');
add("integrations/dotnet/Program.cs",
  'using System.Text.Json;\n\nvar builder = WebApplication.CreateBuilder(args);\nvar app = builder.Build();\napp.MapGet("/theme", () => Results.Json(JsonSerializer.Deserialize<JsonElement>(' + JSON.stringify(json) + ')));\napp.Run();');
add("integrations/rails/theme_controller.rb",
  'require "json"\n\nclass ThemeController < ApplicationController\n  def show\n    render json: JSON.parse(\'' + json + '\')\n  end\nend');
add("integrations/rust/theme.rs", 'pub const THEME_JSON: &str = r#"' + json + '"#;');
add("integrations/cpp/theme.hpp",
  '#pragma once\n#include <string_view>\n\nnamespace am_blue {\ninline constexpr std::string_view theme_json = R"AM(' + json + ')AM";\n}');
add("integrations/graphql/schema.graphql",
  'type Palette {\n  background: String!\n  surface: String!\n  text: String!\n  muted: String!\n  accent: String!\n  border: String!\n  success: String!\n}\ntype Theme {\n  name: String!\n  version: Int!\n  dark: Palette!\n  light: Palette!\n}\ntype Query {\n  theme: Theme!\n}');
add("integrations/graphql/resolvers.cjs",
  'const theme = require("../server/theme-data.cjs");\nmodule.exports = { Query: { theme: () => theme } };');
add("integrations/firebase/theme.json", JSON.stringify({ amBlueTheme: tokens }, null, 2));
add("integrations/mongodb/theme.json", JSON.stringify(tokens, null, 2));
add("integrations/redis/theme.json", json);
const sqlJson = json.replaceAll("'", "''");
add("integrations/sqlite/theme.sql",
  "CREATE TABLE IF NOT EXISTS themes (name TEXT PRIMARY KEY, palette TEXT NOT NULL);\nINSERT OR REPLACE INTO themes (name, palette) VALUES ('AM Blue', '" + sqlJson + "');");
add("integrations/mysql/theme.sql",
  "CREATE TABLE IF NOT EXISTS themes (name VARCHAR(100) PRIMARY KEY, palette JSON NOT NULL);\nINSERT INTO themes (name, palette) VALUES ('AM Blue', '" + sqlJson + "') ON DUPLICATE KEY UPDATE palette = VALUES(palette);");
const pgSql = "CREATE TABLE IF NOT EXISTS public.themes (name TEXT PRIMARY KEY, palette JSONB NOT NULL);\nINSERT INTO public.themes (name, palette) VALUES ('AM Blue', '" + sqlJson + "'::jsonb) ON CONFLICT (name) DO UPDATE SET palette = EXCLUDED.palette;";
add("integrations/postgresql/theme.sql", pgSql);
add("integrations/supabase/theme.sql", pgSql + "\nALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;");

for (const [path, content] of files) {
  const destination = resolve(root, path);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, content);
}
process.stdout.write("Generated " + files.size + " integration files.\n");
