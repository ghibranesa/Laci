/**
 * Laci app.js - v1.0 (rebranded, IV-fixed, hardened & auto-updating PWA)
 * PWA + AES-256-CBC (explicit random IV) + PBKDF2(300k) + IndexedDB/localStorage + Google Drive
 */

/* ═══ CONFIG ═══ */
const CFG = {
  GCI         : '280494613299-vcrnbqvj8ni2pub7gq5q2auodcleb2sf.apps.googleusercontent.com',
  SCOPE       : 'https://www.googleapis.com/auth/drive.appdata',
  DB_KEY      : 'sv_v4_vault',   // dipertahankan agar data lama tetap terbaca otomatis
  META_KEY    : 'sv_v4_meta',
  DRV_FILE    : 'vault_backup.json',
  PBKDF2_ITER : 300000,
  PIN_ITER    : 150000,
  PBKDF2_KS   : 256 / 32,
};

/* ═══ SCHEMA ═══ */
const SCHEMA = {
  home: {
    label: 'Beranda',
    sub: 'Ringkasan brankas dokumen digital'
  },
  identitas: {
    label   : 'Identitas & Kependudukan',
    sub     : 'Data identitas resmi diri kamu',
    docs: [
      { id:'ktp',     label:'Kartu Tanda Penduduk (KTP)',                   type:'both', icon:'id-card',     hint:'Nomor NIK & upload scan/foto KTP' },
      { id:'akta',    label:'Akta Kelahiran',                               type:'file', icon:'scroll',      hint:'Scan atau foto Akta Kelahiran' },
      { id:'kk',      label:'Kartu Keluarga (KK)',                          type:'file', icon:'users',       hint:'Scan atau foto Kartu Keluarga' },
      { id:'npwp',    label:'Nomor Pokok Wajib Pajak (NPWP)',               type:'both', icon:'landmark',    hint:'Nomor NPWP & upload dokumen' },
      { id:'bpjs_kes',label:'Kartu Badan Penyelenggara Jaminan Sosial Kesehatan (BPJS Kesehatan)', type:'both', icon:'heart-pulse', hint:'Nomor peserta & upload kartu' },
      { id:'asal',    label:'Alamat Rumah Asal',                            type:'text', icon:'home',        hint:'Jl. Merdeka No.1, RT/RW 01/01, Kec...' },
      { id:'domisili',label:'Alamat Domisili / Kos',                        type:'text', icon:'map-pin',     hint:'Jl. Kost Nyaman No.12, Kec...' },
    ]
  },
  mobilitas: {
    label   : 'Mobilitas',
    sub     : 'Surat izin & dokumen kendaraan',
    docs: [
      { id:'sim_c', label:'Surat Izin Mengemudi C (SIM C)',                    type:'file', icon:'car',       hint:'Foto atau scan SIM C' },
      { id:'stnk',  label:'Surat Tanda Nomor Kendaraan (STNK)',                type:'file', icon:'file-scan', hint:'Foto atau scan STNK kendaraan' },
    ]
  },
  legalitas: {
    label   : 'Legalitas & Karir',
    sub     : 'Dokumen hukum & keperluan kerja',
    docs: [
      { id:'cv',   label:'Curriculum Vitae (CV)',                              type:'cv',   icon:'scroll-text', hint:'Upload semua versi CV kamu' },
      { id:'skck', label:'Surat Keterangan Catatan Kepolisian (SKCK)',          type:'file', icon:'shield',      hint:'Scan atau foto SKCK' },
      { id:'ak1',  label:'Kartu Tanda Pencari Kerja (Kartu AK-1)',             type:'file', icon:'user-check',  hint:'Kartu AK-1 dari Disnaker' },
    ]
  },
  pendidikan: {
    label   : 'Pendidikan Formal',
    sub     : 'Ijazah, transkrip, dan surat pendidikan',
    docs: [
      { id:'ijazah_d3',    label:'Ijazah Diploma III (D3)',                    type:'file', icon:'graduation-cap', hint:'Ijazah D3' },
      { id:'skl_d3',       label:'Surat Keterangan Lulus Diploma III (SKL D3)',type:'file', icon:'file-check',     hint:'SKL D3' },
      { id:'skpi_d3',      label:'Surat Keterangan Pendamping Ijazah Diploma III (SKPI D3)', type:'file', icon:'file-badge', hint:'SKPI D3' },
      { id:'transkrip_d3', label:'Transkrip Nilai Diploma III',                type:'file', icon:'table-2',        hint:'Transkrip nilai D3' },
      { id:'ijazah_smk',   label:'Ijazah Sekolah Menengah Kejuruan (SMK)',     type:'file', icon:'graduation-cap', hint:'Ijazah SMK' },
      { id:'ijazah_smp',   label:'Ijazah Sekolah Menengah Pertama (SMP)',      type:'file', icon:'graduation-cap', hint:'Ijazah SMP' },
      { id:'ijazah_sd',    label:'Ijazah Sekolah Dasar (SD)',                  type:'file', icon:'graduation-cap', hint:'Ijazah SD' },
    ]
  },
  sertifikasi: {
    label   : 'Sertifikasi & Bahasa',
    sub     : 'Sertifikat kompetensi dan kemampuan bahasa',
    docs: [
      { id:'sertif_komp', label:'Sertifikat Kompetensi Keahlian',             type:'file', icon:'award',     hint:'Sertifikat uji kompetensi' },
      { id:'toeic_tepps', label:'Sertifikat Test of English for International Communication - TEPPS (TOEIC TEPPS)', type:'file', icon:'languages', hint:'Sertifikat TOEIC TEPPS' },
      { id:'toeic_smk',   label:'Sertifikat Test of English for International Communication - SMK (TOEIC SMK)',     type:'file', icon:'languages', hint:'Sertifikat TOEIC SMK' },
      { id:'toefl_smk',   label:'Sertifikat Test of English as a Foreign Language - SMK (TOEFL SMK)',              type:'file', icon:'languages', hint:'Sertifikat TOEFL SMK' },
    ]
  },
  pasfoto: {
    label   : 'Pasfoto Formal',
    sub     : 'Foto resmi untuk berbagai keperluan',
    docs: [
      { id:'foto_merah', label:'Pasfoto Berlatar Merah',  type:'file', icon:'image', hint:'Format JPEG/PNG, latar merah' },
      { id:'foto_biru',  label:'Pasfoto Berlatar Biru',   type:'file', icon:'image', hint:'Format JPEG/PNG, latar biru' },
      { id:'foto_putih', label:'Pasfoto Berlatar Putih',  type:'file', icon:'image', hint:'Format JPEG/PNG, latar putih' },
    ]
  },
  akun: {
    label   : 'Akun & Kredensial',
    sub     : 'Daftar username & kata sandi akun digital',
    note    : 'Berkas di sini ikut terenkripsi AES-256 dan ikut masuk ke cadangan .laci maupun Google Drive. Setelah terunggah, hapus salinan aslinya dari galeri, folder Unduhan, dan riwayat chat.',
    docs: [
      { id:'akun_pdf',  label:'Daftar Akun & Kata Sandi (PDF)',  type:'file', icon:'key-round', hint:'Dokumen PDF berisi username & password akun' },
      { id:'akun_word', label:'Daftar Akun & Kata Sandi (Word)', type:'file', icon:'file-key',  hint:'Dokumen Word (.doc/.docx) berisi username & password akun' },
    ]
  }
};

/* Pengelompokan khusus tampilan Mobile */
const MOBILE_GROUPS = {
  personal: {
    label: 'Personal',
    sub  : 'Identitas kependudukan, kendaraan, pasfoto resmi, dan akun',
    secs : ['identitas', 'mobilitas', 'pasfoto', 'akun']
  },
  profesional: {
    label: 'Profesional',
    sub  : 'Ijazah, sertifikasi, dan dokumen pendukung karir',
    secs : ['legalitas', 'pendidikan', 'sertifikasi']
  }
};

/* ═══ STATE ═══ */
const S = {
  key   : null, kdfSalt: null,
  loggedIn: false, sec: 'home',
  vault : {},
  docId : null, docType: null,
  pfiles: [], cvTags: [],
  driveToken: null, driveFileId: null,
  _saving: false,
};

/* ═══ CRYPTO (dengan Explicit IV) ═══ */
const C = {
  genSalt() {
    return CryptoJS.lib.WordArray.random(16).toString();
  },

  deriveKey(pin, salt) {
    return CryptoJS.PBKDF2(pin, salt, {
      keySize    : CFG.PBKDF2_KS,
      iterations : CFG.PBKDF2_ITER,
      hasher     : CryptoJS.algo.SHA256,
    });
  },

  encWithKey(plaintext, key, salt) {
    const ivWA = CryptoJS.lib.WordArray.random(16);
    const encObj = CryptoJS.AES.encrypt(plaintext, key, {
      iv      : ivWA,
      mode    : CryptoJS.mode.CBC,
      padding : CryptoJS.pad.Pkcs7,
    });
    return {
      ct   : encObj.ciphertext.toString(CryptoJS.enc.Base64),
      iv   : ivWA.toString(CryptoJS.enc.Hex),
      salt : salt,
    };
  },

  enc(plaintext, pin, salt) {
    const key = C.deriveKey(pin, salt);
    return C.encWithKey(plaintext, key, salt);
  },

  decWithKey(ct, key, ivHex) {
    try {
      let cipherParams;
      let options = {
        mode    : CryptoJS.mode.CBC,
        padding : CryptoJS.pad.Pkcs7,
      };

      if (ivHex) {
        options.iv = CryptoJS.enc.Hex.parse(ivHex);
        cipherParams = CryptoJS.lib.CipherParams.create({
          ciphertext: CryptoJS.enc.Base64.parse(ct),
        });
      } else {
        cipherParams = ct;
      }

      const bytes  = CryptoJS.AES.decrypt(cipherParams, key, options);
      const result = bytes.toString(CryptoJS.enc.Utf8);
      return result || null;
    } catch {
      return null;
    }
  },

  dec(ct, pin, salt, ivHex) {
    try {
      const key   = C.deriveKey(pin, salt);
      const plain = C.decWithKey(ct, key, ivHex);
      return plain ? { plain, key } : null;
    } catch {
      return null;
    }
  },

  hashPin(pin, salt) {
    return CryptoJS.PBKDF2(pin, salt + '__pinverify', {
      keySize    : 4,
      iterations : CFG.PIN_ITER,
      hasher     : CryptoJS.algo.SHA256,
    }).toString();
  },
};

/* ═══ STORAGE ═══ */
const DB = (function(){
  let _lf  = typeof localforage !== 'undefined' ? localforage : null;
  let _idb = false;

  async function testIDB(){
    if(!_lf) return false;
    try{ await _lf.setItem('__t__','1'); await _lf.removeItem('__t__'); return true; }
    catch{ return false; }
  }
  function lsGet(k){ try{ return Promise.resolve(localStorage.getItem(k)); }catch{ return Promise.resolve(null); } }
  function lsSet(k,v){ try{ localStorage.setItem(k,v); return Promise.resolve(); }catch(e){ return Promise.reject(e); } }

  return {
    async init(){
      _idb = await testIDB();
      if(!_idb){
        console.warn('Laci: IndexedDB tidak tersedia, fallback ke localStorage.');
      }
    },
    isIDB(){ return _idb; },
    async get(k){
      if(_idb) return _lf.getItem(k);
      const r = await lsGet(k);
      if(r===null) return null;
      try{ return JSON.parse(r); }catch{ return r; }
    },
    async set(k,v){
      if(_idb) return _lf.setItem(k,v);
      return lsSet(k, typeof v==='string'?v:JSON.stringify(v));
    },
    async getMeta(){ return (await DB.get(CFG.META_KEY))||{}; },
    async setMeta(o){ return DB.set(CFG.META_KEY,o); },
    async getRaw(){ return DB.get(CFG.DB_KEY); },
    async setRaw(v){ return DB.set(CFG.DB_KEY,v); },

    async load(pin){
      const raw = await DB.getRaw();
      const meta = await DB.getMeta();
      if(!raw){
        const salt = meta.kdfSalt || C.genSalt();
        S.vault   = {};
        S.kdfSalt = salt;
        S.key     = C.deriveKey(pin, salt);
        return true;
      }
      const rec = (typeof raw === 'object' && raw.ct) ? raw : null;
      if(!rec) return 'legacy';

      const res = C.dec(rec.ct, pin, rec.salt, rec.iv);
      if(!res) return false;
      try{
        S.vault   = JSON.parse(res.plain);
        S.key     = res.key;
        S.kdfSalt = rec.salt;
        return true;
      }catch{
        return false;
      }
    },

    async save(){
      if(!S.key || !S.kdfSalt) return;
      const { ct, iv, salt } = C.encWithKey(JSON.stringify(S.vault), S.key, S.kdfSalt);
      await DB.setRaw({ ct, iv, salt });
      flash();
    }
  };
})();

/* ═══ TOAST ═══ */
function toast(msg, type='info', ms=3000){
  const w  = $('toasts');
  const e  = document.createElement('div');
  const ic = {ok:'check-circle',err:'x-circle',info:'info'}[type]||'info';
  e.className = `toast ${type}`;

  const iconEl = document.createElement('i');
  iconEl.setAttribute('data-lucide', ic);
  iconEl.style.cssText = 'width:14px;height:14px;flex-shrink:0;';

  const textEl = document.createElement('span');
  textEl.textContent = msg;

  e.appendChild(iconEl);
  e.appendChild(textEl);
  w.appendChild(e);
  lucide.createIcons({element:e});
  setTimeout(()=>{ e.style.transition='opacity .22s'; e.style.opacity='0'; setTimeout(()=>e.remove(),240); }, ms);
}

function flash(){
  const e = $('saved-badge');
  if(!e) return;
  e.style.display='flex';
  clearTimeout(e._t);
  e._t = setTimeout(()=>{ e.style.display='none'; }, 2500);
}

/* ═══ MODAL ═══ */
function showModal(id){ const e=$(id); if(e){ e.style.display='flex'; FX.modalIn(id); setTimeout(()=>lucide.createIcons(),30); } }
function hideModal(id){ const e=$(id); if(e) e.style.display='none'; }

/* ═══ UTILS ═══ */
const $ = id => document.getElementById(id);
const esc = s => String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

function showErr(el,msg){ if(el){ el.textContent=msg; el.style.display='block'; } }
function clearErr(el)   { if(el){ el.textContent=''; el.style.display='none'; } }

function showPinLoading(type, label) {
  const btnId   = type === 'setup' ? 'btn-setup'           : 'btn-login';
  const wrapId  = type === 'setup' ? 'setup-loading'       : 'login-loading';
  const labelId = type === 'setup' ? 'setup-loading-label' : 'login-loading-label';
  const inp1Id  = type === 'setup' ? 's-pin1'              : 'l-pin';
  const inp2Id  = type === 'setup' ? 's-pin2'              : null;

  const btn  = $(btnId);
  const wrap = $(wrapId);
  const lbl  = $(labelId);
  if(btn)  { btn.disabled = true; btn.style.opacity = '0.4'; }
  if(wrap) wrap.classList.add('show');
  if(lbl && label) lbl.textContent = label;
  if($(inp1Id)) $(inp1Id).disabled = true;
  if(inp2Id && $(inp2Id)) $(inp2Id).disabled = true;
}

function hidePinLoading(type) {
  const btnId  = type === 'setup' ? 'btn-setup'     : 'btn-login';
  const wrapId = type === 'setup' ? 'setup-loading' : 'login-loading';
  const inp1Id = type === 'setup' ? 's-pin1'        : 'l-pin';
  const inp2Id = type === 'setup' ? 's-pin2'        : null;

  const btn  = $(btnId);
  const wrap = $(wrapId);
  if(btn)  { btn.disabled = false; btn.style.opacity = ''; }
  if(wrap) wrap.classList.remove('show');
  if($(inp1Id)) $(inp1Id).disabled = false;
  if(inp2Id && $(inp2Id)) $(inp2Id).disabled = false;
}

function toB64(file){
  return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=e=>res(e.target.result); r.onerror=rej; r.readAsDataURL(file); });
}
function readTxt(file){
  return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=e=>res(e.target.result); r.onerror=rej; r.readAsText(file); });
}
function guessMime(name='', type=''){
  if(type) return type;
  const ext = (name.split('.').pop() || '').toLowerCase();
  return ({
    pdf :'application/pdf',
    doc :'application/msword',
    docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    png :'image/png', jpg:'image/jpeg', jpeg:'image/jpeg',
  })[ext] || 'application/octet-stream';
}
function b64ToBlob(b64, fallbackMime='application/octet-stream'){
  const parts = b64.includes(',') ? b64.split(',') : [null, b64];
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = (mimeMatch && mimeMatch[1] !== 'application/octet-stream') ? mimeMatch[1] : fallbackMime;
  const bin = atob(parts[1]);
  const buf = new Uint8Array(bin.length);
  for(let i=0; i<bin.length; i++) buf[i] = bin.charCodeAt(i);
  return new Blob([buf], { type: mime });
}
function dlB64(b64, name, mime){
  const blob = b64ToBlob(b64, mime);
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function dateStr(){ const d=new Date(); return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`; }

function mimeIcon(mime=''){
  if(mime.startsWith('image/')) return 'image';
  if(mime.includes('pdf') || mime.includes('word') || mime.includes('doc')) return 'file-text';
  return 'paperclip';
}

function initDrop(id,cb){
  const el=$(id); if(!el) return;
  el.addEventListener('dragover', e=>{ e.preventDefault(); el.classList.add('over'); });
  el.addEventListener('dragleave',()=>el.classList.remove('over'));
  el.addEventListener('drop', e=>{ e.preventDefault(); el.classList.remove('over'); cb(Array.from(e.dataTransfer.files)); });
}

/* ═══ MOTION - GSAP + Lenis ═══
 * Defensif: kalau GSAP/Lenis gagal dimuat atau pengguna memilih "reduce motion",
 * semua fungsi di sini menjadi no-op dan Laci tetap berfungsi normal.
 * Hanya animasi transform/opacity agar ringan di HP.
 */
const FX = (function(){
  const mq     = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches:false };
  const hasG   = () => typeof gsap !== 'undefined';
  const canAni = () => hasG() && !mq.matches;
  let lenis = null, resizeT = null;

  function init(){
    // Modal & sidebar punya scroll sendiri → jangan dibajak Lenis
    document.querySelectorAll('.modal, #sidebar .sidebar-nav').forEach(el => el.setAttribute('data-lenis-prevent',''));

    if(!canAni() || typeof Lenis === 'undefined') return;
    const wrap = $('section-wrap'); if(!wrap) return;

    try{
      // Scroll container Laci adalah #section-wrap (bukan window).
      // content = wrapper supaya padding bawah (bottom-nav) ikut terhitung di batas scroll.
      lenis = new Lenis({
        wrapper: wrap, content: wrap,
        lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: true,
        // syncTouch dibiarkan false → di HP tetap pakai scroll native (lebih mulus di iOS PWA)
      });
      gsap.ticker.add(t => lenis && lenis.raf(t * 1000));
      // JANGAN lagSmoothing(0): PBKDF2 (login/setup) memblokir main-thread beberapa detik tepat sebelum
      // animasi masuk; tanpa lag-smoothing GSAP menganggap waktu itu sudah berlalu & animasi loncat ke akhir.

      // Konten section dirender ulang lewat innerHTML → hitung ulang tinggi scroll
      new MutationObserver(() => {
        clearTimeout(resizeT);
        resizeT = setTimeout(() => lenis && lenis.resize(), 80);
      }).observe(wrap, { childList:true, subtree:true });
    }catch(err){
      console.warn('Laci: Lenis gagal diinisialisasi, memakai scroll native.', err);
      lenis = null;
    }
  }

  function toTop(){
    if(lenis) lenis.scrollTo(0, { immediate:true, force:true });
    else { const w = $('section-wrap'); if(w) w.scrollTop = 0; }
  }

  /* Masuk section: kartu muncul bergantian */
  function enter(secId){
    const c = $('sec-' + secId); if(!c) return;
    toTop();
    if(!canAni()) return;

    const items = c.querySelectorAll('.home-hero, .subsection-title, .sec-note, .doc-card, .cv-item');
    if(items.length){
      gsap.killTweensOf(items);
      // .doc-card punya CSS transition di transform → matikan selama animasi agar tidak "dobel ease"
      gsap.fromTo(items,
        { autoAlpha:0, y:18, transition:'none' },
        { autoAlpha:1, y:0, duration:.55, ease:'power3.out',
          stagger:{ amount:.35 },            // total jeda dibatasi, jumlah kartu berapa pun
          clearProps:'transform,opacity,visibility,transition',
          overwrite:'auto' });
    }

    c.querySelectorAll('[data-count]').forEach(el => {
      const n = Number(el.dataset.count) || 0;
      if(!n) return;
      const o = { v:0 };
      gsap.to(o, { v:n, duration:.9, ease:'power2.out', delay:.15,
        onUpdate:() => { el.textContent = Math.round(o.v); },
        onComplete:() => { el.textContent = n; } });
    });
  }

  /* Modal: overlay fade + panel naik (HP) / zoom halus (desktop) */
  function modalIn(id){
    if(!canAni()) return;
    const ov = $(id); if(!ov) return;
    const m  = ov.querySelector('.modal'); if(!m) return;
    const sheet = window.matchMedia('(max-width: 599px)').matches;
    gsap.killTweensOf([ov, m]);
    gsap.fromTo(ov, { opacity:0 }, { opacity:1, duration:.22, ease:'power1.out', clearProps:'opacity' });
    gsap.fromTo(m,
      sheet ? { yPercent:14, opacity:0 } : { y:20, scale:.97, opacity:0 },
      { yPercent:0, y:0, scale:1, opacity:1, duration:.42, ease:'power3.out', clearProps:'transform,opacity' });
  }

  /* Layar PIN */
  function pinIn(){
    if(!canAni()) return;
    const card = document.querySelector('#screen-pin .pin-card'); if(!card) return;
    gsap.killTweensOf(card);
    gsap.fromTo(card, { y:26, scale:.96, autoAlpha:0 },
      { y:0, scale:1, autoAlpha:1, duration:.7, ease:'power3.out', clearProps:'transform,opacity,visibility' });
  }

  /* Setelah login: topbar, sidebar, dan bottom-nav masuk */
  function appIn(){
    if(!canAni()) return;
    const clear = 'transform,opacity,visibility';
    gsap.fromTo('#topbar', { autoAlpha:0, y:-14 }, { autoAlpha:1, y:0, duration:.5, ease:'power3.out', clearProps:clear });
    gsap.fromTo('#sidebar .sidebar-brand, #sidebar .nav-section-label, #sidebar .nav-item',
      { autoAlpha:0, x:-14 },
      { autoAlpha:1, x:0, duration:.5, ease:'power3.out', stagger:{ amount:.4 }, clearProps:clear });
    gsap.fromTo('#mobile-bottom-nav', { autoAlpha:0, y:24 }, { autoAlpha:1, y:0, duration:.5, delay:.15, ease:'power3.out', clearProps:clear });
  }

  return { init, enter, modalIn, pinIn, appIn, toTop };
})();

/* ═══ EVENT DELEGATION ═══ */
function bindEvents() {
  document.addEventListener('click', e => {
    if (e.target.classList.contains('overlay') && e.target.dataset.overlay) {
      hideModal(e.target.dataset.overlay);
      return;
    }

    const target = e.target.closest('[data-action]');
    if (!target) return;

    const act = target.dataset.action;
    switch (act) {
      case 'setup':         App.setup(); break;
      case 'login':         App.login(); break;
      case 'lock':          App.lock(); break;
      case 'open-sidebar':  App.openSidebar(); break;
      case 'close-sidebar': App.closeSidebar(); break;
      case 'nav':           App.nav(target.dataset.sec, target); break;
      case 'export-vault':  App.exportVault(); break;
      case 'show-import':   App.showImport(); break;
      case 'do-import':     App.doImport(); break;
      case 'show-modal':    showModal(target.dataset.modal); break;
      case 'hide-modal':    hideModal(target.dataset.modal); break;
      case 'trigger-input': $(target.dataset.target)?.click(); break;
      case 'add-tag':       App.addTag(); break;
      case 'rm-tag':        App._rmTag(Number(target.dataset.idx)); break;
      case 'save-doc':      App.saveDoc(); break;
      case 'open-doc':      App.openDoc(target.dataset.id); break;
      case 'copy':          App.copy(target.dataset.id); break;
      case 'preview':       App.preview(target.dataset.id); break;
      case 'dl-doc':        App.dlDoc(target.dataset.id); break;
      case 'dl-file':       App.dlFile(target.dataset.id, Number(target.dataset.idx)); break;
      case 'rm-file':       App._rmFile(target.dataset.id, Number(target.dataset.idx)); break;
      case 'del-cv':        App.delCv(Number(target.dataset.idx)); break;
      case 'confirm-del':   App.confirmDel(target.dataset.id, target.dataset.label); break;
      case 'change-pin':    App.changePin(); break;
      case 'drive-auth':    App.driveAuth(); break;
      case 'drive-backup':  App.driveBackup(); break;
      case 'drive-restore': App.driveRestore(); break;
      case 'drive-logout':  App.driveLogout(); break;
      case 'close-pwa':     $('pwa-banner')?.classList.remove('show'); break;
    }
  });

  $('mdoc-finput')?.addEventListener('change', e => App.onFileSelect(e));
  $('imp-finput')?.addEventListener('change', e => App.onImportFile(e));
}

/* ═══ AUTO-UPDATE SERVICE WORKER ═══ */
function registerAutoUpdateSW() {
  if (!('serviceWorker' in navigator)) return;

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    toast('Laci diperbarui ke versi terbaru…', 'info', 1800);
    setTimeout(() => window.location.reload(), 900);
  });

  navigator.serviceWorker.register('./sw.js').then(reg => {
    // Cek update setiap kali tab/aplikasi kembali aktif
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        reg.update().catch(() => {});
      }
    });
  }).catch(() => {});
}

/* ═══ INIT ═══ */
async function init(){
  await DB.init();
  FX.init();
  bindEvents();
  registerAutoUpdateSW();
  lucide.createIcons();

  let _deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e=>{
    e.preventDefault();
    _deferredPrompt = e;
    $('pwa-banner').classList.add('show');
  });
  $('pwa-install-btn').addEventListener('click', ()=>{
    if(!_deferredPrompt) return;
    _deferredPrompt.prompt();
    _deferredPrompt.userChoice.then(()=>{ _deferredPrompt=null; $('pwa-banner').classList.remove('show'); });
  });

  const meta = await DB.getMeta();

  if(!meta.pinHash){
    $('pin-setup').style.display = 'block';
    $('pin-login').style.display = 'none';
    $('screen-pin').style.display = 'flex';
    $('s-pin2').addEventListener('keydown', e=>{ if(e.key==='Enter') App.setup(); });
  } else {
    $('pin-setup').style.display = 'none';
    $('pin-login').style.display = 'block';
    $('screen-pin').style.display = 'flex';
    buildDots('');
    const lp = $('l-pin');
    lp.addEventListener('input',  e=>buildDots(e.target.value));
    lp.addEventListener('keydown',e=>{ if(e.key==='Enter') App.login(); });
    lp.focus();
  }

  FX.pinIn();

  initDrop('mdoc-drop', files=>files.forEach(f=>App._queueFile(f)));
  initDrop('imp-drop',  files=>{ if(files[0]) App._setImpFile(files[0]); });

  document.addEventListener('keydown', e=>{
    if(e.key==='Escape')['m-doc','m-import','m-drive','m-pin','m-del'].forEach(hideModal);
    if(e.ctrlKey&&e.key==='Enter'&&$('m-doc').style.display!=='none') App.saveDoc();
  });

  const ti=$('mdoc-tag-inp');
  if(ti) ti.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); App.addTag(); } });
}

function buildDots(val){
  const el=$('pin-dots'); if(!el) return;
  const n=Math.max(Math.min(val.length,8),6);
  el.innerHTML=Array.from({length:n},(_,i)=>`<div class="pin-dot ${i<val.length?'on':''}"></div>`).join('');
}

/* ═══ APP ═══ */
const App = {

  /* ── AUTH ── */
  async setup(){
    const p1=$('s-pin1').value, p2=$('s-pin2').value, err=$('s-err');
    clearErr(err);
    if(p1.length<6) return showErr(err,'PIN minimal 6 karakter.');
    if(p1!==p2)     return showErr(err,'Konfirmasi PIN tidak cocok.');

    showPinLoading('setup', 'Menyiapkan enkripsi…');
    await new Promise(r => setTimeout(r, 30));

    try {
      const pinSalt = C.genSalt();
      const kdfSalt = C.genSalt();
      const pinHash = C.hashPin(p1, pinSalt);

      await DB.setMeta({ pinHash, pinSalt, kdfSalt, createdAt: Date.now() });
      S.kdfSalt = kdfSalt;
      S.key     = C.deriveKey(p1, kdfSalt);
      S.vault   = {};

      $('s-pin1').value = '';
      $('s-pin2').value = '';

      await DB.save();
      toast('Laci berhasil dibuat!','ok');
      App._enter();
    } catch(e) {
      hidePinLoading('setup');
      showErr(err, 'Gagal membuat laci: ' + e.message);
      console.error(e);
    }
  },

  async login(){
    const pin=$('l-pin').value, err=$('l-err');
    clearErr(err);
    if(!pin) return showErr(err,'Masukkan PIN terlebih dahulu.');

    showPinLoading('login', 'Memverifikasi PIN…');
    await new Promise(r => setTimeout(r, 30));

    try {
      const meta = await DB.getMeta();
      const isLegacyHash = meta.pinHash && !meta.pinSalt;
      let pinOk = false;

      if(isLegacyHash){
        const sha = CryptoJS.SHA256(pin).toString();
        pinOk = (sha === meta.pinHash);
      } else {
        pinOk = (C.hashPin(pin, meta.pinSalt) === meta.pinHash);
      }

      if(!pinOk){
        hidePinLoading('login');
        return showErr(err,'PIN salah. Coba lagi.');
      }

      const lbl = $('login-loading-label');
      if(lbl) lbl.textContent = 'Membuka kunci laci…';

      const ok = await DB.load(pin);
      $('l-pin').value = '';

      if(ok === 'legacy'){
        hidePinLoading('login');
        return showErr(err,
          'Data ini dibuat di versi lama. Gunakan fitur Impor Cadangan untuk migrasi, ' +
          'atau hapus data browser dan buat laci baru.');
      }
      if(!ok){
        hidePinLoading('login');
        return showErr(err,'Gagal dekripsi. Data mungkin rusak.');
      }

      toast('Laci terbuka!','ok');
      App._enter();
    } catch(e) {
      hidePinLoading('login');
      showErr(err, 'Terjadi kesalahan. Coba lagi.');
      console.error(e);
    }
  },

  lock(){
    S.key=null; S.kdfSalt=null; S.loggedIn=false; S.vault={}; S.driveToken=null;
    $('app').style.display='none';
    $('screen-pin').style.display='flex';
    $('pin-login').style.display='block';
    $('pin-setup').style.display='none';
    $('l-pin').value=''; buildDots('');
    hidePinLoading('login');
    clearErr($('l-err'));
    lucide.createIcons();
    FX.pinIn();
    toast('Laci dikunci.','info');
  },

  _enter(){
    $('screen-pin').style.display='none';
    $('app').style.display='flex';
    S.loggedIn=true;
    App.nav('home', document.querySelector('.nav-item[data-sec="home"]'));
    FX.appIn();
    setTimeout(()=>lucide.createIcons(),80);
  },

  /* ── SIDEBAR ── */
  openSidebar(){
    $('sidebar').classList.add('open');
    $('sidebar-overlay').classList.add('show');
  },
  closeSidebar(){
    $('sidebar').classList.remove('open');
    $('sidebar-overlay').classList.remove('show');
  },

  /* ── NAVIGATION ── */
  nav(secId, el){
    document.querySelectorAll('.sec-content').forEach(s=>s.classList.remove('active'));
    document.querySelectorAll('.nav-item, .bnav-item').forEach(n=>n.classList.remove('active'));

    const sec=$(`sec-${secId}`); if(sec) sec.classList.add('active');
    document.querySelectorAll(`[data-sec="${secId}"]`).forEach(n=>n.classList.add('active'));

    S.sec=secId;
    const m = SCHEMA[secId] || MOBILE_GROUPS[secId];
    $('sec-title').textContent=m?.label||secId;
    $('sec-sub').textContent=m?.sub||'';
    App.render(secId);
    FX.enter(secId);
    App.closeSidebar();
    setTimeout(()=>lucide.createIcons(),60);
  },

  /* ── RENDER ── */
  render(secId){
    const container=$(`sec-${secId}`); if(!container) return;

    if(MOBILE_GROUPS[secId]){
      const grp = MOBILE_GROUPS[secId];
      let hasCv = false;
      container.innerHTML = grp.secs.map(subKey => {
        const subSchema = SCHEMA[subKey];
        if(!subSchema) return '';
        if(subKey === 'legalitas'){
          hasCv = true;
          const rest = subSchema.docs.filter(d => d.id !== 'cv');
          return `
            <div class="subsection-title">Curriculum Vitae</div>
            <div id="cv-list" style="margin-bottom:12px;"></div>
            <div class="subsection-title">${esc(subSchema.label)}</div>
            <div class="doc-grid">${rest.map(d => App._card(d)).join('')}</div>
          `;
        }
        return `
          <div class="subsection-title">${esc(subSchema.label)}</div>
          ${App._note(subSchema)}
          <div class="doc-grid">${subSchema.docs.map(d => App._card(d)).join('')}</div>
        `;
      }).join('');
      if(hasCv) App._renderCv();
      setTimeout(()=>lucide.createIcons(),40);
      return;
    }

    const schema=SCHEMA[secId]; if(!schema) return;
    if(secId==='home'){
      App._renderHome(container);
    } else if(secId==='legalitas'){
      App._renderLegalitas(container, schema);
    } else {
      container.innerHTML=`${App._note(schema)}<div class="doc-grid">${schema.docs.map(d=>App._card(d)).join('')}</div>`;
    }
    setTimeout(()=>lucide.createIcons(),40);
  },

  _note(schema){
    if(!schema?.note) return '';
    return `<div class="sec-note"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg><div>${esc(schema.note)}</div></div>`;
  },

  _renderHome(container){
    const total = Object.keys(S.vault).length;
    const uName = localStorage.getItem('sv_uname') || 'Pengguna';
    const isMobile = window.innerWidth <= 768;

    let htmlAkses = '';
    if(isMobile){
      const icons = { personal:'id-card', profesional:'briefcase' };
      const subHints = {
        personal   : 'KTP, KK, NPWP, BPJS, SIM, STNK, Pasfoto & Akun',
        profesional: 'CV, SKCK, Ijazah, Transkrip & Sertifikasi'
      };
      htmlAkses = ['personal', 'profesional'].map(gKey => {
        const def = MOBILE_GROUPS[gKey];
        const allDocs = def.secs.flatMap(sk => SCHEMA[sk]?.docs || []);
        const filledCount = allDocs.filter(d => {
          const item = S.vault[d.id];
          return !!(item?.value || item?.files?.length);
        }).length;

        return `<div class="doc-card" style="cursor:pointer;" data-action="nav" data-sec="${esc(gKey)}">
          <div class="card-header">
            <div class="card-icon-wrap filled"><i data-lucide="${icons[gKey]}" style="width:16px;height:16px;"></i></div>
            <span style="font-size:0.72rem; color:var(--accent-2); background:var(--accent-bg); border:1px solid rgba(74,210,229,0.22); padding:2px 9px; border-radius:20px;">${filledCount}/${allDocs.length} terisi</span>
          </div>
          <div class="card-label" style="margin-top:4px;">${esc(def.label)}</div>
          <div class="card-hint">${subHints[gKey]}</div>
        </div>`;
      }).join('');
    } else {
      let filledSecs = new Set();
      for(const docId of Object.keys(S.vault)){
        for(const [secKey, secDef] of Object.entries(SCHEMA)){
          if(secDef.docs && secDef.docs.find(d=>d.id===docId)){
            filledSecs.add(secKey); break;
          }
        }
      }

      const icons = { identitas:'id-card', mobilitas:'car', legalitas:'briefcase', pendidikan:'graduation-cap', sertifikasi:'award', pasfoto:'image', akun:'key-round' };

      if(filledSecs.size > 0){
        const activeSecs = Array.from(filledSecs).slice(0, 3);
        htmlAkses = activeSecs.map(secKey => {
          const def = SCHEMA[secKey];
          return `<div class="doc-card" style="cursor:pointer;" data-action="nav" data-sec="${esc(secKey)}">
            <div class="card-icon-wrap filled"><i data-lucide="${icons[secKey]||'folder'}" style="width:16px;height:16px;"></i></div>
            <div class="card-label" style="margin-top:8px;">${esc(def.label)}</div>
            <div class="card-hint">Ketuk untuk membuka kategori</div>
          </div>`;
        }).join('');
      } else {
        htmlAkses = `<div class="doc-card" style="cursor:pointer;" data-action="nav" data-sec="identitas">
          <div class="card-icon-wrap filled"><i data-lucide="id-card" style="width:16px;height:16px;"></i></div>
          <div class="card-label" style="margin-top:8px;">Identitas &amp; Kependudukan</div>
          <div class="card-hint">Mulai simpan KTP, KK, atau NPWP</div>
        </div>`;
      }
    }

    const displayName = uName.includes('@') ? uName.split('@')[0] : uName;

    container.innerHTML = `
      <div class="home-hero">
        <img src="icon-512.png" alt="Laci" class="home-hero-avatar" />
        <div style="min-width:0; flex:1;">
          <div class="ff-head" style="font-size:clamp(0.98rem, 4vw, 1.25rem); font-weight:600; color:var(--text-1); margin-bottom:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; line-height:1.25;" title="Halo, ${esc(uName)}!">Halo, ${esc(displayName)}!</div>
          <div style="font-size:0.8rem; color:var(--text-2); line-height:1.45;">Laci terkunci aman secara offline. Saat ini tersimpan <strong style="color:var(--accent-2);" data-count="${total}">${total}</strong> entri dokumen terenkripsi.</div>
        </div>
      </div>
      <div class="subsection-title">${isMobile ? 'Kategori Dokumen' : 'Kategori Terisi (Akses Cepat)'}</div>
      <div class="doc-grid">
        ${htmlAkses}
      </div>
    `;
  },

  _renderLegalitas(container, schema){
    const rest=schema.docs.filter(d=>d.id!=='cv');
    container.innerHTML=`
      <div class="subsection-title">Curriculum Vitae</div>
      <div id="cv-list"></div>
      <div class="subsection-title">Dokumen Legalitas</div>
      <div class="doc-grid">${rest.map(d=>App._card(d)).join('')}</div>`;
    App._renderCv();
    setTimeout(()=>lucide.createIcons(),40);
  },

  _renderCv(){
    const el=$('cv-list'); if(!el) return;
    const files=S.vault['cv']?.files||[];

    if(!files.length){
      el.innerHTML=`
        <div class="cv-item">
          <div class="cv-item-icon"><i data-lucide="scroll-text" style="width:14px;height:14px;"></i></div>
          <div style="flex:1;">
            <div class="cv-item-name">Belum ada CV tersimpan</div>
          </div>
          <button class="btn btn-primary btn-sm" data-action="open-doc" data-id="cv">+ Upload</button>
        </div>`;
    } else {
      el.innerHTML = files.map((f,i)=>`
        <div class="cv-item">
          <div class="cv-item-icon"><i data-lucide="${mimeIcon(f.mime)}" style="width:14px;height:14px;"></i></div>
          <div style="flex:1;min-width:0;">
            <div class="cv-item-name">${esc(f.name)}</div>
            <div class="cv-item-tags">${(f.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join('')||`<span style="font-size:0.72rem;color:var(--text-3);">Tanpa label</span>`}</div>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <button class="btn btn-ghost btn-icon" data-action="dl-file" data-id="cv" data-idx="${i}" title="Unduh"><i data-lucide="download" style="width:13px;height:13px;"></i></button>
            <button class="btn btn-danger-ghost btn-icon" data-action="del-cv" data-idx="${i}" title="Hapus"><i data-lucide="trash-2" style="width:13px;height:13px;"></i></button>
          </div>
        </div>`).join('') + `<button class="btn btn-secondary" style="width:100%;margin-top:4px;" data-action="open-doc" data-id="cv">
          <i data-lucide="plus" style="width:13px;height:13px;"></i> Tambah Versi CV
        </button>`;
    }
    setTimeout(()=>lucide.createIcons(),30);
  },

  /* ── CARD ── */
  _card(doc){
    const data=S.vault[doc.id];
    const hasTxt =(doc.type==='text'||doc.type==='both')&&!!data?.value;
    const hasFile=(doc.type==='file'||doc.type==='both'||doc.type==='cv')&&!!data?.files?.length;
    const filled =hasTxt||hasFile;

    let thumb='';
    if(hasFile && data.files[0]?.mime?.startsWith('image/')){
      thumb=`<div class="card-thumb"><img src="${esc(data.files[0].b64)}" loading="lazy"/></div>`;
    }

    let txtPrev='';
    if(hasTxt) txtPrev=`<div class="card-text-val" title="${esc(data.value)}">${esc(data.value)}</div>`;

    let fileRow='';
    if(hasFile && !data.files[0]?.mime?.startsWith('image/')){
      const cnt=data.files.length;
      fileRow=`<div class="card-file-row"><i data-lucide="${mimeIcon(data.files[0].mime)}" style="width:13px;height:13px;"></i>${esc(data.files[0].name)}${cnt>1?` <span style="color:var(--text-3);">+${cnt-1} lainnya</span>`:''}</div>`;
    }

    let acts='';
    if(hasTxt) acts+=`<button class="btn btn-ghost btn-sm" data-action="copy" data-id="${doc.id}"><i data-lucide="copy" style="width:12px;height:12px;"></i> Salin</button>`;
    if(hasFile) acts+=`
      <button class="btn btn-ghost btn-sm" data-action="preview" data-id="${doc.id}"><i data-lucide="eye" style="width:12px;height:12px;"></i> Lihat</button>
      <button class="btn btn-ghost btn-sm" data-action="dl-doc" data-id="${doc.id}"><i data-lucide="download" style="width:12px;height:12px;"></i> Unduh</button>`;

    return `<div class="doc-card" id="card-${doc.id}">
      <div class="card-header">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="card-icon-wrap${filled?' filled':''}">
            <i data-lucide="${doc.icon}" style="width:16px;height:16px;"></i>
          </div>
          <div>
            <div class="card-label">${esc(doc.label)}</div>
            <div class="card-hint">${esc(doc.hint)}</div>
          </div>
        </div>
        <div class="status-dot${filled?' filled':''}"></div>
      </div>
      ${thumb}${txtPrev}${fileRow}
      <div class="card-actions">
        ${acts}
        <button class="btn btn-secondary btn-sm" style="margin-left:auto;" data-action="open-doc" data-id="${doc.id}">
          <i data-lucide="${filled?'pencil':'plus'}" style="width:12px;height:12px;"></i> ${filled?'Ubah':'Tambah'}
        </button>
        ${filled?`<button class="btn btn-danger-ghost btn-icon btn-sm" data-action="confirm-del" data-id="${doc.id}" data-label="${esc(doc.label)}"><i data-lucide="trash-2" style="width:12px;height:12px;"></i></button>`:''}
      </div>
    </div>`;
  },

  /* ── COPY ── */
  async copy(id){
    const v=S.vault[id]?.value; if(!v) return;
    try {
      await navigator.clipboard.writeText(v);
      toast('Data berhasil disalin!','ok');
    } catch {
      toast('Gagal menyalin otomatis. Salin secara manual.','err');
    }
  },

  /* ── DOC MODAL ── */
  openDoc(docId){
    let def=null;
    for(const sec of Object.values(SCHEMA)){
      if(sec.docs){ def=sec.docs.find(d=>d.id===docId); }
      if(def) break;
    }
    if(!def) return;

    S.docId=docId; S.docType=def.type; S.pfiles=[]; S.cvTags=[];
    $('mdoc-title').textContent=def.label;
    $('mdoc-sub').textContent=def.hint;
    $('mdoc-text-sec').style.display='none';
    $('mdoc-file-sec').style.display='none';
    $('mdoc-preview').style.display='none';
    $('mdoc-existing').innerHTML='';
    $('mdoc-tags').innerHTML='';
    $('mdoc-tag-inp').value='';
    $('mdoc-finput').value='';

    const existing=S.vault[docId];

    if(def.type==='text'){
      $('mdoc-text-sec').style.display='block';
      $('mdoc-text').value=existing?.value||'';
    } else if(def.type==='both'){
      $('mdoc-text-sec').style.display='block';
      $('mdoc-file-sec').style.display='block';
      $('mdoc-cv-sec').style.display='none';
      $('mdoc-text').value=existing?.value||'';
      if(existing?.files?.length) App._showExisting(existing.files,docId);
    } else {
      $('mdoc-file-sec').style.display='block';
      $('mdoc-cv-sec').style.display=def.type==='cv'?'block':'none';
      if(def.type!=='cv'&&existing?.files?.length) App._showExisting(existing.files,docId);
    }

    showModal('m-doc');
  },

  _showExisting(files,docId){
    $('mdoc-existing').innerHTML=`
      <div style="margin-bottom:8px;">
        <div style="font-size:0.72rem;font-weight:600;color:var(--text-3);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.06em;">File Tersimpan</div>
        ${files.map((f,i)=>`
          <div class="existing-file">
            <i data-lucide="${mimeIcon(f.mime)}" style="width:13px;height:13px;color:var(--accent-2);flex-shrink:0;"></i>
            <span class="existing-file-name">${esc(f.name)}</span>
            <button class="btn btn-ghost btn-icon" data-action="dl-file" data-id="${docId}" data-idx="${i}" title="Unduh"><i data-lucide="download" style="width:12px;height:12px;"></i></button>
            <button class="btn btn-icon" style="background:none;border:none;cursor:pointer;color:var(--text-3);" data-action="rm-file" data-id="${docId}" data-idx="${i}" title="Hapus"><i data-lucide="x" style="width:13px;height:13px;"></i></button>
          </div>`).join('')}
        <div style="font-size:0.72rem;color:var(--text-3);margin-top:8px;padding-top:8px;border-top:1px solid var(--border);">Unggah file baru untuk menambah atau mengganti:</div>
      </div>`;
    setTimeout(()=>lucide.createIcons(),30);
  },

  async _rmFile(docId,idx){
    if(!S.vault[docId]?.files) return;
    S.vault[docId].files.splice(idx,1);
    if(!S.vault[docId].files.length && !S.vault[docId].value) delete S.vault[docId];
    await DB.save();
    App.openDoc(docId);
    App.render(S.sec);
  },

  async onFileSelect(event){
    for(const f of Array.from(event.target.files)) await App._queueFile(f);
  },

  async _queueFile(file){
    const MAX=15*1024*1024;
    if(file.size>MAX){ toast(`${file.name} terlalu besar (maks. 15 MB)`,'err'); return; }
    const mime=guessMime(file.name,file.type);
    let b64=await toB64(file);
    if(!file.type) b64=b64.replace(/^data:[^;,]*/, 'data:'+mime);   // browser tak mengenali tipe → pakai hasil tebakan ekstensi
    S.pfiles.push({name:file.name,b64,mime,tags:[]});

    if(S.pfiles.length===1){
      $('mdoc-preview').style.display='block';
      if(file.type.startsWith('image/')){
        $('mdoc-pimg').src=b64; $('mdoc-pimg').style.display='block'; $('mdoc-pfile').style.display='none';
      } else {
        $('mdoc-pimg').style.display='none'; $('mdoc-pfile').style.display='flex';
        $('mdoc-pfname').textContent=file.name;
      }
      setTimeout(()=>lucide.createIcons(),20);
    }
    toast(`${file.name} siap diunggah`,'info',2000);
  },

  addTag(){
    const inp=$('mdoc-tag-inp'), val=inp.value.trim();
    if(!val||S.cvTags.includes(val)){ inp.value=''; return; }
    S.cvTags.push(val); inp.value='';
    App._renderTags();
  },
  _renderTags(){
    $('mdoc-tags').innerHTML=S.cvTags.map((t,i)=>`
      <span class="tag">${esc(t)}
        <button data-action="rm-tag" data-idx="${i}"><i data-lucide="x" style="width:10px;height:10px;"></i></button>
      </span>`).join('');
    setTimeout(()=>lucide.createIcons(),20);
  },
  _rmTag(i){ S.cvTags.splice(i,1); App._renderTags(); },

  async saveDoc(){
    if(S._saving) return;
    S._saving=true;

    const id=S.docId, type=S.docType;
    const filesToSave=[...S.pfiles];
    S.pfiles=[];

    if(type==='text'){
      const v=$('mdoc-text').value.trim();
      if(!v){ toast('Isian masih kosong.','err'); S._saving=false; return; }
      S.vault[id]={value:v,updatedAt:Date.now()};

    } else if(type==='both'){
      const v=$('mdoc-text').value.trim();
      const existing=S.vault[id]||{};
      const newFiles=[...(existing.files||[]),...filesToSave];
      if(!v&&!newFiles.length){ toast('Isian masih kosong.','err'); S._saving=false; return; }
      S.vault[id]={value:v||existing.value||'',files:newFiles,updatedAt:Date.now()};

    } else if(type==='file'){
      if(!filesToSave.length){ hideModal('m-doc'); S._saving=false; return; }
      S.vault[id]={files:[...(S.vault[id]?.files||[]),...filesToSave],updatedAt:Date.now()};

    } else if(type==='cv'){
      if(!filesToSave.length){ toast('Pilih file CV terlebih dahulu.','err'); S._saving=false; return; }
      const tagged=filesToSave.map(f=>({...f,tags:[...S.cvTags]}));
      S.vault[id]={files:[...(S.vault[id]?.files||[]),...tagged],updatedAt:Date.now()};
    }

    await DB.save();
    S._saving=false;
    hideModal('m-doc');
    App.render(S.sec);
    toast('Data berhasil disimpan ke Laci!','ok');
    setTimeout(()=>lucide.createIcons(),60);
  },

  /* ── PREVIEW & DOWNLOAD ── */
  preview(id){
    const files=S.vault[id]?.files; if(!files?.length) return;
    const f=files[0];
    const mime=(f.mime||'').toLowerCase();
    if(!(mime==='application/pdf' || mime.startsWith('image/'))){
      dlB64(f.b64,f.name,f.mime);
      toast('Format ini tidak bisa dipratinjau di browser, file diunduh.','info',3500);
      return;
    }
    const blob = b64ToBlob(f.b64, f.mime || 'application/octet-stream');
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  },

  dlDoc(id){ const f=S.vault[id]?.files; if(f?.length) f.forEach(file=>dlB64(file.b64,file.name,file.mime)); },
  dlFile(id,idx){ const f=S.vault[id]?.files?.[idx]; if(f) dlB64(f.b64,f.name,f.mime); },

  async delCv(idx){
    const cv=S.vault['cv']; if(!cv?.files) return;
    cv.files.splice(idx,1);
    if(!cv.files.length) delete S.vault['cv'];
    await DB.save();
    App._renderCv();
    toast('CV berhasil dihapus.','ok');
    setTimeout(()=>lucide.createIcons(),30);
  },

  /* ── DELETE ── */
  confirmDel(id,label){
    $('del-title').textContent=`Hapus "${label}"?`;
    $('del-sub').textContent='Data ini akan hilang permanen dari Laci dan tidak bisa dipulihkan.';
    $('del-ok').onclick=()=>{ App.delDoc(id); hideModal('m-del'); };
    showModal('m-del');
  },
  async delDoc(id){
    delete S.vault[id];
    await DB.save();
    App.render(S.sec);
    toast('Data berhasil dihapus.','ok');
    setTimeout(()=>lucide.createIcons(),60);
  },

  /* ── EXPORT / IMPORT ── */
  async exportVault(){
    if(!S.key){ toast('Buka laci terlebih dahulu.','err'); return; }
    const raw=await DB.getRaw();
    if(!raw){ toast('Laci masih kosong.','info'); return; }
    const meta=await DB.getMeta();
    const blob=new Blob([JSON.stringify({version:4,meta,encrypted:raw,exportedAt:Date.now()})],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=Object.assign(document.createElement('a'),{href:url,download:`laci_${dateStr()}.laci`});
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url), 5000);
    toast('File cadangan .laci berhasil diunduh!','ok');
  },

  showImport(){
    window._impFile=null;
    $('imp-drop').innerHTML=`
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="display:block;margin:0 auto 8px;color:var(--text-3);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
      <div class="drop-zone-label">Klik atau seret file .laci / .vault</div>`;
    $('imp-pin').value='';
    clearErr($('imp-err'));
    showModal('m-import');
    setTimeout(()=>lucide.createIcons(),30);
  },

  onImportFile(e){ const f=e.target.files[0]; if(f) App._setImpFile(f); },
  _setImpFile(file){
    window._impFile=file;
    $('imp-drop').innerHTML=`
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:block;margin:0 auto 6px;color:var(--accent-2);"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      <div class="drop-zone-label" style="color:var(--accent-2);">${esc(file.name)}</div>`;
    setTimeout(()=>lucide.createIcons(),20);
  },

  async doImport(){
    const pin=$('imp-pin').value, err=$('imp-err'), file=window._impFile;
    clearErr(err);
    if(!file) return showErr(err,'Pilih file cadangan terlebih dahulu.');
    if(!pin)  return showErr(err,'Masukkan PIN.');
    const txt=await readTxt(file);
    let parsed;
    try{ parsed=JSON.parse(txt); }catch{ return showErr(err,'File rusak atau format tidak dikenali.'); }

    const meta = parsed.meta || {};
    const isLegacyExport = parsed.version < 4 || !meta.pinSalt;

    let pinOk = false;
    if(isLegacyExport && meta.pinHash){
      pinOk = (CryptoJS.SHA256(pin).toString() === meta.pinHash);
    } else if(meta.pinHash && meta.pinSalt){
      pinOk = (C.hashPin(pin, meta.pinSalt) === meta.pinHash);
    }
    if(meta.pinHash && !pinOk) return showErr(err,'PIN salah.');

    const rec = parsed.encrypted;
    let plain = null;
    if(typeof rec === 'object' && rec.ct){
      const res = C.dec(rec.ct, pin, rec.salt, rec.iv);
      plain = res ? res.plain : null;
    } else if(typeof rec === 'string'){
      try{
        const b = CryptoJS.AES.decrypt(rec, pin);
        plain = b.toString(CryptoJS.enc.Utf8) || null;
      }catch{ plain=null; }
    }
    if(!plain) return showErr(err,'Gagal dekripsi. PIN mungkin salah atau file rusak.');

    const newPinSalt = C.genSalt();
    const newKdfSalt = C.genSalt();
    const newPinHash = C.hashPin(pin, newPinSalt);
    const { ct, iv, salt: usedSalt } = C.enc(plain, pin, newKdfSalt);

    await DB.setMeta({ ...meta, pinHash: newPinHash, pinSalt: newPinSalt, kdfSalt: newKdfSalt });
    await DB.setRaw({ ct, iv, salt: usedSalt });
    $('imp-pin').value = '';
    hideModal('m-import');
    toast('Impor berhasil! Silakan masuk kembali dengan PIN kamu.','ok',5000);
    App.lock();
  },

  /* ── CHANGE PIN ── */
  async changePin(){
    const old=$('cp-old').value, n1=$('cp-n1').value, n2=$('cp-n2').value, err=$('cp-err');
    clearErr(err);
    const meta=await DB.getMeta();

    const isLegacyHash = meta.pinHash && !meta.pinSalt;
    let oldOk = false;
    if(isLegacyHash){
      oldOk = (CryptoJS.SHA256(old).toString() === meta.pinHash);
    } else {
      oldOk = (C.hashPin(old, meta.pinSalt) === meta.pinHash);
    }
    if(!oldOk)       return showErr(err,'PIN lama salah.');
    if(n1.length<6)  return showErr(err,'PIN baru minimal 6 karakter.');
    if(n1!==n2)      return showErr(err,'Konfirmasi PIN tidak cocok.');

    const raw=await DB.getRaw();
    let plain = null;
    if(raw && typeof raw === 'object' && raw.ct){
      const res = C.dec(raw.ct, old, raw.salt, raw.iv);
      plain = res ? res.plain : null;
    } else if(raw && typeof raw === 'string'){
      try{ const b=CryptoJS.AES.decrypt(raw, old); plain=b.toString(CryptoJS.enc.Utf8)||null; }catch{}
    }
    if(!plain && raw) return showErr(err,'Gagal dekripsi data lama.');

    const newPinSalt = C.genSalt();
    const newKdfSalt = C.genSalt();
    const newPinHash = C.hashPin(n1, newPinSalt);
    const newKey     = C.deriveKey(n1, newKdfSalt);

    if(plain){
      const { ct, iv, salt: usedSalt } = C.encWithKey(plain, newKey, newKdfSalt);
      await DB.setRaw({ ct, iv, salt: usedSalt });
    }
    await DB.setMeta({ ...meta, pinHash: newPinHash, pinSalt: newPinSalt, kdfSalt: newKdfSalt });

    S.key     = newKey;
    S.kdfSalt = newKdfSalt;
    $('cp-old').value = '';
    $('cp-n1').value  = '';
    $('cp-n2').value  = '';

    hideModal('m-pin');
    toast('PIN Laci berhasil diperbarui!','ok');
  },

  /* ── GOOGLE DRIVE ── */
  driveAuth(){
    if(typeof google==='undefined'||!google?.accounts?.oauth2){
      toast('Google SDK belum siap. Coba refresh.','err'); return;
    }
    const client=google.accounts.oauth2.initTokenClient({
      client_id:CFG.GCI, scope:CFG.SCOPE,
      callback:async resp=>{
        if(resp.error){ toast('Gagal login Google: '+resp.error,'err'); return; }
        S.driveToken=resp.access_token;
        try{
          const u=await(await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:`Bearer ${S.driveToken}`}})).json();
          $('drive-user').textContent=`Terhubung: ${u.email||u.name}`;
          localStorage.setItem('sv_uname', u.name || u.email);
          if(S.sec==='home') App.render('home');
        }catch{ $('drive-user').textContent='Terhubung ke Google'; }
        $('btn-gauth').style.display='none';
        $('btn-glgt').style.display='flex';
        $('btn-gbak').disabled=false;
        $('btn-gres').disabled=false;
        toast('Login Google berhasil!','ok');
      }
    });
    client.requestAccessToken();
  },

  driveLogout(){
    if(S.driveToken&&typeof google!=='undefined') google.accounts.oauth2.revoke(S.driveToken,()=>{});
    S.driveToken=null; S.driveFileId=null;
    $('drive-user').textContent='Belum terhubung ke Google';
    $('btn-gauth').style.display='flex';
    $('btn-glgt').style.display='none';
    $('btn-gbak').disabled=true;
    $('btn-gres').disabled=true;
    toast('Koneksi Google diputus.','info');
  },

  async driveBackup(){
    if(!S.driveToken||!S.key){ toast('Login Google dan buka Laci terlebih dahulu.','err'); return; }
    const raw=await DB.getRaw(); if(!raw){ toast('Laci masih kosong.','info'); return; }
    const meta=await DB.getMeta();
    const payload=JSON.stringify({version:4,meta,encrypted:raw,syncedAt:Date.now()});
    const p=$('drive-prog'),fill=$('drive-prog-fill'),txt=$('drive-prog-txt');
    p.style.display='block'; fill.style.width='20%'; txt.textContent='Menyiapkan file...';
    try{
      if(!S.driveFileId){
        fill.style.width='40%'; txt.textContent='Mengecek backup lama...';
        const ls=await(await fetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name='${CFG.DRV_FILE}'&orderBy=modifiedTime desc&fields=files(id)&t=${Date.now()}`,{headers:{Authorization:`Bearer ${S.driveToken}`}})).json();
        S.driveFileId=ls.files?.[0]?.id||null;
      }

      fill.style.width='60%'; txt.textContent='Inisiasi Upload...';
      const initUrl = S.driveFileId
        ? `https://www.googleapis.com/upload/drive/v3/files/${S.driveFileId}?uploadType=resumable`
        : `https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable`;
      const fileMeta = S.driveFileId ? {} : { name: CFG.DRV_FILE, parents: ['appDataFolder'] };

      const initRes = await fetch(initUrl, {
        method: S.driveFileId ? 'PATCH' : 'POST',
        headers: {
          'Authorization': `Bearer ${S.driveToken}`,
          'Content-Type': 'application/json',
          'X-Upload-Content-Type': 'application/json'
        },
        body: JSON.stringify(fileMeta)
      });
      if(!initRes.ok) throw new Error('Inisiasi ditolak API Google');
      const uploadUrl = initRes.headers.get('Location');

      fill.style.width='80%'; txt.textContent='Mengirim data...';
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: payload
      });

      const resp = await uploadRes.json();
      if(!uploadRes.ok || resp.error) throw new Error(resp.error?.message || 'Data terlalu besar atau jaringan putus');

      if(!S.driveFileId) S.driveFileId=resp.id;
      fill.style.width='100%'; txt.textContent='Selesai!';
      const t=new Date().toLocaleString('id-ID');
      $('drive-time').textContent=`Terakhir sinkronisasi: ${t}`; $('drive-time').style.display='block';
      toast('Data Laci berhasil di-backup ke Google Drive!','ok');
    }catch(e){
      toast('Gagal backup: '+e.message,'err'); console.error(e);
    }
    finally{ setTimeout(()=>{ p.style.display='none'; fill.style.width='0%'; },2500); }
  },

  async driveRestore(){
    if(!S.driveToken){ toast('Login Google terlebih dahulu.','err'); return; }
    const localCount = Object.keys(S.vault||{}).length;
    if(localCount && !confirm(`Restore akan MENGGANTI seluruh isi Laci di perangkat ini (${localCount} entri) dengan data dari Google Drive.\n\nEntri yang belum pernah di-backup akan hilang. Lanjutkan?`)){
      toast('Restore dibatalkan.','info'); return;
    }
    const p=$('drive-prog'),fill=$('drive-prog-fill'),txt=$('drive-prog-txt');
    p.style.display='block'; fill.style.width='30%'; txt.textContent='Mencari backup...';
    try{
      const ls=await(await fetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name='${CFG.DRV_FILE}'&orderBy=modifiedTime desc&fields=files(id)&t=${Date.now()}`,{headers:{Authorization:`Bearer ${S.driveToken}`}})).json();
      const fid=ls.files?.[0]?.id;
      if(!fid){ toast('Belum ada backup di Google Drive.','info'); return; }

      fill.style.width='60%'; txt.textContent='Mengunduh data...';
      const getRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fid}?alt=media&t=${Date.now()}`,{headers:{Authorization:`Bearer ${S.driveToken}`}});
      if(!getRes.ok) throw new Error('Gagal mengunduh dari server');

      const parsed = JSON.parse(await getRes.text());
      const rec = parsed.encrypted;
      let plain = null;
      let usedKey = S.key;

      // 1. Coba buka langsung jika salt sama dengan sesi saat ini
      if(typeof rec === 'object' && rec.ct && rec.salt === S.kdfSalt){
        plain = C.decWithKey(rec.ct, S.key, rec.iv);
      }

      // 2. Jika beda repo/perangkat (salt berbeda), minta PIN backup & derive ulang pakai rec.salt
      if(!plain){
        const backupPin = prompt('Masukkan PIN yang digunakan saat backup ke Google Drive:');
        if(!backupPin){
          toast('Restore dibatalkan.','info');
          return;
        }
        fill.style.width='80%'; txt.textContent='Mendekripsi data...';
        await new Promise(r => setTimeout(r, 30));

        if(typeof rec === 'object' && rec.ct){
          const res = C.dec(rec.ct, backupPin, rec.salt, rec.iv);
          if(res){
            plain = res.plain;
            usedKey = res.key;
          }
        } else if(typeof rec === 'string'){
          // Kompatibilitas backup versi lama (format OpenSSL string)
          try{
            const b = CryptoJS.AES.decrypt(rec, backupPin);
            plain = b.toString(CryptoJS.enc.Utf8) || null;
          }catch{ plain = null; }
        }
      }

      if(!plain){
        toast('PIN backup salah atau file di Google Drive rusak.','err',5000);
        return;
      }

      const meta = parsed.meta || {};
      if(typeof rec === 'object' && rec.ct){
        await DB.setMeta(meta);
        await DB.setRaw(rec);
        S.key = usedKey;
        S.kdfSalt = rec.salt;
      } else {
        // Jika backup format lama, simpan ulang dengan enkripsi terbaru memakai S.key aktif
        S.vault = JSON.parse(plain);
        await DB.save();
      }

      S.vault = JSON.parse(plain);
      S.driveFileId = fid;
      fill.style.width='100%'; txt.textContent='Restore selesai!';
      hideModal('m-drive');
      App.render(S.sec);
      toast('Data berhasil ditarik dari Google Drive!','ok');
    }catch(e){
      toast('Gagal restore: '+e.message,'err'); console.error(e);
    }
    finally{ setTimeout(()=>{ p.style.display='none'; fill.style.width='0%'; },2500); }
  },
};

/* ═══ BOOT ═══ */
function waitReady(cb,n){
  n=n||0;
  var miss=[];
  if(typeof lucide==='undefined')      miss.push('Lucide');
  if(typeof localforage==='undefined') miss.push('localForage');
  if(typeof CryptoJS==='undefined')    miss.push('CryptoJS');
  if(!miss.length){ cb(); return; }
  if(n>100){
    document.body.style.cssText='display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;background:#06090e;';
    document.body.innerHTML=`<div style="text-align:center;padding:24px;max-width:320px;">
      <div style="font-size:0.9rem;color:#94a3b8;margin-bottom:16px;">Gagal memuat: <strong>${miss.join(', ')}</strong><br><br>Coba matikan Tracking Prevention / Ad Blocker, atau buka di Chrome/Firefox.</div>
      <button id="btn-reload-err" style="padding:10px 24px;background:#f4f7fa;color:#06090e;font-weight:600;border:none;border-radius:10px;cursor:pointer;font-size:0.85rem;">Refresh</button>
    </div>`;
    document.getElementById('btn-reload-err')?.addEventListener('click', () => location.reload());
    return;
  }
  setTimeout(()=>waitReady(cb,n+1),100);
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',()=>waitReady(init));
} else {
  waitReady(init);
}