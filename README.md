# AM Prem · Tema Biru

Situs utama tetap berada di `index.html`. Tema biru bersama tersedia di
`theme/theme.css`, dengan palet di `theme/tokens.json`. Alur aktivasi dan
pengaturan yang sudah ada tetap menggunakan JavaScript situs utama.

## Menjalankan secara lokal

Gunakan Node.js 20 atau lebih baru.

```sh
npm run preview
npm test
```

Buka http://127.0.0.1:3000/ untuk situs utama atau
http://127.0.0.1:3000/theme/preview.html untuk pratinjau komponen.
Port dapat diatur melalui variabel lingkungan `PORT`.

## Menggunakan tema

Muat `theme/theme.css` pada halaman atau layout aplikasi. Tambahkan
`class="am-blue"` dan `data-blue-theme="light"` atau
`data-blue-theme="dark"` pada elemen pembungkus. Gunakan kelas
`am-blue-card`, `am-blue-button`, `am-blue-input`, dan
`am-blue-muted` untuk komponen. Modul `theme/theme.js` menyediakan
`setBlueTheme(element, mode)` dengan mode `light`, `dark`, atau
`system`. Mode sistem membaca preferensi perangkat saat dipanggil.

## Integrasi antarmuka

Folder `integrations/` berisi contoh komponen dan konfigurasi yang
dapat disalin ke proyek yang memakai teknologi terkait. Muat stylesheet
bersama melalui layout global proyek tersebut.

| Teknologi | Berkas dan penggunaan |
| --- | --- |
| HTML, CSS, JavaScript | `theme/preview.html`, `theme/theme.css`, `theme/theme.js` |
| TypeScript | `integrations/typescript/theme.ts` |
| React | `integrations/react/BlueCard.jsx` |
| Next.js | `integrations/nextjs/app/page.jsx`, untuk App Router dengan root layout yang sudah ada |
| Vue.js, Nuxt.js | `integrations/vue/BlueCard.vue`, `integrations/nuxt/BlueCard.vue` |
| Angular | `integrations/angular/blue-card.component.ts`, komponen standalone |
| Svelte, SvelteKit | `integrations/svelte/BlueCard.svelte`, `integrations/sveltekit/+page.svelte` |
| Astro | `integrations/astro/BlueCard.astro` |
| jQuery | `integrations/jquery/theme-toggle.js`, muat setelah jQuery dan gunakan tombol `data-blue-mode` |
| Tailwind CSS | `integrations/tailwind/theme.css`, konfigurasi CSS untuk Tailwind v4 |
| Bootstrap | `integrations/bootstrap/theme.css`, muat setelah Bootstrap dan gunakan pembungkus `am-blue-bootstrap` |
| Sass | `integrations/sass/_theme.scss`, gunakan mixin `blue-card` |

Contoh komponen memerlukan dependensi dan proses build dari proyek host.
Tidak semua framework perlu dipasang bersamaan.

## Integrasi server dan data

Contoh server hanya menyediakan palet tema melalui `GET /theme`.
Contoh ini tidak menangani akun, email, atau aktivasi.

| Teknologi | Berkas |
| --- | --- |
| Node.js, Express.js, Hono, NestJS | `integrations/server/` |
| Python, Django, Flask, FastAPI | `integrations/python/` |
| PHP, Laravel, CodeIgniter | `integrations/php/` |
| Go | `integrations/go/main.go` |
| Java, Spring Boot | `integrations/java/ThemeController.java` |
| C#, ASP.NET Core | `integrations/dotnet/Program.cs` |
| Ruby, Ruby on Rails | `integrations/rails/theme_controller.rb` |
| Rust, C++ | `integrations/rust/theme.rs`, `integrations/cpp/theme.hpp`, konstanta JSON |
| GraphQL | `integrations/graphql/schema.graphql` dan `resolvers.cjs` |
| SQL, SQLite, MySQL, PostgreSQL | Skrip `theme.sql` pada folder masing-masing |
| Supabase | `integrations/supabase/theme.sql`, mengaktifkan RLS tanpa membuka akses publik |
| MongoDB, Firebase, Redis | Berkas JSON pada folder masing-masing sebagai data awal |

Contoh Node bawaan dapat dijalankan dengan
`node integrations/server/node.cjs`. Contoh Express memerlukan
paket `express`. Hono mengekspor aplikasi untuk dipasang pada runtime
pilihan. NestJS memerlukan `@nestjs/common`, `@nestjs/core`,
`@nestjs/platform-express`, dan konfigurasi TypeScript untuk decorator.

Flask dapat dijalankan dari folder `integrations/python` dengan
`python flask_app.py`. Untuk FastAPI, gunakan
`uvicorn fastapi_app:app` dari folder yang sama. Django memakai
`django_urls.py` sebagai URLconf yang dapat disertakan pada proyek Django.
Contoh PHP dapat dijalankan dengan `php -S localhost:3000 -t integrations/php`
dan dibuka di `/plain.php`. Daftarkan berkas route Laravel atau
CodeIgniter pada konfigurasi aplikasi masing-masing.

Controller Spring Boot dan Rails perlu dipasang pada aplikasi host.
Untuk Rails, arahkan route ke `theme#show`. Program C# menggunakan
template ASP.NET Core minimal API. Program Go memakai pustaka standar.
Impor data awal hanya ke basis data pengujian yang dituju. Untuk Redis,
simpan isi `integrations/redis/theme.json` sebagai nilai kunci `am:blue`.
Atur izin baca basis data sesuai kebutuhan aplikasi host.

## Docker dan Git

```sh
docker build -t am-prem-blue .
docker run --rm -p 8080:80 am-prem-blue
```

Image menyajikan situs statis pada http://localhost:8080/.
Git menyimpan sumber tema, contoh integrasi, dan pengujian.
Jalankan `npm run generate` setelah mengubah palet untuk memperbarui
contoh data dan integrasi, lalu perbarui nilai warna yang sesuai di
`theme/theme.css` dan jalankan `npm test`.
