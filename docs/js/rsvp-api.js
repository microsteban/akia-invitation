/* RSVP storage: sends replies to a Google Sheet (see google-apps-script/Code.gs).
   Until config.js → rsvp.googleScriptUrl is set, it runs in preview mode and
   keeps replies in this browser only. */
(function () {
  'use strict';
  var cfg = (window.INVITE_CONFIG && window.INVITE_CONFIG.rsvp) || {};
  var url = (cfg.googleScriptUrl || '').trim();

  function ApiError(code, message) {
    var e = new Error(message);
    e.code = code;
    return e;
  }

  // A text/plain POST is a "simple" request, so Apps Script needs no CORS preflight.
  function submitToSheet(p) {
    return fetch(url, { method: 'POST', body: JSON.stringify(p), redirect: 'follow' })
      .catch(function () {
        throw ApiError('network', "We couldn't reach the party mailbox. Please check your connection and try again.");
      })
      .then(function (res) { return res.json().catch(function () { return {}; }); })
      .then(function (data) {
        if (data.ok !== true) throw ApiError(data.error || 'server', data.message || 'Something went wrong. Please try again.');
        return data;
      });
  }

  /* ---- preview mode (no Sheet connected yet) ---- */
  var LS_KEY = 'invite-demo-rsvps';
  function nameKey(name) {
    var s = String(name || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
    try { s = s.replace(/[^\p{L}\p{N}]+/gu, ' '); } catch (e) { s = s.replace(/[^a-z0-9]+/g, ' '); }
    return s.trim();
  }
  function submitLocal(p) {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        var list;
        try { list = JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch (e) { list = []; }
        var key = nameKey(p.name);
        var existing = list.find(function (r) { return r.nameKey === key; });
        if (existing && existing.token !== p.token) {
          return reject(ApiError('duplicate', 'It looks like an RSVP for "' + existing.name + '" was already sent.'));
        }
        var rec = existing || {};
        Object.assign(rec, { name: p.name, nameKey: key, attending: p.attending, guests: p.guests, message: p.message, token: p.token });
        if (!existing) list.push(rec);
        try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
        resolve({ ok: true, updated: !!existing });
      }, 500);
    });
  }

  window.RsvpApi = {
    mode: url ? 'google' : 'local',
    submit: url ? submitToSheet : submitLocal
  };
})();
