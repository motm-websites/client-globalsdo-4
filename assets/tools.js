/* GlobalSDO free tools (Section 4.14). Each [data-tool] box gets a form and a live result.
   Everything runs in the browser; nothing is stored or sent unless the visitor submits the contact form. */
(function () {
  'use strict';

  var usd = function (n) { return (n < 0 ? '-$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var pct = function (n) { return (Math.round(n * 1000) / 10) + '%'; };
  var dec = function (n, d) { return (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('en-US'); };
  var bad = function (n) { return !isFinite(n); };

  function num(id, label, value, o) { o = o || {}; return { id: id, label: label, value: value, type: 'number', min: o.min, max: o.max, step: o.step }; }
  function txt(id, label, area) { return { id: id, label: label, value: '', type: area ? 'textarea' : 'text' }; }
  function sel(id, label, options, value) { return { id: id, label: label, value: value, type: 'select', options: options }; }

  // Ratings tools share one shape: a score per area, optional editable weights.
  function ratings(areas, min, max, weights) {
    var f = [];
    areas.forEach(function (a, i) {
      f.push(num('r' + i, a[0] + ' (' + min + ' to ' + max + ')', a[1], { min: min, max: max, step: 1 }));
      if (weights) f.push(num('w' + i, a[0] + ' weight (%)', a[2], { min: 0, max: 100, step: 1 }));
    });
    return f;
  }
  function readRatings(v, areas, min, max) {
    return areas.map(function (a, i) {
      var r = v['r' + i];
      if (bad(r) || r < min || r > max) return null;
      return { name: a[0], r: r, w: v['w' + i] };
    });
  }
  function weighted(list) {
    var sw = 0, s = 0;
    list.forEach(function (x) { sw += x.w; s += x.r * x.w; });
    return sw > 0 ? { score: s / sw, weightTotal: sw } : null;
  }
  function weakest(list, n) {
    return list.slice().sort(function (a, b) { return a.r - b.r; }).slice(0, n).map(function (x) { return x.name + ' (' + x.r + ')'; }).join(', ');
  }

  var READY = [['Offer and positioning clarity', ''], ['ICP definition', ''], ['Sales owner', ''], ['Follow-up speed and capacity', ''],
    ['Product knowledge material', ''], ['CRM and tools', ''], ['Budget and timeline', ''], ['Success measures', '']];
  var SCORE = [['Research accuracy', 4, 20], ['Conversation quality', 3, 20], ['Meetings accepted', 4, 25], ['CRM discipline', 5, 15],
    ['Follow-up speed', 3, 10], ['Coaching response', 4, 10]];
  var ACCOUNT = [['Industry fit', 5, 25], ['Size', 4, 15], ['Product relevance', 4, 25], ['Buying triggers', 2, 15],
    ['Stakeholder access', 3, 10], ['Competitor presence', 3, 10]];
  var AUDIT = [['ICP and targeting', 4], ['Data quality', 2], ['Messaging', 3], ['Outreach channels', ''], ['Qualification', 2],
    ['Handover', ''], ['Follow-up', 3], ['CRM discipline', ''], ['Reporting', 3]];
  var ZONES = [['America/New_York', 'US Eastern'], ['America/Chicago', 'US Central'], ['America/Denver', 'US Mountain'],
    ['America/Los_Angeles', 'US Pacific'], ['America/Toronto', 'Canada Eastern'], ['Europe/London', 'United Kingdom'],
    ['Europe/Berlin', 'Germany and Central Europe'], ['Europe/Stockholm', 'Nordics'], ['Asia/Dubai', 'UAE'],
    ['Asia/Riyadh', 'Saudi Arabia'], ['Asia/Singapore', 'Singapore'], ['Australia/Sydney', 'Australia (Sydney)'],
    ['Australia/Perth', 'Australia (Perth)']];

  // Minutes the zone is ahead of UTC at instant t (ms).
  function offsetMin(tz, t) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(new Date(t)).forEach(function (x) { p[x.type] = +x.value; });
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Math.floor(t / 60000) * 60000) / 60000);
  }
  function hm(s) { var m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : NaN; }
  function clock(tz, t) { return new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(new Date(t)); }
  // Overlap (minutes) between [a0,a1) and a daily local window [s,e) in tz, checked on the days around a0.
  function overlapWith(tz, a0, a1, s, e) {
    var total = 0;
    for (var k = -1; k <= 1; k++) {
      var noon = a0 + k * 864e5, off = offsetMin(tz, noon), local = new Date(noon + off * 6e4);
      var midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - off * 6e4;
      var b0 = midnight + s * 6e4, b1 = midnight + (e > s ? e : e + 1440) * 6e4;
      total += Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
    }
    return total / 6e4;
  }
  function hours(m) { return dec(m / 60, 1) + ' hours'; }

  var TOOLS = {
    'sdr-cost': {
      fields: [num('salary', 'Local annual base salary ($)', 60000), num('overhead', 'Employment overhead (%)', 30),
        num('other', 'Recruitment, software and management cost ($ per year)', 0), num('commission', 'Commission or bonus ($ per year)', 0),
        num('fee', 'Offshore monthly fee ($)', 1800), num('extras', 'Offshore extras ($ per year)', 0)],
      calc: function (v) {
        var local = v.salary * (1 + v.overhead / 100) + v.other + v.commission, off = v.fee * 12 + v.extras, d = local - off;
        return [['Local annual cost', usd(local)], ['Offshore annual cost', usd(off)], ['Difference', usd(d) + (local ? ', or ' + pct(d / local) : '')]];
      }
    },
    'team-builder': {
      fields: [txt('hq', 'Company headquarters'), txt('markets', 'Target selling markets'), txt('industry', 'Industry and product type'),
        sel('icp', 'ICP maturity', ['Clear and documented', 'Partly defined', 'Not yet defined'], 'Partly defined'),
        sel('shift', 'Shift coverage', ['US hours', 'UK and Europe hours', 'Middle East hours', 'Australia and APAC hours', 'Mixed'], 'US hours'),
        sel('model', 'Management model', ['You manage the team', 'Managed by GlobalSDO'], 'You manage the team'),
        num('rSeats', 'Market researcher seats', 1, { min: 0, step: 1 }), num('rCost', 'Market researcher monthly seat ($)', 650),
        num('sSeats', 'SDR or BDR seats', 2, { min: 0, step: 1 }), num('sCost', 'SDR or BDR monthly seat ($)', 1500),
        num('mgmt', 'Management ($ per month)', 0), num('tools', 'Tools ($ per month)', 0), num('shiftp', 'Shift premium ($ per month)', 0),
        num('scope', 'Other scope items ($ per month)', 0), txt('crm', 'CRM and channels'), txt('budget', 'Budget')],
      calc: function (v) {
        var seats = v.rSeats * v.rCost + v.sSeats * v.sCost, total = seats + v.mgmt + v.tools + v.shiftp + v.scope, inc = [];
        if (v.rSeats > 0) inc.push(v.rSeats + ' × market researcher');
        if (v.sSeats > 0) inc.push(v.sSeats + ' × SDR or BDR');
        [['mgmt', 'management'], ['tools', 'tools'], ['shiftp', 'shift premium'], ['scope', 'other scope items']].forEach(function (x) { if (v[x[0]] > 0) inc.push(x[1]); });
        return [['Seats', String(v.rSeats + v.sSeats)], ['Seat total', usd(seats) + ' per month'], ['Indicative monthly estimate', usd(total)],
          ['Included', inc.join(', ') || 'Nothing selected']];
      }
    },
    'roi': {
      fields: [num('cost', 'Total monthly program cost ($)', 3650), num('meetings', 'Accepted meetings per month', 8),
        num('m2o', 'Meeting-to-opportunity rate (%)', 35), num('win', 'Opportunity-to-win rate (%)', 20),
        num('deal', 'Average deal value ($)', 15000), num('margin', 'Gross margin (%)', 60)],
      calc: function (v) {
        var opp = v.meetings * v.m2o / 100, wins = opp * v.win / 100, rev = wins * v.deal, gp = rev * v.margin / 100;
        return [['Opportunities', dec(opp, 2)], ['Wins', dec(wins, 2)], ['Revenue', usd(rev)], ['Gross profit', usd(gp)],
          ['Simple monthly ROI', v.cost > 0 ? pct((gp - v.cost) / v.cost) : 'Enter a program cost']];
      }
    },
    'pipeline': {
      fields: [num('target', 'New revenue target ($)', 600000), num('win', 'Win rate (%)', 20), num('deal', 'Average deal value ($)', 30000),
        num('current', 'Current open pipeline ($)', 0), sel('period', 'Planning period', ['Year', 'Quarter'], 'Year')],
      calc: function (v) {
        if (!(v.win > 0) || !(v.deal > 0)) return null;
        var req = v.target / (v.win / 100), deals = v.target / v.deal, opps = deals / (v.win / 100);
        return [['Required pipeline', usd(req)], ['Coverage ratio', dec(req / v.target, 1) + '×'], ['Deals needed', dec(Math.ceil(deals), 0)],
          ['Opportunities needed', dec(Math.ceil(opps), 0) + (v.period === 'Year' ? ' (about ' + dec(Math.ceil(opps / 4), 0) + ' per quarter)' : '')],
          ['Pipeline gap', usd(Math.max(0, req - v.current))]];
      }
    },
    'reverse-funnel': {
      fields: [num('customers', 'Target new customers', 10), num('close', 'Opportunity-to-customer rate (%)', 20),
        num('m2o', 'Meeting-to-opportunity rate (%)', 35), num('c2m', 'Conversation-to-meeting rate (%)', 25), num('k2c', 'Contact-to-conversation rate (%)', 5)],
      calc: function (v) {
        if (!(v.close > 0 && v.m2o > 0 && v.c2m > 0 && v.k2c > 0)) return null;
        var o = Math.ceil(v.customers / (v.close / 100)), m = Math.ceil(o / (v.m2o / 100)), c = Math.ceil(m / (v.c2m / 100)), k = Math.ceil(c / (v.k2c / 100));
        return [['Opportunities', dec(o, 0)], ['Accepted meetings', dec(m, 0)], ['Conversations', dec(c, 0)], ['Contacts attempted', dec(k, 0)]];
      }
    },
    'capacity': {
      fields: [num('contacts', 'Contacts to attempt in the period', 11440), num('days', 'Working days in the period', 62),
        num('perDay', 'Activities one SDR can handle per day', 80), num('util', 'Utilisation (%)', 100)],
      calc: function (v) {
        var eff = v.perDay * v.util / 100;
        if (!(v.days > 0) || !(eff > 0)) return null;
        var daily = v.contacts / v.days, n = daily / eff;
        return [['Daily activity needed', 'About ' + dec(Math.round(daily), 0)], ['Effective capacity per SDR per day', dec(eff, 1)],
          ['SDRs needed', dec(Math.ceil(n), 0) + ' (' + dec(n, 1) + ' rounded up)']];
      }
    },
    'cost-per-meeting': {
      fields: [num('cost', 'Total program cost ($)', 2000), num('booked', 'Meetings booked', 6), num('held', 'Meetings held', 5),
        num('accepted', 'Meetings accepted', 4), num('opps', 'Opportunities created (optional)', 2)],
      calc: function (v) {
        var per = function (n) { return n > 0 ? usd(v.cost / n) + ' each' : 'Not available'; };
        return [['Cost per booked meeting', per(v.booked)], ['Cost per held meeting', per(v.held)], ['Cost per accepted meeting', per(v.accepted)],
          ['Cost per opportunity', per(v.opps)]];
      }
    },
    'readiness': {
      fields: ratings(READY, 0, 3, false),
      calc: function (v) {
        var list = readRatings(v, READY, 0, 3);
        if (list.indexOf(null) > -1) return 'Score each of the eight areas from 0 to 3 to see your result.';
        var t = list.reduce(function (s, x) { return s + x.r; }, 0);
        var band = t <= 8 ? 'Not ready yet. Fix fundamentals first.' : t <= 16 ? 'Partly ready. Start small or address gaps.' : 'Ready to start a scoped program.';
        return [['Score', t + ' of 24'], ['Band', band], ['Lowest-scoring areas', weakest(list, 3)]];
      }
    },
    'scorecard': {
      fields: ratings(SCORE, 1, 5, true),
      calc: function (v) {
        var list = readRatings(v, SCORE, 1, 5);
        if (list.indexOf(null) > -1) return 'Rate each area from 1 to 5 to see the score.';
        var w = weighted(list);
        if (!w) return 'Enter at least one weight above 0.';
        return [['Weighted score', dec(w.score, 2) + ' of 5 (' + pct(w.score / 5) + ')'], ['Weakest areas', weakest(list, 2)]]
          .concat(Math.round(w.weightTotal) !== 100 ? [['Note', 'Weights add up to ' + dec(w.weightTotal, 0) + '%, so the score is scaled to 100%.']] : []);
      }
    },
    'time-zone': {
      fields: [sel('tz', 'Your location or buyer market', ZONES.map(function (z) { return z[1]; }), 'US Eastern'),
        { id: 'bizStart', label: 'Your business hours start', value: '09:00', type: 'time' }, { id: 'bizEnd', label: 'Your business hours end', value: '17:00', type: 'time' },
        { id: 'buyStart', label: 'Buyer calling hours start', value: '09:00', type: 'time' }, { id: 'buyEnd', label: 'Buyer calling hours end', value: '17:00', type: 'time' },
        { id: 'shiftStart', label: 'Proposed India shift start (IST)', value: '18:00', type: 'time' }, { id: 'shiftEnd', label: 'Proposed India shift end (IST)', value: '03:00', type: 'time' },
        { id: 'date', label: 'Date', value: new Date().toISOString().slice(0, 10), type: 'date' }],
      calc: function (v) {
        var tz = (ZONES.filter(function (z) { return z[1] === v.tz; })[0] || ZONES[0])[0], d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.date || '');
        var s = hm(v.shiftStart), e = hm(v.shiftEnd), bs = hm(v.bizStart), be = hm(v.bizEnd), ys = hm(v.buyStart), ye = hm(v.buyEnd);
        if (!d || [s, e, bs, be, ys, ye].some(bad)) return 'Enter all times and a date to see the overlap.';
        var a0 = Date.UTC(+d[1], +d[2] - 1, +d[3]) + (s - 330) * 6e4, a1 = a0 + ((e > s ? e : e + 1440) - s) * 6e4; // IST is UTC+5:30
        var dst = offsetMin(tz, a0) !== offsetMin(tz, a0 + 182 * 864e5);
        return [['India shift in your time zone', clock(tz, a0) + ' to ' + clock(tz, a1)], ['Overlap with your business hours', hours(overlapWith(tz, a0, a1, bs, be))],
          ['Overlap with buyer calling hours', hours(overlapWith(tz, a0, a1, ys, ye))],
          ['Daylight saving', dst ? 'This location changes its clocks, so the overlap changes during the year. Check both winter and summer.' : 'This location does not change its clocks during the year.']];
      }
    },
    'team-cost': {
      fields: [num('seats', 'Seats in the team (same roles for each option)', 1, { min: 1, step: 1 })].concat(
        // Seat costs start empty: only sourced, approved defaults may be shown.
        [['A', 'Option A (local)', ''], ['B', 'Option B', ''], ['C', 'Option C', ''], ['D', 'Option D', '']].reduce(function (f, o) {
          return f.concat([{ id: 'n' + o[0], label: 'Option ' + o[0] + ' name', value: o[1], type: 'text' }, num('c' + o[0], o[1] + ': monthly cost per seat ($)', o[2]),
            num('m' + o[0], o[1] + ': management and tools ($ per month)', 0), num('s' + o[0], o[1] + ': shift or premium costs ($ per month)', 0),
            num('x' + o[0], o[1] + ': recruitment and set-up costs ($ one-off)', 0)]);
        }, [])),
      calc: function (v) {
        var rows = [], base;
        ['A', 'B', 'C', 'D'].forEach(function (k) {
          var annual = (v.seats * v['c' + k] + v['m' + k] + v['s' + k]) * 12 + v['x' + k];
          if (k === 'A') base = annual;
          var d = base - annual;
          rows.push([v['n' + k] || 'Option ' + k, usd(annual) + (k === 'A' ? ' (baseline)' : d >= 0 ? ', ' + usd(d) + ' lower' : ', ' + usd(-d) + ' higher')]);
        });
        return rows;
      }
    },
    'icp': {
      fields: [txt('industry', 'Industry and sub-segment', true), txt('size', 'Company size and type', true), txt('geo', 'Geography', true),
        txt('products', 'Products or applications', true), txt('roles', 'Buyer roles', true), txt('triggers', 'Buying triggers', true),
        txt('exclusions', 'Exclusions', true), txt('best', 'Best customers', true)],
      print: true,
      calc: function (v) {
        var must = [['Industry', v.industry], ['Size', v.size], ['Geography', v.geo], ['Products or applications', v.products]]
          .filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ': ' + x[1]; }).join(' | ');
        if (!must && !v.roles && !v.triggers && !v.exclusions) return 'Fill in the fields above to draft your ICP.';
        return [['Must-have criteria', must || 'Not set'], ['Nice-to-have criteria (buying triggers to validate)', v.triggers || 'Not set'],
          ['Buyer roles', v.roles || 'Not set'], ['Exclusions', v.exclusions || 'Not set'], ['Best customers to learn from', v.best || 'Not set']];
      }
    },
    'target-account': {
      fields: ratings(ACCOUNT, 0, 5, true),
      calc: function (v) {
        var list = readRatings(v, ACCOUNT, 0, 5);
        if (list.indexOf(null) > -1) return 'Rate each criterion from 0 to 5 to see the score.';
        var w = weighted(list);
        if (!w) return 'Enter at least one weight above 0.';
        var p = w.score / 5, tier = p >= 0.8 ? 'A' : p >= 0.6 ? 'B' : 'C';
        var next = { A: 'Tier A accounts get the first and most personalised outreach.', B: 'Tier B accounts may need more research.', C: 'Tier C accounts can wait or be excluded.' }[tier];
        return [['Weighted score', dec(w.score, 2) + ' of 5 (' + pct(p) + ')'], ['Tier', tier], ['Next step', next]];
      }
    },
    'process-audit': {
      fields: ratings(AUDIT, 1, 5, false),
      calc: function (v) {
        var list = readRatings(v, AUDIT, 1, 5);
        if (list.indexOf(null) > -1) return 'Rate all nine stages from 1 to 5 to see your priority gaps.';
        var ranked = list.slice().sort(function (a, b) { return a.r - b.r; }), gaps = ranked.filter(function (x) { return x.r < 3; }).slice(0, 3);
        return [['Priority gaps', gaps.length ? gaps.map(function (x) { return x.name + ' (' + x.r + ')'; }).join(', ') : 'No stage scored below 3']]
          .concat(ranked.map(function (x) { return [x.name, String(x.r)]; }));
      }
    }
  };

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  var latest = ''; // plain-text summary of the visible result, handed to the enquiry form

  function mount(box) {
    var key = box.getAttribute('data-tool'), tool = TOOLS[key];
    if (!tool) return;
    var form = el('form', { class: 'tl-form', novalidate: '' }), out = el('div', { class: 'tl-result', 'aria-live': 'polite' });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    tool.fields.forEach(function (f) {
      var id = 'tl-' + key + '-' + f.id, wrap = el('div', { class: 'tl-field' + (f.type === 'textarea' ? ' tl-wide' : '') }), input;
      wrap.appendChild(el('label', { for: id }, f.label));
      if (f.type === 'select') {
        input = el('select', { id: id, name: f.id });
        f.options.forEach(function (o) { var op = el('option', { value: o }, o); if (o === f.value) op.selected = true; input.appendChild(op); });
      } else {
        input = el(f.type === 'textarea' ? 'textarea' : 'input', { id: id, name: f.id, rows: f.type === 'textarea' ? 2 : null,
          type: f.type === 'textarea' ? null : f.type, min: f.min, max: f.max, step: f.step != null ? f.step : (f.type === 'number' ? 'any' : null),
          inputmode: f.type === 'number' ? 'decimal' : null });
        input.value = f.value;
      }
      wrap.appendChild(input);
      form.appendChild(wrap);
    });
    function update() {
      var v = {};
      tool.fields.forEach(function (f) {
        var raw = form.elements[f.id].value;
        v[f.id] = f.type === 'number' ? (raw === '' ? NaN : +raw) : raw.trim();
      });
      var numbersOk = tool.fields.every(function (f) { return f.type !== 'number' || /^r\d+$/.test(f.id) || isFinite(v[f.id]); }); // empty ratings are handled per tool
      var res = numbersOk ? tool.calc(v) : 'Enter a number in every field to see the result.';
      if (res == null) res = 'Check that rates and values are above zero.';
      out.innerHTML = '';
      out.appendChild(el('p', { class: 'tl-result-title' }, 'Your result'));
      if (typeof res === 'string') { out.appendChild(el('p', { class: 'tl-result-msg' }, res)); latest = ''; return; }
      var dl = el('dl');
      res.forEach(function (r) { dl.appendChild(el('dt', null, r[0])); dl.appendChild(el('dd', null, r[1])); });
      out.appendChild(dl);
      if (tool.print) {
        var b = el('button', { type: 'button', class: 'btn btn-outline tl-print' }, 'Print or save as PDF');
        b.addEventListener('click', function () { window.print(); });
        out.appendChild(b);
      }
      var inputs = tool.fields.filter(function (f) { return f.type !== 'number' && v[f.id]; }).map(function (f) { return f.label + ': ' + v[f.id]; });
      latest = (inputs.length ? inputs.join('\n') + '\n' : '') + res.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
    }
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    box.appendChild(form);
    box.appendChild(out);
    update();
  }

  // When a visitor asks for a report or proposal, pre-fill the enquiry message with this tool's result and URL.
  var autofilled = '';
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="contact.html"]');
    if (!a || !latest || a.closest('#nav, #footer')) return;
    setTimeout(function () {
      var msg = document.getElementById('gsdo-f-message');
      if (!msg || (msg.value && msg.value !== autofilled)) return;
      autofilled = msg.value = 'From ' + document.title.split(' | ')[0] + ' (' + location.href.split('#')[0] + ')\n' + latest;
    }, 0);
  }, true);

  function init() { [].forEach.call(document.querySelectorAll('[data-tool]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
