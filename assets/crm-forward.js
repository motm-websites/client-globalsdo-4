/*
  Independent, fire-and-forget CRM forward.
  Called once per lead submission, after the existing email request has
  completed. Never throws, never touches the DOM, returns nothing, and does
  not affect the existing studio.forgegrowth.agency email request in any way.
*/
(function () {
  'use strict';

  var ENDPOINT = 'https://crm-api.b2botix.ai/api/leads';
  var SITE_ID = 'globalsdo';
  var WEBSITE = 'globalsdo.com';
  var MAX_MESSAGE = 5000;

  function str(v) {
    if (v === null || v === undefined) return '';
    try { return String(v).trim(); } catch (e) { return ''; }
  }

  function uuid() {
    try {
      var c = window.crypto;
      if (c && typeof c.randomUUID === 'function') return c.randomUUID();
      if (c && typeof c.getRandomValues === 'function') {
        var b = new Uint8Array(16);
        c.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        var h = [];
        for (var i = 0; i < 16; i++) h.push((b[i] + 0x100).toString(16).slice(1));
        return h.slice(0, 4).join('') + '-' + h.slice(4, 6).join('') + '-' + h.slice(6, 8).join('') + '-'
          + h.slice(8, 10).join('') + '-' + h.slice(10, 16).join('');
      }
    } catch (e) {}
    return '';
  }

  function buildMessage(userMessage, extras) {
    var lines = [];
    function add(label, value) {
      var v = str(value);
      if (v) lines.push(label + ': ' + v);
    }
    add('Website', WEBSITE);
    add('Form', extras.form);
    try { add('Page', window.location && window.location.pathname); } catch (e) {}
    for (var key in extras) {
      if (key === 'form' || !Object.prototype.hasOwnProperty.call(extras, key)) continue;
      add(key, extras[key]);
    }
    var text = lines.join('\n');
    var msg = str(userMessage);
    if (msg) text += '\n\n' + msg;
    return text.length > MAX_MESSAGE ? text.slice(0, MAX_MESSAGE) : text;
  }

  window.b2xCrmForward = function (fields, extras) {
    try {
      var f = (fields && typeof fields === 'object') ? fields : {};
      var x = (extras && typeof extras === 'object') ? extras : {};
      var body = { siteId: SITE_ID };
      var id = uuid();
      if (id) body.submissionId = id;
      body.name = str(f.name);
      body.email = str(f.email);
      body.phone = str(f.phone);
      body.company = str(f.company);
      body.message = buildMessage(f.message, x);
      body.b2x_hp = '';

      var p = fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true,
        credentials: 'omit'
      });
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (e) {}
  };
})();
