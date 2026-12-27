/* ज्ञान ज्योति — इन-ऐप आवाज़ नोट्स व स्वाइप रिकॉर्डिंग्स डेक (v111, 27 Dec 2026)
 * 100% ऑफ़लाइन IndexedDB (tgt_voice_notes_v1) — कोई बाहरी फ़ोल्डर नहीं, कोई भारी Firebase अपलोड नहीं।
 * प्रोफ़ाइल-वार अलग (मंजू / प्रियंका / XYZ), हर सवाल पर 1+ रिकॉर्डिंग्स, ऑटो-सेव सुरक्षा, और एक जगह स्वाइप रिवीज़न।
 */
(function () {
  'use strict';

  const DB_NAME = 'tgt_voice_notes_v1';
  const DB_VER = 1;
  const IDX_PREFIX = 'tgt_vn_idx_v1_';
  const SEC_META = {
    sk: { lbl: 'संस्कृत', ico: '🕉️', bg: '#FFF7ED', bd: '#FED7AA', fg: '#C2410C' },
    hi: { lbl: 'हिन्दी', ico: '📝', bg: '#EEF2FF', bd: '#C7D2FE', fg: '#4338CA' },
    nc: { lbl: 'NCERT किताब', ico: '📖', bg: '#EFF6FF', bd: '#BFDBFE', fg: '#1E40AF' },
    gd: { lbl: 'Group D', ico: '🔬', bg: '#F0FDFA', bd: '#99F6E4', fg: '#0F766E' },
    up: { lbl: 'UP GK', ico: '📦', bg: '#F0F9FF', bd: '#BAE6FD', fg: '#0369A1' }
  };

  let dbPromise = null;
  let REC = null;        /* Active MediaRecorder session */
  let PLAY = null;       /* Active Audio playback session */
  let MOUNT = null;      /* Currently mounted inline slot: { el, qCtx } */
  let HUB = null;        /* Active full-screen Recordings Hub state */
  let toastTimer = null;
  let persistAsked = false;
  let lastPopTs = 0;

  /* ===== Helpers ===== */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getUid() {
    try {
      const raw = localStorage.getItem('tgt_gk_active_user_v1');
      if (!raw) return 'm';
      let u = raw;
      try { u = JSON.parse(raw); } catch (_) {}
      return (u === 'p' || u === 'x') ? u : 'm';
    } catch (_) { return 'm'; }
  }

  function qUidKeyOf(uid, qKey) { return uid + '|' + qKey; }

  function isSepiaNow() {
    try {
      if (document.querySelector('.sepia, .sepia-night')) return true;
      const u = getUid();
      const raw = localStorage.getItem('tgt_gk_sepia_v1_' + u) || localStorage.getItem('tgt_sk_sepia_v1');
      return raw === 'true' || raw === '1';
    } catch (_) { return false; }
  }

  function fmtDur(ms) {
    const s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    const m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function fmtRecClock(ms) {
    const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function fmtWhen(ts) {
    if (!ts) return '';
    try {
      const d = new Date(ts), now = new Date();
      const tStr = d.toLocaleTimeString('hi-IN', { hour: 'numeric', minute: '2-digit' });
      const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
      if (sameDay) return 'आज ' + tStr;
      const yest = new Date(now.getTime() - 86400000);
      if (d.getFullYear() === yest.getFullYear() && d.getMonth() === yest.getMonth() && d.getDate() === yest.getDate()) return 'कल ' + tStr;
      const mon = ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'][d.getMonth()];
      return d.getDate() + ' ' + mon + ', ' + tStr;
    } catch (_) { return ''; }
  }

  function askPersistOnce() {
    if (persistAsked) return;
    persistAsked = true;
    try {
      if (navigator.storage && typeof navigator.storage.persist === 'function') {
        navigator.storage.persist().catch(() => {});
      }
    } catch (_) {}
  }

  /* ===== Fast Synchronous LocalStorage Index (Zero-Lag Badges) ===== */
  function readIdx(uid) {
    const u = uid || getUid();
    try {
      const r = localStorage.getItem(IDX_PREFIX + u);
      if (r) {
        const p = JSON.parse(r);
        if (p && typeof p === 'object' && p.byQ) return p;
      }
    } catch (_) {}
    return { byQ: {}, bySec: {}, totalQ: 0, totalNotes: 0 };
  }

  function writeIdx(uid, idxObj) {
    const u = uid || getUid();
    try { localStorage.setItem(IDX_PREFIX + u, JSON.stringify(idxObj)); } catch (_) {}
    refreshBadgesInDom();
    try {
      window.dispatchEvent(new CustomEvent('tgt-vn-change', { detail: { uid: u, idx: idxObj } }));
    } catch (_) {}
  }

  function refreshBadgesInDom() {
    const idx = readIdx();
    document.querySelectorAll('[data-vn-badge]').forEach(el => {
      const sec = el.getAttribute('data-vn-badge') || 'all';
      const n = sec === 'all' ? (idx.totalQ || 0) : ((idx.bySec && idx.bySec[sec]) || 0);
      const hideZero = el.getAttribute('data-vn-hide-zero') === '1';
      el.textContent = hideZero ? (n > 0 ? String(n) : '') : String(n);
      if (hideZero) el.style.display = n > 0 ? '' : 'none';
    });
    document.querySelectorAll('[data-vn-sub]').forEach(el => {
      const nq = idx.totalQ || 0, nn = idx.totalNotes || 0;
      el.textContent = nq > 0
        ? (nq + ' सवाल · कुल ' + nn + ' रिकॉर्डिंग्स · स्वाइप करके सुनें')
        : 'किसी भी सवाल पर बोलकर सहेजें — सब यहाँ मिलेंगे';
    });
  }

  /* ===== IndexedDB Layer ===== */
  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') { reject(new Error('no-idb')); return; }
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('notes')) {
          const ns = db.createObjectStore('notes', { keyPath: 'id' });
          ns.createIndex('uid', 'uid', { unique: false });
          ns.createIndex('qUidKey', 'qUidKey', { unique: false });
        }
        if (!db.objectStoreNames.contains('qmeta')) {
          const ms = db.createObjectStore('qmeta', { keyPath: 'qUidKey' });
          ms.createIndex('uid', 'uid', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => { dbPromise = null; reject(req.error || new Error('idb-open')); };
    });
    return dbPromise;
  }

  function idbTx(stores, mode, fn) {
    return openDb().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      let out;
      try { out = fn(tx); } catch (e) { reject(e); return; }
      tx.oncomplete = () => resolve(out && typeof out.result !== 'undefined' ? out.result : out);
      tx.onerror = () => reject(tx.error || new Error('idb-tx'));
      tx.onabort = () => reject(tx.error || new Error('idb-abort'));
    }));
  }

  async function dbGetNotesForQ(uid, qKey) {
    try {
      const key = qUidKeyOf(uid, qKey);
      const list = await idbTx(['notes'], 'readonly', tx => tx.objectStore('notes').index('qUidKey').getAll(key));
      return (list || []).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    } catch (_) { return []; }
  }

  async function dbGetAllForUser(uid) {
    try {
      const [notes, metas] = await Promise.all([
        idbTx(['notes'], 'readonly', tx => tx.objectStore('notes').index('uid').getAll(uid)),
        idbTx(['qmeta'], 'readonly', tx => tx.objectStore('qmeta').index('uid').getAll(uid))
      ]);
      return { notes: notes || [], metas: metas || [] };
    } catch (_) { return { notes: [], metas: [] }; }
  }

  async function rebuildIdxFromDb(uid) {
    const u = uid || getUid();
    try {
      const notes = await idbTx(['notes'], 'readonly', tx => tx.objectStore('notes').index('uid').getAll(u));
      const byQ = {}, secQ = { sk: {}, hi: {}, gd: {}, up: {} };
      (notes || []).forEach(n => {
        if (!n || !n.qKey) return;
        byQ[n.qKey] = (byQ[n.qKey] || 0) + 1;
        const sc = n.sec || (String(n.qKey).split(':')[0]) || 'up';
        if (!secQ[sc]) secQ[sc] = {};
        secQ[sc][n.qKey] = 1;
      });
      const bySec = {};
      Object.keys(secQ).forEach(k => { bySec[k] = Object.keys(secQ[k]).length; });
      const idxObj = {
        byQ: byQ,
        bySec: bySec,
        totalQ: Object.keys(byQ).length,
        totalNotes: (notes || []).length
      };
      const prev = JSON.stringify(readIdx(u));
      if (JSON.stringify(idxObj) !== prev) writeIdx(u, idxObj);
      else refreshBadgesInDom();
      return idxObj;
    } catch (_) {
      return readIdx(u);
    }
  }

  async function dbSaveNote(uid, qCtx, blob, durMs, mime) {
    askPersistOnce();
    const now = Date.now();
    const qUidKey = qUidKeyOf(uid, qCtx.qKey);
    const note = {
      id: uid + ':' + now + ':' + Math.random().toString(36).slice(2, 7),
      uid: uid,
      qKey: qCtx.qKey,
      qUidKey: qUidKey,
      sec: qCtx.sec || 'up',
      createdAt: now,
      durMs: Math.max(500, Math.round(durMs || 0)),
      mime: mime || (blob && blob.type) || 'audio/webm',
      blob: blob
    };
    const meta = {
      qUidKey: qUidKey,
      uid: uid,
      qKey: qCtx.qKey,
      sec: qCtx.sec || 'up',
      srcTitle: String(qCtx.srcTitle || ''),
      qNum: String(qCtx.qNum || ''),
      topic: String(qCtx.topic || ''),
      q: String(qCtx.q || ''),
      o: Array.isArray(qCtx.o) ? qCtx.o.map(x => String(x == null ? '' : x)) : [],
      a: typeof qCtx.a === 'number' ? qCtx.a : -1,
      e: String(qCtx.e || ''),
      t: String(qCtx.t || ''),
      href: String(qCtx.href || ''),
      optLabels: Array.isArray(qCtx.optLabels) ? qCtx.optLabels.slice(0, 6) : ['1', '2', '3', '4'],
      updatedAt: now
    };
    await idbTx(['notes', 'qmeta'], 'readwrite', tx => {
      tx.objectStore('notes').put(note);
      tx.objectStore('qmeta').put(meta);
    });
    await rebuildIdxFromDb(uid);
    return note;
  }

  async function dbDeleteNote(uid, noteId, qKey) {
    const qUidKey = qUidKeyOf(uid, qKey);
    await idbTx(['notes'], 'readwrite', tx => {
      tx.objectStore('notes').delete(noteId);
    });
    const rem = await dbGetNotesForQ(uid, qKey);
    if (!rem.length) {
      await idbTx(['qmeta'], 'readwrite', tx => {
        tx.objectStore('qmeta').delete(qUidKey);
      });
    }
    await rebuildIdxFromDb(uid);
    return rem;
  }

  /* ===== WebM Duration Header Patch (fixes Chrome seek bar on MediaRecorder WebM blobs) ===== */
  async function patchWebmDuration(blob, ms) {
    try {
      if (!blob || !blob.size || (blob.type && blob.type.indexOf('webm') < 0)) return blob;
      const head = new Uint8Array(await blob.slice(0, Math.min(blob.size, 256 * 1024)).arrayBuffer());
      const vlen = b => { for (let n = 1; n <= 8; n++) if (b & (0x80 >> (n - 1))) return n; return 0; };
      const rdId = o => { const n = vlen(head[o]); if (!n || n > 4) throw 0; let v = 0; for (let k = 0; k < n; k++) v = v * 256 + head[o + k]; return { v, n }; };
      const rdSz = o => { const n = vlen(head[o]); if (!n) throw 0; let v = head[o] & (0xff >> n), unk = (v === (0xff >> n)); for (let k = 1; k < n; k++) { v = v * 256 + head[o + k]; if (head[o + k] !== 0xff) unk = false; } return { v, n, unk }; };
      let o = 0;
      const e1 = rdId(o); if (e1.v !== 0x1A45DFA3) return blob;
      const s1 = rdSz(o + e1.n); o += e1.n + s1.n + s1.v;
      const sg = rdId(o); if (sg.v !== 0x18538067) return blob;
      const ss = rdSz(o + sg.n); if (!ss.unk) return blob;
      let c = o + sg.n + ss.n, info = null;
      while (c < head.length - 12) {
        const id = rdId(c), sz = rdSz(c + id.n);
        if (sz.unk) break;
        if (id.v === 0x1549A966) { info = { at: c, hl: id.n + sz.n, len: sz.v }; break; }
        if (id.v === 0x1F43B675) break;
        c += id.n + sz.n + sz.v;
      }
      if (!info || info.at + info.hl + info.len > head.length) return blob;
      const body = head.slice(info.at + info.hl, info.at + info.hl + info.len);
      let scale = 1000000, p = 0;
      while (p < body.length) {
        const n = vlen(body[p]); if (!n || n > 4) return blob;
        let id = 0; for (let k = 0; k < n; k++) id = id * 256 + body[p + k];
        const sn = vlen(body[p + n]); if (!sn) return blob;
        let v = body[p + n] & (0xff >> sn); for (let k = 1; k < sn; k++) v = v * 256 + body[p + n + k];
        if (id === 0x4489) return blob;
        if (id === 0x2AD7B1) { let x = 0; for (let k = 0; k < v; k++) x = x * 256 + body[p + n + sn + k]; scale = x || 1000000; }
        p += n + sn + v;
      }
      const dur = new Uint8Array(11);
      dur[0] = 0x44; dur[1] = 0x89; dur[2] = 0x88;
      new DataView(dur.buffer).setFloat64(3, (ms || 1000) * 1000000 / scale, false);
      const nl = info.len + dur.length, hd = new Uint8Array(4 + 8);
      hd.set([0x15, 0x49, 0xA9, 0x66], 0); hd[4] = 0x01;
      let x = nl; for (let k = 11; k >= 5; k--) { hd[k] = x & 0xff; x = Math.floor(x / 256); }
      return new Blob([blob.slice(0, info.at), hd, body, dur, blob.slice(info.at + info.hl + info.len)], { type: blob.type });
    } catch (_) { return blob; }
  }

  /* ===== Toast ===== */
  function showToast(msg) {
    let el = document.getElementById('vnToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vnToast';
      el.className = 'vn-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    if (toastTimer) clearTimeout(toastTimer);
    el.textContent = msg;
    el.classList.add('show');
    toastTimer = setTimeout(() => { el.classList.remove('show'); }, 2700);
  }

  /* ===== Audio Playback Manager ===== */
  function stopPlay(silent) {
    if (!PLAY) return;
    const p = PLAY;
    PLAY = null;
    try { p.audio.pause(); } catch (_) {}
    try { if (p.url) URL.revokeObjectURL(p.url); } catch (_) {}
    if (!silent) syncPlayUi();
  }

  function syncPlayUi() {
    document.querySelectorAll('[data-vn-note]').forEach(row => {
      const id = row.getAttribute('data-vn-note');
      const durMs = Number(row.getAttribute('data-vn-dur') || 0);
      const btn = row.querySelector('.vn-pbtn');
      const rng = row.querySelector('.vn-rng');
      const tm = row.querySelector('.vn-tm');
      const isMe = !!(PLAY && PLAY.id === id);
      const playing = isMe && !PLAY.audio.paused && !PLAY.audio.ended;
      row.classList.toggle('is-playing', isMe);
      if (btn) {
        btn.innerHTML = playing ? '⏸ <span>रोकें</span>' : '▶ <span>सुनें</span>';
        btn.setAttribute('aria-label', playing ? 'रोकें' : 'सुनें');
        btn.classList.toggle('on', playing);
      }
      if (isMe) {
        const dSec = (PLAY.audio.duration && isFinite(PLAY.audio.duration) && PLAY.audio.duration > 0)
          ? PLAY.audio.duration : Math.max(0.5, durMs / 1000);
        const cSec = Math.min(dSec, Math.max(0, PLAY.audio.currentTime || 0));
        if (rng && document.activeElement !== rng) {
          rng.value = String(Math.round((cSec / dSec) * 1000));
        }
        if (tm) tm.textContent = fmtDur(cSec * 1000) + ' / ' + fmtDur(dSec * 1000);
      } else {
        if (rng && document.activeElement !== rng) rng.value = '0';
        if (tm) tm.textContent = fmtDur(durMs);
      }
    });
  }

  function togglePlayNote(noteObj) {
    if (!noteObj || !noteObj.id) return;
    if (REC && !REC.stopping) {
      showToast('पहले चल रही रिकॉर्डिंग सहेजें या रद्द करें');
      return;
    }
    if (PLAY && PLAY.id === noteObj.id) {
      if (PLAY.audio.paused || PLAY.audio.ended) {
        if (PLAY.audio.ended) { try { PLAY.audio.currentTime = 0; } catch (_) {} }
        PLAY.audio.play().catch(() => { showToast('आवाज़ चलाने के लिए फिर से टैप करें'); });
      } else {
        PLAY.audio.pause();
      }
      syncPlayUi();
      return;
    }
    stopPlay(true);
    if (!noteObj.blob) { showToast('रिकॉर्डिंग फ़ाइल नहीं मिली'); syncPlayUi(); return; }
    let url = '';
    try { url = URL.createObjectURL(noteObj.blob); } catch (_) { showToast('ऑडियो नहीं खुल पाया'); return; }
    const audio = new Audio(url);
    audio.preload = 'metadata';
    PLAY = { id: noteObj.id, qKey: noteObj.qKey, audio: audio, url: url, durMs: noteObj.durMs || 0 };
    audio.addEventListener('timeupdate', syncPlayUi);
    audio.addEventListener('play', syncPlayUi);
    audio.addEventListener('pause', syncPlayUi);
    audio.addEventListener('ended', () => {
      if (PLAY && PLAY.id === noteObj.id) {
        try { audio.currentTime = 0; } catch (_) {}
        syncPlayUi();
      }
    });
    audio.addEventListener('error', () => {
      if (PLAY && PLAY.id === noteObj.id) {
        stopPlay();
        showToast('यह ऑडियो इस फ़ोन में नहीं चल पाया');
      }
    });
    syncPlayUi();
    const pr = audio.play();
    if (pr && typeof pr.catch === 'function') {
      pr.catch(() => { syncPlayUi(); });
    }
  }

  function seekPlayNote(noteId, permille, durMs) {
    if (!PLAY || PLAY.id !== noteId) return;
    const dSec = (PLAY.audio.duration && isFinite(PLAY.audio.duration) && PLAY.audio.duration > 0)
      ? PLAY.audio.duration : Math.max(0.5, (durMs || PLAY.durMs || 1000) / 1000);
    const t = Math.max(0, Math.min(dSec, (Number(permille) / 1000) * dSec));
    try { PLAY.audio.currentTime = t; } catch (_) {}
    syncPlayUi();
  }

  /* ===== Audio Recorder Manager ===== */
  function pickMime() {
    if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
    const cands = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
    for (let i = 0; i < cands.length; i++) {
      try { if (MediaRecorder.isTypeSupported(cands[i])) return cands[i]; } catch (_) {}
    }
    return '';
  }

  function recElapsedMs(r) {
    if (!r) return 0;
    return r.accMs + (r.paused ? 0 : Math.max(0, Date.now() - r.segStart));
  }

  function tickRecClock() {
    if (!REC) return;
    const str = fmtRecClock(recElapsedMs(REC));
    document.querySelectorAll('.vn-rec-tm').forEach(el => { el.textContent = str; });
  }

  async function startRec(qCtx, containerEl) {
    if (!qCtx || !qCtx.qKey) return;
    if (REC && !REC.stopping) {
      if (REC.qCtx.qKey === qCtx.qKey) return;
      await finishRec(true);
    }
    stopPlay();
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
      showToast('⚠️ इस ब्राउज़र में माइक रिकॉर्डिंग उपलब्ध नहीं है');
      return;
    }
    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e1) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e2) {
        const nm = e2 && e2.name || '';
        if (nm === 'NotAllowedError' || nm === 'PermissionDeniedError') {
          showToast('🎙️ माइक की अनुमति बंद है — ब्राउज़र सेटिंग में माइक चालू करें');
        } else {
          showToast('⚠️ माइक चालू नहीं हो पाया');
        }
        return;
      }
    }

    const mime = pickMime();
    const opts = { audioBitsPerSecond: 24000 };
    if (mime) opts.mimeType = mime;
    let mr = null;
    try { mr = new MediaRecorder(stream, opts); }
    catch (_) {
      try { mr = new MediaRecorder(stream); }
      catch (e3) {
        stream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
        showToast('⚠️ रिकॉर्डर शुरू नहीं हो पाया');
        return;
      }
    }

    const uid = getUid();
    const r = {
      uid: uid,
      qCtx: Object.assign({}, qCtx),
      stream: stream,
      mr: mr,
      mime: mr.mimeType || mime || 'audio/webm',
      parts: [],
      accMs: 0,
      segStart: Date.now(),
      paused: false,
      stopping: false,
      cancelled: false,
      autoSaved: false,
      iv: null,
      donePromise: null,
      _resolveDone: null
    };
    r.donePromise = new Promise(res => { r._resolveDone = res; });
    REC = r;

    mr.ondataavailable = e => {
      if (e && e.data && e.data.size > 0) r.parts.push(e.data);
    };
    mr.onerror = () => {
      if (REC === r && !r.stopping) finishRec(true);
    };
    mr.onstop = async () => {
      if (r.iv) { clearInterval(r.iv); r.iv = null; }
      try { r.stream.getTracks().forEach(t => t.stop()); } catch (_) {}
      const totalMs = recElapsedMs(r);
      const wasCancelled = r.cancelled;
      const wasAuto = r.autoSaved;
      if (REC === r) REC = null;
      let savedNote = null;
      if (!wasCancelled && r.parts.length > 0 && totalMs >= 350) {
        try {
          const baseType = (r.mime || 'audio/webm').split(';')[0];
          let blob = new Blob(r.parts, { type: baseType });
          blob = await patchWebmDuration(blob, totalMs + 150);
          savedNote = await dbSaveNote(r.uid, r.qCtx, blob, totalMs, baseType);
          showToast(wasAuto ? '💾 आवाज़ नोट अपने-आप सहेज लिया गया!' : ('✅ आवाज़ नोट सहेजा गया (' + fmtDur(totalMs) + ')'));
        } catch (_) {
          showToast('⚠️ आवाज़ नोट सहेजने में दिक्कत आई');
        }
      } else if (wasCancelled) {
        showToast('रिकॉर्डिंग रद्द की गई');
      } else if (wasAuto) {
        /* Very short accidental recording discarded quietly */
      } else {
        showToast('रिकॉर्डिंग बहुत छोटी थी — फिर से बोलें');
      }
      if (r._resolveDone) r._resolveDone(savedNote);
      refreshCurrentViews(r.qCtx.qKey);
    };

    stream.getAudioTracks().forEach(t => {
      t.onended = () => { if (REC === r && !r.stopping) finishRec(true); };
    });

    try { mr.start(1000); }
    catch (_) {
      try { mr.start(); }
      catch (_) {
        stream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
        REC = null;
        showToast('⚠️ रिकॉर्डिंग शुरू नहीं हुई');
        return;
      }
    }

    r.iv = setInterval(tickRecClock, 250);
    if (containerEl) {
      await renderSlot(containerEl, r.qCtx);
      try { containerEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
    } else if (HUB) renderHub();
    else refreshCurrentViews(r.qCtx.qKey);
  }

  function pauseResumeRec() {
    const r = REC;
    if (!r || r.stopping) return;
    try {
      if (r.paused) {
        if (r.mr.state === 'paused' && typeof r.mr.resume === 'function') r.mr.resume();
        r.segStart = Date.now();
        r.paused = false;
      } else {
        if (r.mr.state === 'recording' && typeof r.mr.pause === 'function') r.mr.pause();
        r.accMs += Math.max(0, Date.now() - r.segStart);
        r.paused = true;
      }
    } catch (_) {}
    refreshCurrentViews(r.qCtx.qKey);
  }

  function finishRec(isAuto) {
    const r = REC;
    if (!r) return Promise.resolve(null);
    if (r.stopping) return r.donePromise;
    if (!r.paused) {
      r.accMs += Math.max(0, Date.now() - r.segStart);
      r.paused = true;
    }
    r.stopping = true;
    r.autoSaved = !!isAuto;
    try {
      if (r.mr && r.mr.state !== 'inactive') r.mr.stop();
      else if (r._resolveDone) r._resolveDone(null);
    } catch (_) {
      if (r._resolveDone) r._resolveDone(null);
    }
    return r.donePromise;
  }

  function cancelRec() {
    const r = REC;
    if (!r || r.stopping) return;
    r.cancelled = true;
    r.stopping = true;
    try {
      if (r.mr && r.mr.state !== 'inactive') r.mr.stop();
      else {
        if (r.iv) clearInterval(r.iv);
        r.stream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
        REC = null;
        refreshCurrentViews(r.qCtx.qKey);
      }
    } catch (_) {
      REC = null;
      refreshCurrentViews(r.qCtx.qKey);
    }
  }

  /* Auto-save on tab background / phone call / page close */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && REC && !REC.stopping) finishRec(true);
  });
  window.addEventListener('pagehide', () => {
    if (REC && !REC.stopping) finishRec(true);
    stopPlay(true);
  });

  /* ===== Inline Question Slot Renderer ===== */
  function buildNotesListHtml(notes, noteMap, compact) {
    return notes.map((n, idx) => {
      noteMap[n.id] = n;
      const isPlaying = !!(PLAY && PLAY.id === n.id && !PLAY.audio.paused && !PLAY.audio.ended);
      return '<div class="vn-note' + (PLAY && PLAY.id === n.id ? ' is-playing' : '') + '" data-vn-note="' + esc(n.id) + '" data-vn-dur="' + (n.durMs || 0) + '">' +
        '<div class="vn-ntop">' +
          '<span class="vn-nmeta"><b>#' + (idx + 1) + '</b> · ' + esc(fmtWhen(n.createdAt)) + '</span>' +
          '<span class="vn-delwrap" data-vn-delbox="' + esc(n.id) + '">' +
            '<button type="button" class="vn-del" data-vn-act="ask-del" data-id="' + esc(n.id) + '" aria-label="रिकॉर्डिंग हटाएँ">🗑️</button>' +
          '</span>' +
        '</div>' +
        '<div class="vn-nrow">' +
          '<button type="button" class="vn-pbtn' + (isPlaying ? ' on' : '') + '" data-vn-act="play" data-id="' + esc(n.id) + '" aria-label="' + (isPlaying ? 'रोकें' : 'सुनें') + '">' + (isPlaying ? '⏸ <span>रोकें</span>' : '▶ <span>सुनें</span>') + '</button>' +
          '<input type="range" class="vn-rng" min="0" max="1000" value="0" data-vn-seek="' + esc(n.id) + '" data-vn-dur="' + (n.durMs || 0) + '" aria-label="ऑडियो समय">' +
          '<span class="vn-tm">' + fmtDur(n.durMs) + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function buildRecPanelHtml(r) {
    const timed = !!(r.qCtx && r.qCtx.timedMock);
    return '<div class="vn-rec' + (r.paused ? ' is-paused' : '') + '">' +
      '<div class="vn-rec-top">' +
        '<span class="vn-rec-lbl"><i class="vn-dot"></i>' + (r.paused ? 'रिकॉर्डिंग रुकी हुई है' : 'रिकॉर्ड हो रहा है…') + '</span>' +
        '<span class="vn-rec-tm">' + fmtRecClock(recElapsedMs(r)) + '</span>' +
      '</div>' +
      '<div class="vn-rec-safe">' + (timed ? '⏱ मॉक घड़ी रुकी है · स्वाइप या कॉल पर ऑटो-सेव' : 'स्वाइप, बैक या कॉल आने पर अपने-आप सहेज लेगा') + '</div>' +
      '<div class="vn-rec-btns">' +
        '<button type="button" class="vn-rbtn pause" data-vn-act="rec-pause">' + (r.paused ? '▶ फिर बोलें' : '⏸ रोकें') + '</button>' +
        '<button type="button" class="vn-rbtn save" data-vn-act="rec-save">💾 सहेजें</button>' +
        '<button type="button" class="vn-rbtn cancel" data-vn-act="rec-cancel">✕ रद्द</button>' +
      '</div>' +
    '</div>';
  }

  async function renderSlot(containerEl, qCtx) {
    if (!containerEl || !qCtx || !qCtx.qKey) return;
    const uid = getUid();
    const myToken = (containerEl.__vnTok = (containerEl.__vnTok || 0) + 1);
    const isRecHere = !!(REC && !REC.stopping && REC.qCtx.qKey === qCtx.qKey && REC.uid === uid);

    containerEl.className = 'vn-wrap';
    containerEl.__vnCtx = qCtx;

    const notes = await dbGetNotesForQ(uid, qCtx.qKey);
    if (containerEl.__vnTok !== myToken || !document.body.contains(containerEl)) return;

    const noteMap = {};
    containerEl.__vnNoteMap = noteMap;

    let html = '';
    if (isRecHere) {
      html += buildRecPanelHtml(REC);
    }
    if (notes.length > 0) {
      html += '<div class="vn-card">' +
        '<div class="vn-chd">' +
          '<span class="vn-cttl">🎙️ आपके आवाज़ नोट (' + notes.length + ')</span>' +
          (!isRecHere ? '<button type="button" class="vn-add" data-vn-act="rec-start">+ और बोलें</button>' : '') +
        '</div>' +
        '<div class="vn-list">' + buildNotesListHtml(notes, noteMap, false) + '</div>' +
      '</div>';
    } else if (!isRecHere) {
      html += '<div class="vn-idle">' +
        '<button type="button" class="vn-mic-btn" data-vn-act="rec-start">🎙️ आवाज़ नोट बोलें</button>' +
      '</div>';
    }

    containerEl.innerHTML = html;
    bindSlotEvents(containerEl, qCtx, false);
    syncPlayUi();
  }

  function bindSlotEvents(containerEl, qCtx, inHub) {
    if (containerEl.__vnBound) return;
    containerEl.__vnBound = true;

    containerEl.addEventListener('click', async e => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-vn-act]') : null;
      if (!btn) return;
      e.stopPropagation();
      const act = btn.getAttribute('data-vn-act');
      const ctx = containerEl.__vnCtx || qCtx;
      const noteMap = containerEl.__vnNoteMap || {};

      if (act === 'rec-start') {
        startRec(ctx, inHub ? null : containerEl);
        return;
      }
      if (act === 'rec-pause') { pauseResumeRec(); return; }
      if (act === 'rec-save') { await finishRec(false); return; }
      if (act === 'rec-cancel') { cancelRec(); return; }
      if (act === 'play') {
        const n = noteMap[btn.getAttribute('data-id')];
        if (n) togglePlayNote(n);
        return;
      }
      if (act === 'ask-del') {
        const id = btn.getAttribute('data-id');
        const box = containerEl.querySelector('[data-vn-delbox="' + id + '"]');
        if (box) {
          box.innerHTML = '<span class="vn-cf-txt">हटाएँ?</span>' +
            '<button type="button" class="vn-cf-yes" data-vn-act="do-del" data-id="' + esc(id) + '">हाँ</button>' +
            '<button type="button" class="vn-cf-no" data-vn-act="no-del" data-id="' + esc(id) + '">नहीं</button>';
        }
        return;
      }
      if (act === 'no-del') {
        const id = btn.getAttribute('data-id');
        const box = containerEl.querySelector('[data-vn-delbox="' + id + '"]');
        if (box) {
          box.innerHTML = '<button type="button" class="vn-del" data-vn-act="ask-del" data-id="' + esc(id) + '" aria-label="रिकॉर्डिंग हटाएँ">🗑️</button>';
        }
        return;
      }
      if (act === 'do-del') {
        const id = btn.getAttribute('data-id');
        if (PLAY && PLAY.id === id) stopPlay(true);
        const uid = getUid();
        const rem = await dbDeleteNote(uid, id, ctx.qKey);
        showToast('🗑️ रिकॉर्डिंग हटा दी गई');
        if (inHub) {
          await reloadHubAfterDelete(ctx.qKey, rem.length);
        } else {
          renderSlot(containerEl, ctx);
        }
        return;
      }
    });

    containerEl.addEventListener('input', e => {
      const inp = e.target && e.target.closest ? e.target.closest('[data-vn-seek]') : null;
      if (!inp) return;
      e.stopPropagation();
      seekPlayNote(inp.getAttribute('data-vn-seek'), inp.value, Number(inp.getAttribute('data-vn-dur') || 0));
    });
  }

  function refreshCurrentViews(changedQKey) {
    refreshBadgesInDom();
    if (MOUNT && MOUNT.el && document.body.contains(MOUNT.el)) {
      if (!changedQKey || MOUNT.qCtx.qKey === changedQKey) {
        renderSlot(MOUNT.el, MOUNT.qCtx);
      }
    }
    if (HUB && document.getElementById('vnOverlay')) {
      refreshHubData(changedQKey);
    }
  }

  /* ===== Public Mount API for Question Views ===== */
  function mount(elOrId, qCtx) {
    const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
    if (!el || !qCtx || !qCtx.qKey) {
      unmount();
      return;
    }
    const uid = getUid();
    /* If user moved to a different question while recording or playing, cleanly auto-save / stop */
    if (REC && !REC.stopping && (REC.qCtx.qKey !== qCtx.qKey || REC.uid !== uid)) {
      finishRec(true);
    }
    if (PLAY && PLAY.qKey !== qCtx.qKey) {
      stopPlay(true);
    }
    MOUNT = { el: el, qCtx: qCtx };
    renderSlot(el, qCtx);
  }

  function unmount() {
    if (REC && !REC.stopping && (!HUB || HUB.view !== 'reader')) {
      finishRec(true);
    }
    if (PLAY && !HUB) {
      stopPlay(true);
    }
    MOUNT = null;
  }

  /* ===== Full-Screen 🎙️ रिकॉर्डिंग्स Hub + Swipeable Question Reader ===== */
  function groupUserRecords(notes, metas) {
    const byKey = {};
    (metas || []).forEach(m => {
      if (m && m.qKey) byKey[m.qKey] = { meta: m, notes: [] };
    });
    (notes || []).forEach(n => {
      if (!n || !n.qKey) return;
      if (!byKey[n.qKey]) {
        byKey[n.qKey] = {
          meta: {
            qKey: n.qKey, sec: n.sec || 'up', srcTitle: 'सहेजा गया सवाल', qNum: '',
            topic: '', q: '', o: [], a: -1, e: '', t: '', href: '', optLabels: ['1', '2', '3', '4'],
            updatedAt: n.createdAt || 0
          },
          notes: []
        };
      }
      byKey[n.qKey].notes.push(n);
    });
    const arr = Object.keys(byKey)
      .map(k => {
        const g = byKey[k];
        g.notes.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        g.latestAt = g.notes.reduce((mx, x) => Math.max(mx, x.createdAt || 0), g.meta.updatedAt || 0);
        g.totalDurMs = g.notes.reduce((s, x) => s + (x.durMs || 0), 0);
        return g;
      })
      .filter(g => g.notes.length > 0);
    arr.sort((a, b) => (b.latestAt || 0) - (a.latestAt || 0));
    return arr;
  }

  function hubFilteredGroups() {
    if (!HUB) return [];
    const f = HUB.filter || 'all';
    return f === 'all' ? HUB.groups : HUB.groups.filter(g => (g.meta.sec || 'up') === f);
  }

  async function refreshHubData(stayQKey) {
    if (!HUB) return;
    const uid = getUid();
    const { notes, metas } = await dbGetAllForUser(uid);
    HUB.groups = groupUserRecords(notes, metas);
    if (HUB.view === 'reader') {
      const list = hubFilteredGroups();
      if (!list.length) {
        HUB.view = 'list';
      } else if (stayQKey) {
        const fi = list.findIndex(g => g.meta.qKey === stayQKey);
        HUB.idx = fi >= 0 ? fi : Math.min(HUB.idx, list.length - 1);
      } else {
        HUB.idx = Math.max(0, Math.min(HUB.idx, list.length - 1));
      }
    }
    renderHub();
  }

  async function reloadHubAfterDelete(deletedQKey, remCount) {
    if (!HUB) return;
    const uid = getUid();
    const { notes, metas } = await dbGetAllForUser(uid);
    HUB.groups = groupUserRecords(notes, metas);
    if (HUB.view === 'reader') {
      const list = hubFilteredGroups();
      if (!list.length) {
        HUB.view = 'list';
      } else if (remCount > 0) {
        const fi = list.findIndex(g => g.meta.qKey === deletedQKey);
        HUB.idx = fi >= 0 ? fi : Math.min(HUB.idx, list.length - 1);
      } else {
        HUB.idx = Math.max(0, Math.min(HUB.idx, list.length - 1));
      }
    }
    renderHub();
  }

  function ensureOverlay() {
    let ov = document.getElementById('vnOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'vnOverlay';
    ov.className = 'vn-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'रिकॉर्डिंग्स');
    ov.innerHTML = '<div class="vn-shell" id="vnShell"></div>';
    document.body.appendChild(ov);
    bindOverlayGestures(ov);
    return ov;
  }

  function bindOverlayGestures(ov) {
    if (ov.__vnGest) return;
    ov.__vnGest = true;
    const sw = { on: false, x: 0, y: 0, t: 0, lockedV: false };

    ov.addEventListener('touchstart', e => {
      if (!HUB || HUB.view !== 'reader') { sw.on = false; return; }
      if (!e.touches || e.touches.length !== 1) { sw.on = false; return; }
      const tgt = e.target;
      if (!tgt || !tgt.closest || !tgt.closest('#vnRBody')) { sw.on = false; return; }
      if (tgt.closest('input, .vn-rng')) { sw.on = false; return; }
      const t = e.touches[0];
      sw.on = true; sw.x = t.clientX; sw.y = t.clientY; sw.t = Date.now(); sw.lockedV = false;
    }, { passive: true });

    ov.addEventListener('touchmove', e => {
      if (!sw.on) return;
      if (!e.touches || e.touches.length > 1) { sw.on = false; return; }
      const t = e.touches[0];
      const dx = t.clientX - sw.x, dy = t.clientY - sw.y;
      if (Math.abs(dy) > 18 && Math.abs(dy) > Math.abs(dx) * 1.1) sw.lockedV = true;
    }, { passive: true });

    ov.addEventListener('touchcancel', () => { sw.on = false; }, { passive: true });

    ov.addEventListener('touchend', e => {
      if (!sw.on) return;
      sw.on = false;
      if (sw.lockedV || !HUB || HUB.view !== 'reader') return;
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - sw.x, dy = t.clientY - sw.y, dt = Date.now() - sw.t;
      if (dt < 750 && Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        hubStepReader(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  function hubStepReader(dir) {
    if (!HUB || HUB.view !== 'reader') return;
    const list = hubFilteredGroups();
    const nxt = HUB.idx + dir;
    if (nxt < 0 || nxt >= list.length) {
      showToast(dir > 0 ? 'यह आख़िरी रिकॉर्डेड सवाल है' : 'यह पहला रिकॉर्डेड सवाल है');
      return;
    }
    if (REC && !REC.stopping) finishRec(true);
    stopPlay(true); /* Swipe stops old audio; user taps "सुनें" on the new recorded Q */
    HUB.idx = nxt;
    HUB.anim = dir > 0 ? 'next' : 'prev';
    HUB._resetScroll = true;
    renderHub();
  }

  function closeHub(fromPopstate) {
    if (!HUB) return false;
    if (fromPopstate) {
      const now = Date.now();
      if (now - lastPopTs < 120) return true;
      lastPopTs = now;
    }
    if (HUB.view === 'reader' && !HUB.directOnly) {
      if (REC && !REC.stopping) finishRec(true);
      stopPlay(true);
      HUB.view = 'list';
      HUB.anim = '';
      renderHub();
      if (fromPopstate) {
        try { history.pushState({ vn: 1 }, ''); } catch (_) {}
      }
      return true;
    }
    if (REC && !REC.stopping) finishRec(true);
    stopPlay(true);
    const ov = document.getElementById('vnOverlay');
    if (ov) ov.remove();
    const hadHist = HUB.pushedHist;
    HUB = null;
    window.__vnClose = null;
    if (hadHist && !fromPopstate) {
      try { if (history.state && history.state.vn) history.back(); } catch (_) {}
    }
    if (MOUNT && MOUNT.el && document.body.contains(MOUNT.el)) {
      renderSlot(MOUNT.el, MOUNT.qCtx);
    }
    return true;
  }

  function renderHub() {
    if (!HUB) return;
    const ov = ensureOverlay();
    ov.classList.toggle('vn-sepia', isSepiaNow());
    const sh = document.getElementById('vnShell');
    if (!sh) return;

    const allGroups = HUB.groups || [];
    const list = hubFilteredGroups();

    if (HUB.view === 'reader' && list.length > 0) {
      HUB.idx = Math.max(0, Math.min(HUB.idx, list.length - 1));
      const g = list[HUB.idx];
      const m = g.meta;
      const sm = SEC_META[m.sec] || SEC_META.up;
      const showAns = HUB.showAns !== false;
      const animCls = HUB.anim === 'next' ? 'vn-in-next' : (HUB.anim === 'prev' ? 'vn-in-prev' : '');
      HUB.anim = '';

      const optsHtml = (m.o || []).map((opt, j) => {
        const lbl = (m.optLabels && m.optLabels[j]) || String(j + 1);
        const isOk = showAns && j === m.a;
        return '<div class="vn-qopt' + (isOk ? ' ok' : '') + '"><b>' + esc(lbl) + '</b><span>' + esc(opt) + (isOk ? ' ✓' : '') + '</span></div>';
      }).join('');

      const expHtml = (showAns && (m.e || m.t))
        ? '<div class="vn-qexp">' +
            (m.a >= 0 && m.o && m.o[m.a] ? '<div class="vn-qexp-v">✅ सही उत्तर: ' + esc(m.o[m.a]) + '</div>' : '') +
            (m.e ? '<div class="vn-qexp-b">' + esc(m.e) + '</div>' : '') +
            (m.t ? '<div class="vn-qtrk">💡 <b>ट्रिक:</b> ' + esc(m.t) + '</div>' : '') +
          '</div>'
        : '';

      sh.innerHTML =
        '<div class="vn-hd">' +
          '<button type="button" class="vn-hb" data-hub="to-list">← सूची</button>' +
          '<span class="vn-httl">🎙️ रिकॉर्डिंग ' + (HUB.idx + 1) + ' / ' + list.length + '</span>' +
          '<button type="button" class="vn-hb' + (showAns ? ' on' : '') + '" data-hub="tog-ans">👁 ' + (showAns ? 'उत्तर ✓' : 'उत्तर देखें') + '</button>' +
        '</div>' +
        '<div class="vn-rbody" id="vnRBody">' +
          '<div class="' + animCls + '">' +
            '<div class="vn-rsrc-bar">' +
              '<span class="vn-rsrc" style="background:' + sm.bg + ';border-color:' + sm.bd + ';color:' + sm.fg + ';">' + sm.ico + ' ' + esc(m.srcTitle || sm.lbl) + (m.qNum ? ' · ' + esc(m.qNum) : '') + '</span>' +
              (m.href ? '<a class="vn-rlink" href="' + esc(m.href) + '">📂 मूल मॉक ›</a>' : '') +
            '</div>' +
            '<div class="vn-qcard">' +
              (m.topic ? '<div class="vn-qtp">' + esc(m.topic) + '</div>' : '') +
              '<div class="vn-qt">' + esc(m.q || 'यह सवाल मूल मॉक में देखें') + '</div>' +
              optsHtml +
            '</div>' +
            '<div id="vnHubSlot"></div>' +
            expHtml +
          '</div>' +
          '<div style="height:14px;"></div>' +
        '</div>' +
        '<div class="vn-rft">' +
          '<div class="vn-swhint">👈👉 स्वाइप से अगला / पिछला रिकॉर्डेड सवाल · वहाँ “▶ सुनें” दबाएँ</div>' +
          '<div class="vn-rnav">' +
            '<button type="button" class="vn-nb" data-hub="prev"' + (HUB.idx <= 0 ? ' disabled' : '') + '>← पिछला</button>' +
            '<button type="button" class="vn-nb pri" data-hub="next"' + (HUB.idx >= list.length - 1 ? ' disabled' : '') + '>अगला →</button>' +
          '</div>' +
        '</div>';

      const slot = document.getElementById('vnHubSlot');
      const noteMap = {};
      const uid = getUid();
      const isRecHere = !!(REC && !REC.stopping && REC.qCtx.qKey === m.qKey && REC.uid === uid);
      if (slot) {
        slot.className = 'vn-wrap';
        slot.__vnCtx = Object.assign({}, m, { timedMock: false });
        slot.__vnNoteMap = noteMap;
        slot.innerHTML =
          (isRecHere ? buildRecPanelHtml(REC) : '') +
          '<div class="vn-card vn-card-reader">' +
            '<div class="vn-chd">' +
              '<span class="vn-cttl">🎙️ इस सवाल की रिकॉर्डिंग (' + g.notes.length + ')</span>' +
              (!isRecHere ? '<button type="button" class="vn-add" data-vn-act="rec-start">+ और बोलें</button>' : '') +
            '</div>' +
            '<div class="vn-list">' + buildNotesListHtml(g.notes, noteMap, false) + '</div>' +
          '</div>';
        bindSlotEvents(slot, slot.__vnCtx, true);
        syncPlayUi();
      }
      bindHubButtons(sh);
      const rb = document.getElementById('vnRBody');
      if (rb && HUB._resetScroll) { rb.scrollTop = 0; HUB._resetScroll = false; }
      return;
    }

    /* List View */
    const secCnt = { all: allGroups.length, sk: 0, hi: 0, nc: 0, gd: 0, up: 0 };
    allGroups.forEach(g => {
      const sc = g.meta.sec || 'up';
      secCnt[sc] = (secCnt[sc] || 0) + 1;
    });
    const chips = [
      ['all', 'सभी (' + secCnt.all + ')'],
      ['sk', '🕉️ संस्कृत (' + secCnt.sk + ')'],
      ['hi', '📝 हिन्दी (' + secCnt.hi + ')'],
      ['nc', '📖 NCERT (' + secCnt.nc + ')'],
      ['gd', '🔬 Group D (' + secCnt.gd + ')'],
      ['up', '📦 UP GK (' + secCnt.up + ')']
    ].filter(c => c[0] === 'all' || secCnt[c[0]] > 0 || HUB.filter === c[0]);

    const cardsHtml = list.length ? list.map((g, idx) => {
      const m = g.meta;
      const sm = SEC_META[m.sec] || SEC_META.up;
      const cntTxt = g.notes.length === 1 ? ('1 रिकॉर्डिंग · ' + fmtDur(g.totalDurMs)) : (g.notes.length + ' रिकॉर्डिंग्स · ' + fmtDur(g.totalDurMs));
      const preview = (m.q || 'रिकॉर्ड किया गया सवाल').replace(/\s+/g, ' ').trim();
      return '<button type="button" class="vn-lcard" data-hub="open-item" data-idx="' + idx + '">' +
        '<div class="vn-ltop">' +
          '<span class="vn-lsrc" style="background:' + sm.bg + ';border-color:' + sm.bd + ';color:' + sm.fg + ';">' + sm.ico + ' ' + esc(m.srcTitle || sm.lbl) + (m.qNum ? ' · ' + esc(m.qNum) : '') + '</span>' +
          '<span class="vn-lcnt">🎙️ ' + esc(cntTxt) + '</span>' +
        '</div>' +
        '<div class="vn-lq">' + esc(preview) + '</div>' +
        '<div class="vn-lbot">' +
          '<span class="vn-ltime">' + esc(fmtWhen(g.latestAt)) + '</span>' +
          '<span class="vn-lgo">▶ खोलें और सुनें ›</span>' +
        '</div>' +
      '</button>';
    }).join('') : '<div class="vn-empty">' +
      '<div style="font-size:40px;margin-bottom:6px;">🎙️</div>' +
      '<div style="font-size:17px;font-weight:900;margin-bottom:6px;">अभी कोई रिकॉर्डिंग सहेजी नहीं गई है</div>' +
      '<div style="font-size:14.5px;line-height:1.55;">किसी भी मॉक या पाठ के सवाल पर <b>“🎙️ आवाज़ नोट बोलें”</b> दबाकर बोलें और सहेजें — फिर वे सभी सवाल एक साथ यहीं दिखेंगे!</div>' +
    '</div>';

    sh.innerHTML =
      '<div class="vn-hd">' +
        '<button type="button" class="vn-hb" data-hub="close">← वापस</button>' +
        '<span class="vn-httl">🎙️ रिकॉर्डिंग्स (' + allGroups.length + ')</span>' +
      '</div>' +
      (allGroups.length > 0
        ? '<div class="vn-chips">' + chips.map(c =>
            '<button type="button" class="vn-chip' + (HUB.filter === c[0] ? ' on' : '') + '" data-hub="flt" data-v="' + c[0] + '">' + esc(c[1]) + '</button>'
          ).join('') + '</div>'
        : '') +
      '<div class="vn-rbody" id="vnLBody">' +
        (list.length > 0 ? '<div class="vn-ltip">किसी भी रिकॉर्डिंग पर टैप करें — सीधा वही सवाल खुलकर आवाज़ चलने लगेगी, फिर स्वाइप से अगला सवाल!</div>' : '') +
        cardsHtml +
        '<div style="height:18px;"></div>' +
      '</div>';

    bindHubButtons(sh);
  }

  function bindHubButtons(sh) {
    sh.querySelectorAll('[data-hub]').forEach(el => {
      el.addEventListener('click', () => {
        if (!HUB) return;
        const act = el.getAttribute('data-hub');
        if (act === 'close') { closeHub(false); return; }
        if (act === 'to-list') {
          if (REC && !REC.stopping) finishRec(true);
          stopPlay(true);
          HUB.view = 'list';
          renderHub();
          return;
        }
        if (act === 'flt') {
          HUB.filter = el.getAttribute('data-v') || 'all';
          HUB.idx = 0;
          renderHub();
          return;
        }
        if (act === 'open-item') {
          const idx = Number(el.getAttribute('data-idx') || 0);
          const list = hubFilteredGroups();
          const g = list[idx];
          if (!g) return;
          HUB.idx = idx;
          HUB.view = 'reader';
          HUB.anim = 'next';
          HUB._resetScroll = true;
          renderHub();
          /* Immediate playback inside user click gesture! */
          if (g.notes && g.notes[0]) togglePlayNote(g.notes[0]);
          return;
        }
        if (act === 'tog-ans') {
          HUB.showAns = !(HUB.showAns !== false);
          renderHub();
          return;
        }
        if (act === 'prev') { hubStepReader(-1); return; }
        if (act === 'next') { hubStepReader(1); return; }
      });
    });
  }

  async function openHub(opts) {
    const o = opts || {};
    if (REC && !REC.stopping) await finishRec(true);
    stopPlay(true);
    const uid = getUid();
    const { notes, metas } = await dbGetAllForUser(uid);
    const groups = groupUserRecords(notes, metas);
    let pushed = false;
    try {
      if (!history.state || !history.state.vn) {
        history.pushState({ vn: 1 }, '');
        pushed = true;
      }
    } catch (_) {}

    HUB = {
      view: 'list',
      filter: o.sec && o.sec !== 'all' && groups.some(g => g.meta.sec === o.sec) ? o.sec : 'all',
      idx: 0,
      groups: groups,
      showAns: true,
      anim: '',
      pushedHist: pushed,
      directOnly: false
    };

    if (o.qKey) {
      const fi = hubFilteredGroups().findIndex(g => g.meta.qKey === o.qKey);
      if (fi >= 0) {
        HUB.view = 'reader';
        HUB.idx = fi;
      }
    }

    window.__vnClose = () => closeHub(true);
    renderHub();
  }

  /* Keyboard support for overlay (Esc to close/back, ArrowLeft/Right to step recorded Qs) */
  document.addEventListener('keydown', e => {
    if (!HUB) return;
    if (e.key === 'Escape') { e.preventDefault(); closeHub(false); }
    else if (HUB.view === 'reader' && e.key === 'ArrowRight') { e.preventDefault(); hubStepReader(1); }
    else if (HUB.view === 'reader' && e.key === 'ArrowLeft') { e.preventDefault(); hubStepReader(-1); }
  });

  /* Fallback popstate listener for pages that don't have their own popstate guard (e.g., gd_science.html) */
  window.addEventListener('popstate', () => {
    if (HUB && window.__vnClose) closeHub(true);
  });

  /* ===== Inject Scoped CSS (Mobile PWA safe, dvh units) ===== */
  function injectStyle() {
    if (document.getElementById('tgtVnStyle')) return;
    const st = document.createElement('style');
    st.id = 'tgtVnStyle';
    st.textContent = [
      '.vn-wrap{margin:10px 0 6px;touch-action:pan-y}',
      '.vn-idle{display:flex;align-items:center;justify-content:flex-start}',
      '.vn-mic-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:8px 14px;border-radius:999px;border:1.5px solid #7C3AED;background:linear-gradient(180deg,#FFFFFF,#F5F3FF);color:#5B21B6;font:inherit;font-size:14.5px;font-weight:800;cursor:pointer;box-shadow:0 2px 6px rgba(124,58,237,.14)}',
      '.vn-mic-btn:active{transform:scale(.97)}',
      '.vn-card{background:#FFFFFF;border:2px solid #7C3AED;border-radius:14px;padding:10px 11px;box-shadow:0 3px 12px rgba(124,58,237,.1)}',
      '.vn-card-reader{border-color:#0F766E;box-shadow:0 4px 14px rgba(15,118,110,.14)}',
      '.vn-chd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap}',
      '.vn-cttl{font-size:14.5px;font-weight:900;color:#4C1D95}',
      '.vn-card-reader .vn-cttl{color:#134E4A}',
      '.vn-add{min-height:36px;padding:5px 12px;border-radius:999px;border:none;background:#7C3AED;color:#FFFFFF;font:inherit;font-size:13px;font-weight:800;cursor:pointer}',
      '.vn-card-reader .vn-add{background:#0F766E}',
      '.vn-list{display:flex;flex-direction:column;gap:8px}',
      '.vn-note{background:#F8F7FF;border:1.5px solid #DDD6FE;border-radius:11px;padding:8px 9px;display:flex;flex-direction:column;gap:6px}',
      '.vn-note.is-playing{background:#ECFDF5;border-color:#10B981}',
      '.vn-ntop{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:26px}',
      '.vn-nmeta{font-size:12.5px;font-weight:700;color:#475569}',
      '.vn-nmeta b{color:#1E293B;font-weight:900}',
      '.vn-delwrap{display:inline-flex;align-items:center;gap:5px}',
      '.vn-del{min-width:34px;min-height:32px;border-radius:8px;border:1px solid #FECACA;background:#FFFFFF;color:#DC2626;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:2px 6px}',
      '.vn-cf-txt{font-size:12px;font-weight:900;color:#B91C1C}',
      '.vn-cf-yes{min-height:30px;padding:3px 9px;border-radius:7px;border:none;background:#DC2626;color:#FFFFFF;font:inherit;font-size:12px;font-weight:800;cursor:pointer}',
      '.vn-cf-no{min-height:30px;padding:3px 9px;border-radius:7px;border:1px solid #CBD5E1;background:#FFFFFF;color:#334155;font:inherit;font-size:12px;font-weight:800;cursor:pointer}',
      '.vn-nrow{display:flex;align-items:center;gap:8px}',
      '.vn-pbtn{flex:none;min-height:40px;padding:6px 12px;border-radius:999px;border:none;background:#7C3AED;color:#FFFFFF;font:inherit;font-size:14px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}',
      '.vn-pbtn.on{background:#059669}',
      '.vn-card-reader .vn-pbtn{background:#0F766E;min-height:44px;padding:8px 15px;font-size:15px}',
      '.vn-card-reader .vn-pbtn.on{background:#059669}',
      '.vn-rng{flex:1;min-width:60px;accent-color:#7C3AED;height:26px;cursor:pointer;margin:0}',
      '.vn-card-reader .vn-rng{accent-color:#0F766E}',
      '.vn-tm{flex:none;font-size:12.5px;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.vn-rec{background:linear-gradient(180deg,#FFF5F5,#FEE2E2);border:2px solid #EF4444;border-radius:14px;padding:11px;margin-bottom:8px;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 14px rgba(220,38,38,.16)}',
      '.vn-rec.is-paused{background:linear-gradient(180deg,#FFFBEB,#FEF3C7);border-color:#F59E0B}',
      '.vn-rec-top{display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.vn-rec-lbl{display:inline-flex;align-items:center;gap:7px;font-size:15px;font-weight:900;color:#991B1B}',
      '.vn-rec.is-paused .vn-rec-lbl{color:#92400E}',
      '.vn-dot{width:11px;height:11px;border-radius:50%;background:#DC2626;display:inline-block}',
      '.vn-rec.is-paused .vn-dot{background:#D97706}',
      '@media (prefers-reduced-motion:no-preference){.vn-rec:not(.is-paused) .vn-dot{animation:vnPulse 1.1s ease-in-out infinite}}',
      '@keyframes vnPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.82)}}',
      '.vn-rec-tm{background:#DC2626;color:#FFFFFF;border-radius:8px;padding:3px 9px;font-size:15px;font-weight:900;font-variant-numeric:tabular-nums}',
      '.vn-rec.is-paused .vn-rec-tm{background:#D97706}',
      '.vn-rec-safe{font-size:12px;font-weight:800;color:#7F1D1D;background:rgba(255,255,255,.72);border-radius:8px;padding:5px 8px;text-align:center}',
      '.vn-rec.is-paused .vn-rec-safe{color:#78350F}',
      '.vn-rec-btns{display:grid;grid-template-columns:1fr 1.2fr .85fr;gap:7px}',
      '.vn-rbtn{min-height:44px;border-radius:10px;border:1.5px solid transparent;font:inherit;font-size:14px;font-weight:900;cursor:pointer;padding:8px 5px}',
      '.vn-rbtn.pause{background:#FFFFFF;border-color:#F59E0B;color:#92400E}',
      '.vn-rbtn.save{background:#16A34A;color:#FFFFFF;box-shadow:0 2px 8px rgba(22,163,74,.28)}',
      '.vn-rbtn.cancel{background:#FFFFFF;border-color:#CBD5E1;color:#475569}',
      /* Sepia Night Mode for inline widget */
      '.sepia .vn-mic-btn,.sepia-night .vn-mic-btn{background:#2A2136;border-color:#A78BFA;color:#DDD6FE}',
      '.sepia .vn-card,.sepia-night .vn-card{background:#241F19;border-color:#8B5CF6;color:#FAF0CA}',
      '.sepia .vn-cttl,.sepia-night .vn-cttl{color:#DDD6FE}',
      '.sepia .vn-note,.sepia-night .vn-note{background:#2E2720;border-color:#4A4035}',
      '.sepia .vn-note.is-playing,.sepia-night .vn-note.is-playing{background:#143026;border-color:#34D399}',
      '.sepia .vn-nmeta,.sepia-night .vn-nmeta,.sepia .vn-nmeta b,.sepia-night .vn-nmeta b,.sepia .vn-tm,.sepia-night .vn-tm{color:#FAF0CA}',
      '.sepia .vn-del,.sepia-night .vn-del{background:#3B2222;border-color:#7F1D1D;color:#FCA5A5}',
      /* Palette dot for questions with voice notes */
      '.pb.has-vn{position:relative}',
      '.pb.has-vn::after{content:"🎙";position:absolute;top:-5px;right:-4px;font-size:9px;line-height:1;background:#7C3AED;color:#fff;width:15px;height:15px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff}',
      /* Result card expandable voice note trigger */
      '.vn-res-trig{display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:5px 11px;border-radius:999px;border:1.5px solid #7C3AED;background:#F5F3FF;color:#5B21B6;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer;margin-top:8px}',
      '.sepia .vn-res-trig,.sepia-night .vn-res-trig{background:#2A2136;border-color:#A78BFA;color:#DDD6FE}',
      /* Full-screen Recordings Hub Overlay */
      '.vn-ov{position:fixed;inset:0;z-index:99990;background:#DCE5EE;display:flex;justify-content:center;font-family:Arial,"Noto Sans Devanagari","Nirmala UI",sans-serif;color:#0F172A}',
      '.vn-shell{width:100%;height:100dvh;background:#F5F8FA;display:flex;flex-direction:column;overflow:hidden}',
      '@media (min-width:900px){.vn-ov{padding:10px 0}.vn-shell{max-width:450px;height:100%;border-radius:26px;border:5px solid #263238;box-shadow:0 16px 40px rgba(0,0,0,.35)}}',
      '.vn-hd{display:flex;align-items:center;gap:7px;padding:9px 10px;background:#5B21B6;color:#FFFFFF;flex:none}',
      '.vn-hb{min-height:38px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);border-radius:9px;padding:6px 10px;font:inherit;font-weight:800;font-size:14.5px;color:#FFFFFF;cursor:pointer;white-space:nowrap;flex:none}',
      '.vn-hb.on{background:#16A34A;border-color:#86EFAC}',
      '.vn-httl{font-weight:900;font-size:16.5px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.vn-chips{display:flex;gap:6px;padding:8px 10px;background:#FFFFFF;border-bottom:1px solid #E2E8F0;overflow-x:auto;scroll-snap-type:x proximity;flex:none}',
      '.vn-chip{flex:none;scroll-snap-align:start;min-height:36px;padding:5px 11px;border-radius:999px;border:1.5px solid #CBD5E1;background:#F8FAFC;color:#334155;font:inherit;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap}',
      '.vn-chip.on{background:#7C3AED;border-color:#6D28D9;color:#FFFFFF}',
      '.vn-rbody{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:11px;touch-action:pan-y}',
      '.vn-ltip{background:#EDE9FE;border:1.5px solid #C4B5FD;color:#4C1D95;border-radius:11px;padding:8px 11px;font-size:13.5px;font-weight:800;line-height:1.45;margin-bottom:10px}',
      '.vn-lcard{display:flex;flex-direction:column;gap:7px;width:100%;text-align:left;background:#FFFFFF;border:1.5px solid #DCE5EC;border-left:5px solid #7C3AED;border-radius:14px;padding:11px 12px;margin-bottom:9px;font:inherit;color:inherit;cursor:pointer;box-shadow:0 2px 8px rgba(15,23,42,.05)}',
      '.vn-lcard:active{transform:scale(.988)}',
      '.vn-ltop{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}',
      '.vn-lsrc{font-size:12px;font-weight:900;padding:2px 8px;border-radius:7px;border:1px solid transparent}',
      '.vn-lcnt{font-size:12px;font-weight:900;color:#6D28D9}',
      '.vn-lq{font-size:15.5px;font-weight:800;color:#0F172A;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.vn-lbot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px}',
      '.vn-ltime{font-size:12px;font-weight:700;color:#64748B}',
      '.vn-lgo{background:#7C3AED;color:#FFFFFF;border-radius:8px;padding:5px 10px;font-size:13px;font-weight:900}',
      '.vn-empty{background:#FFFFFF;border:1.5px dashed #C4B5FD;border-radius:16px;padding:28px 18px;text-align:center;color:#334155;margin-top:16px}',
      '.vn-rsrc-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:9px;flex-wrap:wrap}',
      '.vn-rsrc{font-size:12.5px;font-weight:900;padding:4px 9px;border-radius:8px;border:1px solid transparent}',
      '.vn-rlink{font-size:12.5px;font-weight:800;color:#0369A1;background:#E0F2FE;border:1px solid #7DD3FC;border-radius:8px;padding:4px 9px;text-decoration:none;white-space:nowrap}',
      '.vn-qcard{background:#FFFFFF;border:1.5px solid #DCE5EC;border-radius:14px;padding:12px;margin-bottom:10px}',
      '.vn-qtp{font-size:12.5px;font-weight:800;color:#0F766E;margin-bottom:4px}',
      '.vn-qt{font-size:17.5px;font-weight:800;color:#0F172A;line-height:1.5;white-space:pre-wrap;margin-bottom:10px}',
      '.vn-qopt{display:flex;align-items:flex-start;gap:9px;background:#F8FAFC;border:1.5px solid #CBD5E1;border-radius:10px;padding:9px 10px;margin-bottom:7px;font-size:15.5px;font-weight:700;color:#0F172A;line-height:1.45}',
      '.vn-qopt:last-child{margin-bottom:0}',
      '.vn-qopt b{flex:none;width:25px;height:25px;border-radius:50%;background:#E2E8F0;color:#1E293B;font-size:13px;display:inline-flex;align-items:center;justify-content:center}',
      '.vn-qopt.ok{background:#DCFCE7;border-color:#16A34A;color:#14532D;font-weight:800}',
      '.vn-qopt.ok b{background:#16A34A;color:#FFFFFF}',
      '.vn-qexp{background:#F0FDF4;border:1.5px solid #86EFAC;border-radius:13px;padding:11px 12px;margin-top:10px;font-size:15.5px;line-height:1.58;color:#14532D;white-space:pre-wrap}',
      '.vn-qexp-v{font-weight:900;margin-bottom:5px;font-size:16px}',
      '.vn-qexp-b{font-weight:600;color:#0F172A}',
      '.vn-qtrk{margin-top:8px;background:#FFFBEB;border:1px solid #FDE68A;border-left:4px solid #D97706;border-radius:9px;padding:8px 10px;color:#78350F;font-weight:700}',
      '.vn-rft{background:#FFFFFF;border-top:1px solid #E2E8F0;padding:5px 10px max(9px,env(safe-area-inset-bottom,0px));flex:none}',
      '.vn-swhint{text-align:center;font-size:12px;font-weight:700;color:#64748B;margin-bottom:5px}',
      '.vn-rnav{display:flex;gap:8px}',
      '.vn-nb{flex:1;min-height:44px;border:none;border-radius:11px;background:#E2E8F0;color:#0F172A;font:inherit;font-size:16px;font-weight:900;cursor:pointer}',
      '.vn-nb.pri{background:#5B21B6;color:#FFFFFF}',
      '.vn-nb:disabled{opacity:.4;cursor:default}',
      '@media (prefers-reduced-motion:no-preference){.vn-in-next{animation:vnSlideL 170ms ease-out both}.vn-in-prev{animation:vnSlideR 170ms ease-out both}}',
      '@keyframes vnSlideL{from{opacity:.65;transform:translateX(26px)}to{opacity:1;transform:translateX(0)}}',
      '@keyframes vnSlideR{from{opacity:.65;transform:translateX(-26px)}to{opacity:1;transform:translateX(0)}}',
      /* Sepia Night Mode for Hub Overlay */
      '.vn-ov.vn-sepia{background:#120F0C}',
      '.vn-ov.vn-sepia .vn-shell{background:#1B1713;color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-hd{background:#3B1D6E}',
      '.vn-ov.vn-sepia .vn-chips,.vn-ov.vn-sepia .vn-rft{background:#231E18;border-color:#3B332A}',
      '.vn-ov.vn-sepia .vn-chip{background:#2E2720;border-color:#4A4035;color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-chip.on{background:#7C3AED;border-color:#A78BFA;color:#FFFFFF}',
      '.vn-ov.vn-sepia .vn-ltip{background:#2B213A;border-color:#6D28D9;color:#EDE9FE}',
      '.vn-ov.vn-sepia .vn-lcard,.vn-ov.vn-sepia .vn-qcard,.vn-ov.vn-sepia .vn-empty{background:#241F19;border-color:#4A4035;color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-lq,.vn-ov.vn-sepia .vn-qt{color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-ltime,.vn-ov.vn-sepia .vn-swhint{color:#D6CBB5}',
      '.vn-ov.vn-sepia .vn-qopt{background:#2E2720;border-color:#4A4035;color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-qopt b{background:#4A4035;color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-qopt.ok{background:#133320;border-color:#22C55E;color:#DCFCE7}',
      '.vn-ov.vn-sepia .vn-qexp{background:#162A1F;border-color:#22C55E;color:#DCFCE7}',
      '.vn-ov.vn-sepia .vn-qexp-b{color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-qtrk{background:#2E2516;border-color:#D97706;color:#FDE68A}',
      '.vn-ov.vn-sepia .vn-nb{background:#2E2720;color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-nb.pri{background:#7C3AED;color:#FFFFFF}',
      '.vn-ov.vn-sepia .vn-card,.vn-ov.vn-sepia .vn-card-reader{background:#241F19;border-color:#8B5CF6;color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-cttl{color:#DDD6FE}',
      '.vn-ov.vn-sepia .vn-note{background:#2E2720;border-color:#4A4035}',
      '.vn-ov.vn-sepia .vn-note.is-playing{background:#143026;border-color:#34D399}',
      '.vn-ov.vn-sepia .vn-nmeta,.vn-ov.vn-sepia .vn-nmeta b,.vn-ov.vn-sepia .vn-tm{color:#FAF0CA}',
      '.vn-ov.vn-sepia .vn-del{background:#3B2222;border-color:#7F1D1D;color:#FCA5A5}',
      /* Header & Home Recordings Entry Buttons (Light + Sepia safe) */
      '.vn-hdr-btn{display:inline-flex;align-items:center;gap:4px;min-height:34px;padding:4px 9px;border-radius:999px;border:1.5px solid rgba(255,255,255,.45);background:rgba(124,58,237,.88);color:#FFFFFF;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap}',
      '.vn-hdr-btn .vn-bcnt{background:#FFFFFF;color:#5B21B6;border-radius:999px;padding:0 6px;font-size:11px;font-weight:900;line-height:1.45}',
      '.vn-hub-bar{width:100%;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:10px;background:linear-gradient(135deg,#F5F3FF,#EDE9FE);border:2px solid #8B5CF6;border-radius:14px;padding:11px 12px;margin-bottom:10px;cursor:pointer;color:#4C1D95;font:inherit}',
      '.vn-hub-bar .vn-hbt{font-weight:900;color:#4C1D95}',
      '.vn-hub-bar .vn-hbs{font-size:13.5px;font-weight:700;color:#5B21B6;margin-top:2px}',
      '.vn-hub-bar .vn-hbgo{background:#7C3AED;color:#FFFFFF;border-radius:9px;padding:6px 11px;font-weight:800;font-size:14px;flex:none;white-space:nowrap}',
      '.vn-hub-pill{width:100%;background:#F5F3FF!important;border:1.5px solid #C4B5FD!important;color:#5B21B6!important;font:inherit;cursor:pointer}',
      '.sepia .vn-hub-bar,.sepia-night .vn-hub-bar{background:#292038;border-color:#8B5CF6;color:#EDE9FE}',
      '.sepia .vn-hub-bar .vn-hbt,.sepia-night .vn-hub-bar .vn-hbt{color:#EDE9FE}',
      '.sepia .vn-hub-bar .vn-hbs,.sepia-night .vn-hub-bar .vn-hbs{color:#C4B5FD}',
      '.sepia .vn-hub-pill,.sepia-night .vn-hub-pill{background:#292038!important;border-color:#8B5CF6!important;color:#DDD6FE!important}',
      /* Toast */
      '.vn-toast{position:fixed;left:50%;bottom:66px;transform:translate(-50%,16px);opacity:0;pointer-events:none;z-index:100000;background:#1E293B;color:#FFFFFF;font:700 13.5px/1.4 Arial,"Noto Sans Devanagari","Nirmala UI",sans-serif;padding:9px 15px;border-radius:11px;box-shadow:0 8px 22px rgba(0,0,0,.32);transition:opacity .18s ease,transform .18s ease;max-width:92%;text-align:center}',
      '.vn-toast.show{opacity:1;transform:translate(-50%,0)}'
    ].join('\n');
    document.head.appendChild(st);
  }

  injectStyle();

  /* Boot index reconciliation */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { rebuildIdxFromDb(); });
  } else {
    rebuildIdxFromDb();
  }

  /* Public API */
  window.TGT_VN = {
    mount: mount,
    unmount: unmount,
    openHub: openHub,
    closeHub: () => closeHub(false),
    isHubOpen: () => !!HUB,
    isRecording: () => !!(REC && !REC.stopping),
    flushActive: () => (REC && !REC.stopping ? finishRec(true) : Promise.resolve(null)),
    getCounts: (uid) => readIdx(uid),
    countFor: (qKey, uid) => {
      const idx = readIdx(uid);
      return (idx.byQ && idx.byQ[qKey]) || 0;
    },
    syncIndex: rebuildIdxFromDb,
    refreshBadges: refreshBadgesInDom,
    /* Lightweight inline mount on Result cards */
    mountResultCard: (btnEl, qCtx) => {
      if (!btnEl || !qCtx) return;
      const host = document.createElement('div');
      btnEl.replaceWith(host);
      renderSlot(host, qCtx);
    }
  };
})();
