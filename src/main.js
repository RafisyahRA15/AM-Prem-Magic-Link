import './style.css';
import { icon } from './icons.js';
import { artwork } from './art.js';

const root = document.querySelector('#app');
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ } };
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const state = { tab: 'portal', email: null, session: null, sent: '', demoLink: '', demo: false, busy: false, notice: '', settings: read('azkiw-settings', { theme: 'dark', motion: true }), history: read('azkiw-history', []) };
if (!Array.isArray(state.history)) state.history = [];
state.settings = { theme: 'dark', motion: true, haptic: true, ...state.settings };
const tabs = [['portal','grid','Portal'], ['history','history','Riwayat'], ['settings','settings','Pengaturan'], ['about','info','Tentang']];
const accents = [['#a855f7','Ungu'],['#6366f1','Indigo'],['#3b82f6','Biru'],['#ff4b6b','Merah muda'],['#f59e0b','Amber'],['#10b981','Hijau']];
const art = artwork();
const mark = '<img src="/mark.svg" alt="" width="38" height="38">';

function preferences() {
  document.documentElement.dataset.theme = state.settings.theme === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : state.settings.theme;
  document.documentElement.dataset.motion = state.settings.motion ? 'on' : 'off';
  const accent = accents.find(([color]) => color === state.settings.accent)?.[0];
  if (accent) document.documentElement.style.setProperty('--custom-accent', accent);
  else document.documentElement.style.removeProperty('--custom-accent');
  document.documentElement.dataset.accent = accent ? 'custom' : 'default';
}
function feedback(message) {
  if (state.settings.haptic && navigator.vibrate) navigator.vibrate(12);
  let toast = document.querySelector('#portal-toast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'portal-toast'; toast.setAttribute('role', 'status'); document.body.append(toast); }
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toast.classList.remove('visible'), 2600);
}
function record(type, email, session = null) {
  const id = crypto.randomUUID();
  state.history = [{ id, type, email, date: new Date().toISOString(), reference: session?.reference || id, expiresAt: session?.expiresAt || null }, ...state.history].slice(0, 50);
  write('azkiw-history', state.history);
}
function sessionDetails() {
  if (!state.session?.reference) return '';
  return `<div class="session-details"><div><span>Referensi sesi portal</span><strong>${esc(state.session.reference)}</strong></div>
    <button class="icon-button" data-copy="${esc(state.session.reference)}" aria-label="Salin referensi sesi">${icon('copy')}</button></div>
    ${state.session.expiresAt ? `<p class="muted">Sesi berlaku hingga ${esc(formatDate(state.session.expiresAt))}.</p>` : ''}`;
}
function formatDate(value) { return new Date(value).toLocaleString('id-ID', { dateStyle:'medium', timeStyle:'short' }); }
function setSession(result) { state.email = result.email || null; state.session = result.email ? result : null; }
async function api(path, data) {
  const response = await fetch(`/api/${path}`, { ...(data === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }), signal: AbortSignal.timeout(15000) });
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
    ${sessionDetails()}
    <a class="primary" href="https://alightmotion.com/" target="_blank" rel="noopener noreferrer">Buka Alight Motion ${icon('external')}</a>
    <button class="secondary full" data-action="restore">${icon('history')} Pulihkan akses Pro</button>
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
    <div class="guide"><div class="guide-icon">${icon('link')}</div><div><h3>Pulihkan akses Pro</h3><p>Langkah pemulihan untuk langganan yang sudah dibeli.</p></div><button class="guide-link" data-action="restore" aria-label="Panduan pemulihan akses Pro">${icon('arrow')}</button></div></div></div>`;
}
function historyView() {
  const items = state.history.map((item, index) => `<div class="history-item"><span class="tile">${icon(item.type === 'Masuk' ? 'check' : 'mail')}</span><div class="history-info"><strong>${esc(item.type)}</strong><p class="break">${esc(item.email)}</p>
    ${item.reference ? `<div class="reference">Ref. portal ${esc(item.reference)} <button class="icon-button" data-copy="${esc(item.reference)}" aria-label="Salin referensi">${icon('copy')}</button></div>` : ''}
    ${item.expiresAt ? `<p>Berlaku hingga ${esc(formatDate(item.expiresAt))}</p>` : ''}</div><time>${esc(formatDate(item.date))}</time>
    <button class="icon-button" data-delete="${index}" aria-label="Hapus aktivitas">${icon('trash')}</button></div>`).join('');
  return `<section class="subpage enter"><div class="eyebrow"><span class="line"></span> AKTIVITAS LOKAL</div><h1>Riwayat</h1><p class="lead">Aktivitas portal yang tersimpan di perangkat ini.</p>
    <div class="form-card"><div class="section-head"><h2>Aktivitas terbaru</h2>${items ? `<button class="text-button" data-action="clear">${icon('trash')} Hapus semua</button>` : ''}</div>
    ${items || `<div class="empty">${icon('history')}<h3>Belum ada aktivitas</h3><p>Permintaan tautan dan sesi masuk akan tampil di sini.</p></div>`}</div></section>`;
}
function settingsView() {
  return `<section class="subpage enter"><div class="eyebrow"><span class="line"></span> PREFERENSI</div><h1>Pengaturan</h1><p class="lead">Sesuaikan tampilan portal pada perangkat ini.</p>
    <div class="form-card"><h2>Tampilan</h2><p class="muted">Pilih tema yang nyaman untukmu.</p><div class="theme-options">${[['dark','Gelap'],['light','Terang'],['system','Sistem']].map(([v,label]) => `<button class="theme-option ${state.settings.theme === v ? 'selected' : ''}" data-theme-choice="${v}" aria-pressed="${state.settings.theme === v}">${label}</button>`).join('')}</div>
    <div class="setting-row"><div><strong>Warna aksen</strong><p>Pilih warna untuk antarmuka.</p></div></div>
    <div class="accent-options"><button class="accent-dot ${!state.settings.accent ? 'selected' : ''}" data-accent="default" aria-label="Warna bawaan" aria-pressed="${!state.settings.accent}">A</button>
    ${accents.map(([color,label]) => `<button class="accent-dot ${state.settings.accent === color ? 'selected' : ''}" style="--swatch:${color}" data-accent="${color}" aria-label="${label}" aria-pressed="${state.settings.accent === color}">${state.settings.accent === color ? icon('check') : ''}</button>`).join('')}</div>
    ${settingToggle('Animasi', 'Gerakan visual dan transisi antarmuka.', 'motion', state.settings.motion)}
    ${settingToggle('Getaran', 'Umpan balik sentuhan pada perangkat yang mendukung.', 'haptic', state.settings.haptic)}</div></section>`;
}
function settingToggle(label, description, action, enabled) {
  return `<div class="setting-row"><div><strong>${label}</strong><p>${description}</p></div><button class="switch ${enabled ? 'on' : ''}" data-action="${action}" role="switch" aria-checked="${Boolean(enabled)}" aria-label="${label}"><span></span></button></div>`;
}
function aboutView() {
  return `<section class="subpage enter"><div class="eyebrow"><span class="line"></span> INFORMASI</div><h1>Tentang</h1>
    <div class="form-card"><div class="card-heading">${mark}<div><h2>AM Prem Magic Link</h2><p class="muted">Versi 1.0</p></div></div>
    <p class="muted">Portal independen Azkiw Prem untuk mengelola sesi masuk melalui email. Portal ini tidak berafiliasi dengan Alight Motion dan tidak mengaktifkan langganan.</p>
    <a class="secondary" href="https://alightmotion.com/" target="_blank" rel="noopener noreferrer">Situs resmi Alight Motion ${icon('external')}</a></div></section>`;
}
function render() {
  preferences();
  root.innerHTML = `<div class="ambient" aria-hidden="true"></div><header class="topbar"><div class="top-inner"><a class="brand" href="#portal" data-tab="portal">${mark}<span><strong>AM Prem</strong><small>MAGIC LINK</small></span></a>
    <nav aria-label="Navigasi utama">${tabs.map(([id,ico,label]) => `<button class="nav-item ${state.tab === id ? 'active' : ''}" data-tab="${id}" ${state.tab === id ? 'aria-current="page"' : ''}>${icon(ico)}<span>${label}</span></button>`).join('')}</nav></div></header>
    <main>${state.notice ? `<div class="notice" role="status">${esc(state.notice)}<button data-action="dismiss" aria-label="Tutup pesan">×</button></div>` : ''}${state.tab === 'portal' ? portal() : state.tab === 'history' ? historyView() : state.tab === 'settings' ? settingsView() : aboutView()}</main>
    <footer><span>© ${new Date().getFullYear()} Azkiw Prem</span><span>Portal independen · Tidak berafiliasi dengan Alight Motion</span></footer>`;
}
root.addEventListener('click', async event => {
  const copy = event.target.closest('[data-copy]');
  if (copy) {
    try { await navigator.clipboard.writeText(copy.dataset.copy); feedback('Referensi disalin.'); }
    catch { feedback('Tidak bisa menyalin. Pilih teks referensi secara manual.'); }
    return;
  }
  const deletion = event.target.closest('[data-delete]');
  if (deletion) {
    state.history.splice(Number(deletion.dataset.delete), 1);
    write('azkiw-history', state.history); render(); feedback('Aktivitas dihapus.'); return;
  }
  const accent = event.target.closest('[data-accent]');
  if (accent) {
    state.settings.accent = accent.dataset.accent === 'default' ? '' : accent.dataset.accent;
    write('azkiw-settings', state.settings); render(); feedback('Warna diperbarui.'); return;
  }
  const tab = event.target.closest('[data-tab]');
  if (tab) { event.preventDefault(); state.tab = tab.dataset.tab; state.notice = ''; render(); if (state.settings.haptic && navigator.vibrate) navigator.vibrate(12); window.scrollTo(0, 0); return; }
  const theme = event.target.closest('[data-theme-choice]');
  if (theme) { state.settings.theme = theme.dataset.themeChoice; write('azkiw-settings', state.settings); render(); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'restore') { showRestoreGuide(); return; }
  if (action === 'reset') { state.sent = ''; state.demoLink = ''; state.notice = ''; }
  if (action === 'dismiss') state.notice = '';
  if (action === 'clear') { if (!confirm('Hapus semua riwayat di perangkat ini?')) return; state.history = []; write('azkiw-history', []); }
  if (action === 'motion') { state.settings.motion = !state.settings.motion; write('azkiw-settings', state.settings); }
  if (action === 'haptic') { state.settings.haptic = !state.settings.haptic; write('azkiw-settings', state.settings); feedback('Pengaturan getaran diperbarui.'); }
  if (action === 'logout') {
    try { await api('logout', {}); setSession({}); state.sent = ''; state.demoLink = ''; state.notice = 'Kamu sudah keluar dari portal.'; }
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
  showProgress('Mengirim tautan masuk');
  render();
  try {
    const result = await api('request', { email });
    state.sent = email; state.demoLink = result.demoLink || ''; record('Permintaan tautan', email);
    feedback('Permintaan tautan berhasil.');
  } catch (error) { state.notice = error.message; feedback('Permintaan gagal.'); }
  finally { hideProgress(); state.busy = false; render(); }
});
function showProgress(title) {
  const dialog = document.createElement('dialog');
  dialog.id = 'progress-dialog';
  dialog.innerHTML = `<div class="progress-icon">${icon('mail')}</div><h2>${esc(title)}</h2><p>Mohon tunggu sebentar.</p><progress aria-label="Sedang memproses"></progress>`;
  dialog.addEventListener('cancel', event => event.preventDefault());
  document.body.append(dialog); dialog.showModal();
}
function showRestoreGuide() {
  if (document.querySelector('#restore-guide')) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'restore-guide';
  dialog.setAttribute('aria-labelledby', 'restore-title');
  dialog.innerHTML = `<div class="progress-icon">${icon('history')}</div>
    <h2 id="restore-title">Pulihkan akses Pro</h2>
    <p>Gunakan akun Alight Motion yang dipakai saat membeli langganan.</p>
    <ol>
      <li>Pastikan langganan aktif di Google Play atau Pengaturan Apple ID, sesuai tempat pembelian.</li>
      <li>Buka Alight Motion, lalu masuk ke <strong>My Account</strong> melalui ikon profil.</li>
      <li>Masuk dengan metode dan akun Alight Motion yang sama seperti saat membeli.</li>
      <li>Di iOS, buka menu tiga titik di My Account lalu pilih <strong>Refresh</strong>.</li>
    </ol>
    <p>Jika Pro masih belum muncul, hubungi dukungan resmi dengan bukti pembelian. Portal ini tidak dapat memverifikasi atau mengaktifkan langganan Alight Motion.</p>
    <a class="primary" href="https://support.alightmotion.com/hc/en-us/articles/16175881941393-I-can-t-use-the-Pro-features-even-though-I-m-already-subscribed-What-should-I-do" target="_blank" rel="noopener noreferrer">Buka panduan resmi ${icon('external')}</a>
    <button class="secondary" type="button">Tutup</button>`;
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog); dialog.showModal();
}
function hideProgress() { document.querySelector('#progress-dialog')?.remove(); }
matchMedia('(prefers-color-scheme: light)').addEventListener('change', preferences);
render();
function splashProgress(value) {
  const bar = document.querySelector('#splash-progress');
  if (bar) { bar.value = value; document.querySelector('#splash-percent').textContent = value + '%'; }
}
splashProgress(60);
async function initialize() {
  const token = new URLSearchParams(location.hash.slice(1)).get('login');
  if (token) {
    history.replaceState(null, '', location.pathname + location.search);
    try { const result = await api('verify', { token }); setSession(result); state.sent = ''; record('Masuk', result.email, result); state.notice = 'Tautan terverifikasi. Sesi berhasil dibuat.'; }
    catch (error) { state.notice = error.message; }
    render();
  } else {
    try { const result = await api('session'); setSession(result); state.demo = result.demo; render(); }
    catch { state.notice = 'Layanan portal belum tersedia. Periksa konfigurasi server.'; render(); }
  }
}
initialize().finally(() => {
  splashProgress(100);
  const splash = document.querySelector('#splash');
  if (splash) { splash.classList.add('finished'); setTimeout(() => splash.remove(), 300); }
});
window.addEventListener('hashchange', () => {
  if (new URLSearchParams(location.hash.slice(1)).has('login')) initialize();
});
