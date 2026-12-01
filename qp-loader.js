/*!
 * QuizPilot loader: friends' buttons load THIS file. It asks your Google backend which
 * script file the admin chose for this friend, then loads that file from the same folder.
 * Change a friend's file in the admin page and their button uses the new file at once.
 */
const BACKEND_URL = 'https://script.google.com/macros/s/AKfycbynNasIi-Mnpu4P7u_L6ynzBafWTqjEm2cGC_fhvznHrVkRg8lxCie7woWdKXgsD5OB/exec';

(async () => {
  const TAG = '[QuizPilot]';
  try {
    const token = String(window.QP_TOKEN || '').trim().toLowerCase();
    if (!/^[a-f0-9]{32}$/.test(token)) throw new Error('No personal key. Open the join page, enter the invite code from the admin, and use the button it gives you.');
    if (!/^https:\/\/.+\/exec$/.test(BACKEND_URL)) throw new Error('BACKEND_URL is not set in qp-loader.js.');
    // same device fingerprint as the join page and the scripts
    const DEVICE = (() => {
      const n = navigator;
      let tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { /* ignore */ }
      const s = [(n.userAgent || '').replace(/[\d._]+/g, ''), n.platform || '', (n.languages || [n.language]).join(','), tz,
        n.hardwareConcurrency || 0, n.deviceMemory || 0, n.maxTouchPoints || 0, (window.screen && screen.colorDepth) || 0].join('|');
      let h1 = 0x811c9dc5, h2 = 0x9747b28c;
      for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0; h2 = (h2 ^ (h2 >>> 13)) >>> 0; }
      return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
    })();
    const res = await fetch(BACKEND_URL, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'check', token, device: DEVICE }) });
    const out = await res.json().catch(() => null);
    const status = out && out.qp ? out.qp.status : res.status, data = out && out.qp ? out.data : out;
    if (status !== 200) throw new Error(String((data && data.detail) || 'Backend error ' + status).replace(/^.*QuizPilot backend:\s*/, 'Your link: '));
    const file = /^[A-Za-z0-9_.-]{1,60}\.js$/.test(data.script || '') ? data.script : 'qp3.js';
    console.log('%c' + TAG, 'color:#76b900;font-weight:bold', 'Loading ' + file + ' for ' + (data.name || 'you') + '...');
    await import(new URL(file, import.meta.url).href + '?' + Date.now());
  } catch (e) {
    console.error(TAG, 'Stopped: ' + (e && e.message ? e.message : e));
  }
})();
