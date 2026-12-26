CREATE TABLE IF NOT EXISTS public.themes (name TEXT PRIMARY KEY, palette JSONB NOT NULL);
INSERT INTO public.themes (name, palette) VALUES ('AM Blue', '{"name":"AM Blue","version":1,"dark":{"background":"#080f1e","surface":"#122137","text":"#edf4ff","muted":"#a6b7cf","accent":"#3b82f6","border":"#304563","success":"#10b981"},"light":{"background":"#edf4ff","surface":"#ffffff","text":"#14243d","muted":"#4d607b","accent":"#2563eb","border":"#c7d6ed","success":"#087f5b"}}'::jsonb) ON CONFLICT (name) DO UPDATE SET palette = EXCLUDED.palette;
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;
