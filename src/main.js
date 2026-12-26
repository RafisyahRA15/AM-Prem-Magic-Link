import './style.css';
import { icon } from './icons.js';
import { artwork } from './art.js';

const root = document.querySelector('#app');
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ } };
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const state = { tab: 'portal', email: null, sent: '', demoLink: '', demo: false, busy: false, notice: '', settings: read('azkiw-settings', { theme: 'dark', motion: true }), history: read('azkiw-history', []) };
if (!Array.isArray(state.history)) state.history = [];
const tabs = [['portal','grid','Portal'], ['history','history','Riwayat'], ['settings','settings','Pengaturan']];
const art = artwork();
const mark = '<img src="/mark.svg" alt="" width="38" height="38">';

function preferences() {
  document.documentElement.dataset.theme = state.settings.theme === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : state.settings.theme;
  document.documentElement.dataset.motion = state.settings.motion ? 'on' : 'off';
}
function record(type, email) {
  state.history = [{ type, email, date: new Date().toISOString() }, ...state.history].slice(0, 50);
  write('azkiw-history', state.history);
}
async function api(path, data) {
  const response = await fetch(`/api/${path}`, data === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Layanan tidak tersedia. Coba lagi.');
  return result;
}
function hero() {
  return `<section class="intro"><div class="eyebrow"><span class="line"></span> PORTAL AKSES</div>
    <h1>AM Prem <span>Magic Link</span></h1>
    <p class="lead">Ruang masuk dengan tautan email untuk portal Azkiw Prem. Kelola sesi dan lanjutkan ke Alight Motion dari satu tempat.</p></section>`;
}
function portalCard() {
  if (state.email) return `<div class="form-card enter"><div class="card-heading"><span class="tile">${icon('check')}</span><div><div class="overline">SESI AKTIF</div><h2>Berhasil masuk</h2></div></div>
    <p class="muted">Kamu masuk sebagai <strong class="break">${esc(state.email)}</strong>.</p>
    <a class="primary" href="https://alightmotion.com/" target="_blank" rel="noopener noreferrer">Buka Alight Motion ${icon('external')}</a>
    <button class="secondary full" data-action="logout">${icon('logout')} Keluar dari portal</button></div>`;
  if (state.sent) return `<div class="form-card enter"><div class="card-heading"><span class="tile">${icon('mail')}</span><div><div class="overline">LANGKAH 02</div><h2>Periksa email</h2></div></div>
    <p class="muted">Tautan masuk telah diminta untuk <strong class="break">${esc(state.sent)}</strong>. Buka email dan pilih tautan untuk masuk ke portal.</p>
    ${state.demoLink ? `<div class="demo-note">Mode lokal aktif. Email tidak dikirim.</div><a class="primary" href="${esc(state.demoLink)}">Buka tautan uji ${icon('arrow')}</a>` : ''}
    <button class="secondary full" data-action="reset">Kembali ke formulir</button></div>`;
  return `<div class="form-card enter"><div class="card-heading"><span class="tile">${icon('mail')}</span><div><div class="overline">LANGKAH 01</div><h2>Minta tautan masuk</h2></div></div>
    <form id="request-form"><label for="email">Alamat email</label><div class="input-wrap">${icon('mail')}<input id="email" name="email" type="email" autocomplete="email" placeholder="nama@email.com" maxlength="254" required></div>
    <button class="primary" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? 'Mengirim…' : 'Kirim Magic Link'} ${icon('arrow')}</button></form>
    <p class="privacy">${icon('shield')} Tautan berlaku 15 menit dan hanya bisa digunakan sekali.</p></div>`;
}
function illustration() {
  return `<div class="visual" aria-label="Visual portal"><div class="visual-grid"></div>
    <div class="visual-top"><span><b class="pulse"></b> PORTAL VISUAL</span><span>FIG. 01</span></div>
    <div class="artwork">${art}</div><div class="visual-bottom"><span>AZKIW PREM</span><span class="bars" aria-hidden="true">${'<i></i>'.repeat(16)}</span></div></div>`;
}
function portal() {
  return `<div class="portal-layout"><div class="left-column">${hero()}${portalCard()}</div><div class="right-column">${illustration()}
    <div class="guide"><div class="guide-icon">${icon('link')}</div><div><h3>Akses Alight Motion</h3><p>Kelola langganan melalui situs atau aplikasi resmi.</p></div><a class="guide-link" href="https://alightmotion.com/" target="_blank" rel="noopener noreferrer" aria-label="Buka situs Alight Motion">${icon('external')}</a></div></div></div>`;
}
function historyView() {
  const items = state.history.map(item => `<div class="history-item"><span class="tile">${icon(item.type === 'Masuk' ? 'check' : 'mail')}</span><div><strong>${esc(item.type)}</strong><p class="break">${esc(item.email)}</p></div><time>${esc(new Date(item.date).toLocaleString('id-ID', { dateStyle:'medium', timeStyle:'short' }))}</time></div>`).join('');
  return `<section class="subpage enter"><div class="eyebrow"><span class="line"></span> AKTIVITAS LOKAL</div><h1>Riwayat</h1><p class="lead">Aktivitas portal yang tersimpan di perangkat ini.</p>
    <div class="form-card"><div class="section-head"><h2>Aktivitas terbaru</h2>${items ? `<button class="text-button" data-action="clear">${icon('trash')} Hapus semua</button>` : ''}</div>
    ${items || `<div class="empty">${icon('history')}<h3>Belum ada aktivitas</h3><p>Permintaan tautan dan sesi masuk akan tampil di sini.</p></div>`}</div></section>`;
}
function settingsView() {
  return `<section class="subpage enter"><div class="eyebrow"><span class="line"></span> PREFERENSI</div><h1>Pengaturan</h1><p class="lead">Sesuaikan tampilan portal pada perangkat ini.</p>
    <div class="form-card"><h2>Tampilan</h2><p class="muted">Pilih tema yang nyaman untukmu.</p><div class="theme-options">${[['dark','Gelap'],['light','Terang'],['system','Sistem']].map(([v,label]) => `<button class="theme-option ${state.settings.theme === v ? 'selected' : ''}" data-theme-choice="${v}" aria-pressed="${state.settings.theme === v}">${label}</button>`).join('')}</div>
    <div class="setting-row"><div><strong>Animasi</strong><p>Gerakan visual dan transisi antarmuka.</p></div><button class="switch ${state.settings.motion ? 'on' : ''}" data-action="motion" role="switch" aria-checked="${state.settings.motion}" aria-label="Animasi"><span></span></button></div></div></section>`;
}
function render() {
  preferences();
  root.innerHTML = `<div class="ambient" aria-hidden="true"></div><header class="topbar"><div class="top-inner"><a class="brand" href="#portal" data-tab="portal">${mark}<span><strong>AM Prem</strong><small>MAGIC LINK</small></span></a>
    <nav aria-label="Navigasi utama">${tabs.map(([id,ico,label]) => `<button class="nav-item ${state.tab === id ? 'active' : ''}" data-tab="${id}" ${state.tab === id ? 'aria-current="page"' : ''}>${icon(ico)}<span>${label}</span></button>`).join('')}</nav></div></header>
    <main>${state.notice ? `<div class="notice" role="status">${esc(state.notice)}<button data-action="dismiss" aria-label="Tutup pesan">×</button></div>` : ''}${state.tab === 'portal' ? portal() : state.tab === 'history' ? historyView() : settingsView()}</main>
    <footer><span>© ${new Date().getFullYear()} Azkiw Prem</span><span>Portal independen · Tidak berafiliasi dengan Alight Motion</span></footer>`;
}
root.addEventListener('click', async event => {
  const tab = event.target.closest('[data-tab]');
  if (tab) { event.preventDefault(); state.tab = tab.dataset.tab; state.notice = ''; render(); return; }
  const theme = event.target.closest('[data-theme-choice]');
  if (theme) { state.settings.theme = theme.dataset.themeChoice; write('azkiw-settings', state.settings); render(); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'reset') { state.sent = ''; state.demoLink = ''; state.notice = ''; }
  if (action === 'dismiss') state.notice = '';
  if (action === 'clear') { if (!confirm('Hapus semua riwayat di perangkat ini?')) return; state.history = []; write('azkiw-history', []); }
  if (action === 'motion') { state.settings.motion = !state.settings.motion; write('azkiw-settings', state.settings); }
  if (action === 'logout') {
    try { await api('logout', {}); state.email = null; state.sent = ''; state.demoLink = ''; state.notice = 'Kamu sudah keluar dari portal.'; }
    catch (error) { state.notice = error.message; }
  }
  render();
});
root.addEventListener('submit', async event => {
  if (event.target.id !== 'request-form') return;
  event.preventDefault();
  if (state.busy) return;
  const email = new FormData(event.target).get('email').trim();
  state.busy = true; state.notice = '';
  render();
  try {
    const result = await api('request', { email });
    state.sent = email; state.demoLink = result.demoLink || ''; record('Permintaan tautan', email);
  } catch (error) { state.notice = error.message; }
  finally { state.busy = false; render(); }
});
matchMedia('(prefers-color-scheme: light)').addEventListener('change', preferences);
render();
async function initialize() {
  const token = new URLSearchParams(location.hash.slice(1)).get('login');
  if (token) {
    history.replaceState(null, '', location.pathname + location.search);
    try { const result = await api('verify', { token }); state.email = result.email; state.sent = ''; record('Masuk', result.email); state.notice = 'Tautan terverifikasi. Sesi berhasil dibuat.'; }
    catch (error) { state.notice = error.message; }
    render();
  } else {
    try { const result = await api('session'); state.email = result.email; state.demo = result.demo; render(); }
    catch { state.notice = 'Layanan portal belum tersedia. Periksa konfigurasi server.'; render(); }
  }
}
initialize();
window.addEventListener('hashchange', () => {
  if (new URLSearchParams(location.hash.slice(1)).has('login')) initialize();
});
