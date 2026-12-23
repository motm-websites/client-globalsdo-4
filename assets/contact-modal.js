/*
  Shared "Contact" popup + sticky "Talk to an Expert" button
  (menu: Talk to an Expert / Book a Call / Chat on WhatsApp).
  Injected on every page except contact.html.
  Opens the SAME enquiry form (fields/validation/submit) used on contact.html,
  in a modal, instead of navigating to the Contact page. The Contact page
  itself is untouched and still reachable (e.g. via the footer "Contact" link).
*/
(function () {
  'use strict';

  if (window.__gsdoContactModalInit) return;
  window.__gsdoContactModalInit = true;

  var PROJECT_ID = "globalsdo-4";

  var STYLE = ''
    + '#gsdo-contact-modal-overlay{position:fixed;inset:0;background:rgba(10,10,10,0.62);z-index:9998;display:none;align-items:center;justify-content:center;padding:1.25rem;overflow-y:auto;}'
    + '#gsdo-contact-modal-overlay.gsdo-open{display:flex;}'
    + '#gsdo-contact-modal{position:relative;background:#ffffff;color:#111111;width:100%;max-width:640px;border-radius:10px;padding:clamp(1.5rem,4vw,2.5rem);margin:auto;box-shadow:0 20px 60px rgba(0,0,0,0.35);font-family:"Inter",system-ui,sans-serif;max-height:90vh;overflow-y:auto;}'
    + '#gsdo-contact-modal-close{position:absolute;top:0.75rem;right:0.75rem;width:36px;height:36px;border-radius:50%;border:none;background:#f2f0ee;color:#111111;font-size:1.35rem;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background 0.18s ease,color 0.18s ease;}'
    + '#gsdo-contact-modal-close:hover{background:var(--brand-accent,#cd3e2d);color:#fff;}'
    + '#gsdo-contact-modal h2.gsdo-modal-title{font-family:"Space Grotesk",system-ui,sans-serif;font-size:clamp(1.25rem,3vw,1.625rem);font-weight:700;margin:0 0 0.5rem;color:#111111;padding-right:2rem;line-height:1.2;}'
    + '#gsdo-contact-modal p.gsdo-modal-sub{font-size:0.9rem;color:#4a4540;margin:0 0 1.5rem;line-height:1.6;}'
    + '#gsdo-contact-modal .gsdo-form-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem;}'
    + '#gsdo-contact-modal .gsdo-form-group{display:flex;flex-direction:column;gap:0.35rem;margin-bottom:1rem;}'
    + '#gsdo-contact-modal .gsdo-form-group label{font-size:0.8125rem;font-weight:600;color:#111111;letter-spacing:0.02em;}'
    + '#gsdo-contact-modal input,#gsdo-contact-modal select,#gsdo-contact-modal textarea{font-family:"Inter",system-ui,sans-serif;font-size:0.9375rem;color:#111111;background:#ffffff;border:1.5px solid #e2ddd8;border-radius:5px;padding:0.65rem 0.85rem;width:100%;outline:none;transition:border-color 0.2s ease,box-shadow 0.2s ease;-webkit-appearance:none;appearance:none;}'
    + '#gsdo-contact-modal select{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 16\'%3E%3Cpolyline points=\'4 6 8 10 12 6\' stroke=\'%237a746e\' stroke-width=\'1.5\' fill=\'none\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 0.75rem center;background-size:16px;padding-right:2.25rem;cursor:pointer;}'
    + '#gsdo-contact-modal textarea{resize:vertical;min-height:96px;}'
    + '#gsdo-contact-modal input:focus,#gsdo-contact-modal select:focus,#gsdo-contact-modal textarea:focus{border-color:var(--brand-accent,#cd3e2d);box-shadow:0 0 0 3px rgba(205,62,45,0.12);}'
    + '#gsdo-contact-modal fieldset.gsdo-checkbox-group{border:none;margin:0 0 1.125rem;padding:0;}'
    + '#gsdo-contact-modal fieldset.gsdo-checkbox-group legend{font-size:0.8125rem;font-weight:600;color:#111111;margin-bottom:0.5rem;padding:0;}'
    + '#gsdo-contact-modal .gsdo-checkbox-grid{display:grid;grid-template-columns:1fr 1fr;gap:0.5rem 1rem;}'
    + '#gsdo-contact-modal .gsdo-checkbox-item{display:flex;align-items:center;gap:0.5rem;font-size:0.85rem;color:#4a4540;cursor:pointer;}'
    + '#gsdo-contact-modal .gsdo-checkbox-item input[type="checkbox"]{width:16px;height:16px;min-width:16px;padding:0;-webkit-appearance:checkbox;appearance:auto;accent-color:var(--brand-accent,#cd3e2d);cursor:pointer;}'
    + '#gsdo-contact-modal .gsdo-submit-btn{display:inline-flex;align-items:center;justify-content:center;gap:0.5rem;width:100%;font-family:"Inter",system-ui,sans-serif;font-weight:600;font-size:0.9375rem;border-radius:5px;padding:0.85rem 1.5rem;cursor:pointer;border:2px solid var(--brand-accent,#cd3e2d);background:var(--brand-accent,#cd3e2d);color:#fff;margin-top:0.375rem;transition:background 0.2s ease,border-color 0.2s ease;}'
    + '#gsdo-contact-modal .gsdo-submit-btn:hover{background:var(--brand-accent-2,#942d20);border-color:var(--brand-accent-2,#942d20);}'
    + '#gsdo-contact-modal .gsdo-submit-btn:disabled{opacity:0.7;cursor:not-allowed;}'
    + '#gsdo-contact-modal .gsdo-form-msg{margin-top:1rem;padding:0.8rem 1rem;border-radius:5px;font-size:0.875rem;font-weight:500;display:none;}'
    + '#gsdo-contact-modal .gsdo-form-msg.success{background:#f0faf4;border:1.5px solid #4caf6e;color:#1a5c32;display:block;}'
    + '#gsdo-contact-modal .gsdo-form-msg.error{background:#fdf2f1;border:1.5px solid #cd3e2d;color:#942d20;display:block;}'
    + '@media (max-width:480px){#gsdo-contact-modal .gsdo-form-row{grid-template-columns:1fr;}#gsdo-contact-modal .gsdo-checkbox-grid{grid-template-columns:1fr;}}'
    + 'body.gsdo-modal-open{overflow:hidden;}'
    + '#gsdo-expert-fab{position:fixed;right:1.5rem;bottom:1.5rem;left:auto;top:auto;z-index:8500;display:flex;flex-direction:column;align-items:flex-end;gap:0.6rem;font-family:"Inter",system-ui,sans-serif;}'
    + '#gsdo-expert-toggle{display:inline-flex;align-items:center;gap:0.55rem;background:var(--brand-accent,#cd3e2d);color:#fff;padding:0.8rem 1.15rem;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,0.22);font-family:"Inter",system-ui,sans-serif;font-size:0.875rem;font-weight:600;border:none;cursor:pointer;letter-spacing:0.01em;transition:background 0.2s ease,transform 0.2s ease;}'
    + '#gsdo-expert-toggle:hover{background:var(--brand-accent-2,#942d20);transform:translateY(-2px);}'
    + '#gsdo-expert-toggle:focus-visible{outline:3px solid var(--brand-accent,#cd3e2d);outline-offset:3px;}'
    + '#gsdo-expert-toggle svg{display:block;width:18px;height:18px;flex-shrink:0;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}'
    + '#gsdo-expert-toggle .gsdo-ic-close{display:none;}'
    + '#gsdo-expert-fab.gsdo-open #gsdo-expert-toggle .gsdo-ic-chat{display:none;}'
    + '#gsdo-expert-fab.gsdo-open #gsdo-expert-toggle .gsdo-ic-close{display:block;}'
    + '#gsdo-expert-toggle .gsdo-btn-label{white-space:nowrap;}'
    + '#gsdo-expert-menu{background:#ffffff;border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,0.22);border:1px solid #e2ddd8;padding:0.4rem;width:260px;max-width:calc(100vw - 2rem);opacity:0;visibility:hidden;transform:translateY(8px);transition:opacity 0.2s ease,transform 0.2s ease,visibility 0.2s;}'
    + '#gsdo-expert-fab.gsdo-open #gsdo-expert-menu{opacity:1;visibility:visible;transform:none;}'
    + '#gsdo-expert-menu .gsdo-menu-item{display:flex;align-items:center;gap:0.75rem;width:100%;padding:0.65rem 0.7rem;border-radius:7px;background:transparent;color:#111111;text-decoration:none;font-family:"Inter",system-ui,sans-serif;transition:background 0.18s ease;}'
    + '#gsdo-expert-menu .gsdo-menu-item:hover{background:#f2f0ee;}'
    + '#gsdo-expert-menu .gsdo-menu-item:focus-visible{outline:2px solid var(--brand-accent,#cd3e2d);outline-offset:-2px;}'
    + '#gsdo-expert-menu .gsdo-menu-ic{width:36px;height:36px;min-width:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--brand-accent,#cd3e2d);color:#fff;}'
    + '#gsdo-expert-menu .gsdo-menu-ic svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}'
    + '#gsdo-expert-menu .gsdo-menu-wa .gsdo-menu-ic{background:#25D366;}'
    + '#gsdo-expert-menu .gsdo-menu-wa .gsdo-menu-ic svg{fill:currentColor;stroke:none;}'
    + '#gsdo-expert-menu .gsdo-menu-text{display:flex;flex-direction:column;gap:0.1rem;line-height:1.3;}'
    + '#gsdo-expert-menu .gsdo-menu-title{font-size:0.875rem;font-weight:600;color:#111111;}'
    + '#gsdo-expert-menu .gsdo-menu-sub{font-size:0.75rem;color:#7a746e;}'
    + '@media (max-width:640px){#gsdo-expert-fab{right:1rem;bottom:1rem;}#gsdo-expert-toggle{padding:0.85rem;border-radius:50%;box-shadow:0 6px 18px rgba(0,0,0,0.28);}#gsdo-expert-toggle:hover{transform:none;}#gsdo-expert-toggle .gsdo-btn-label{display:none;}}';

  var MODAL_HTML = ''
    + '<div id="gsdo-contact-modal-overlay" aria-hidden="true">'
    + '  <div id="gsdo-contact-modal" role="dialog" aria-modal="true" aria-labelledby="gsdo-modal-title">'
    + '    <button type="button" id="gsdo-contact-modal-close" aria-label="Close">&times;</button>'
    + '    <h2 class="gsdo-modal-title" id="gsdo-modal-title">Get in Touch</h2>'
    + '    <p class="gsdo-modal-sub">Share your target markets, industry and current pipeline goals, and a sales development expert will follow up.</p>'
    + '    <form id="gsdo-enquiry-form" novalidate>'
    + '      <div class="gsdo-form-group">'
    + '        <label for="gsdo-f-company">Company name</label>'
    + '        <input type="text" id="gsdo-f-company" name="company" placeholder="Your company" autocomplete="organization" required>'
    + '      </div>'
    + '      <div class="gsdo-form-row">'
    + '        <div class="gsdo-form-group">'
    + '          <label for="gsdo-f-name">Full name</label>'
    + '          <input type="text" id="gsdo-f-name" name="name" placeholder="e.g. Rahul Sharma" autocomplete="name" required>'
    + '        </div>'
    + '        <div class="gsdo-form-group">'
    + '          <label for="gsdo-f-role">Role</label>'
    + '          <input type="text" id="gsdo-f-role" name="role" placeholder="e.g. Export Sales Director" autocomplete="organization-title">'
    + '        </div>'
    + '      </div>'
    + '      <div class="gsdo-form-group">'
    + '        <label for="gsdo-f-email">Business email</label>'
    + '        <input type="email" id="gsdo-f-email" name="email" placeholder="you@company.com" autocomplete="email" required>'
    + '      </div>'
    + '      <div class="gsdo-form-group">'
    + '        <label for="gsdo-f-phone">Phone</label>'
    + '        <input type="tel" id="gsdo-f-phone" name="phone" placeholder="+1 555 000 0000" autocomplete="tel" required>'
    + '      </div>'
    + '      <fieldset class="gsdo-checkbox-group">'
    + '        <legend>Target export region(s)</legend>'
    + '        <div class="gsdo-checkbox-grid">'
    + '          <label class="gsdo-checkbox-item"><input type="checkbox" name="regions" value="europe"> Europe</label>'
    + '          <label class="gsdo-checkbox-item"><input type="checkbox" name="regions" value="north-america"> North America</label>'
    + '          <label class="gsdo-checkbox-item"><input type="checkbox" name="regions" value="asia-pacific"> Asia-Pacific</label>'
    + '          <label class="gsdo-checkbox-item"><input type="checkbox" name="regions" value="middle-east-gcc"> Middle East &amp; GCC</label>'
    + '        </div>'
    + '      </fieldset>'
    + '      <div class="gsdo-form-group">'
    + '        <label for="gsdo-f-sector">Industry</label>'
    + '        <select id="gsdo-f-sector" name="sector" required>'
    + '          <option value="" disabled selected>Select your industry</option>'
    + '          <option value="manufacturing">Manufacturing</option>'
    + '          <option value="precision-components">Precision Components</option>'
    + '          <option value="capital-equipment">Machinery &amp; Capital Equipment</option>'
    + '          <option value="industrial-automation">Industrial Automation</option>'
    + '          <option value="fluid-handling">Fluid Handling</option>'
    + '          <option value="packaging-process">Packaging &amp; Process Equipment</option>'
    + '          <option value="other">Other</option>'
    + '        </select>'
    + '      </div>'
    + '      <div class="gsdo-form-group">'
    + '        <label for="gsdo-f-looking-for">What you\'re looking for</label>'
    + '        <select id="gsdo-f-looking-for" name="lookingFor">'
    + '          <option value="" disabled selected>Select an option</option>'
    + '          <option value="outsourced-sdr">Outsourced SDR</option>'
    + '          <option value="appointment-setting">Appointment Setting</option>'
    + '          <option value="account-research">Account Research</option>'
    + '          <option value="outbound-execution">Outbound Execution</option>'
    + '          <option value="international-abm">International ABM</option>'
    + '          <option value="offshore-sales-development">Offshore Sales Development</option>'
    + '          <option value="not-sure-yet">Not sure yet</option>'
    + '        </select>'
    + '      </div>'
    + '      <div class="gsdo-form-group">'
    + '        <label for="gsdo-f-message">Brief message about your current pipeline goals</label>'
    + '        <textarea id="gsdo-f-message" name="message" rows="4" placeholder="Briefly describe your current pipeline goals." required></textarea>'
    + '      </div>'
    + '      <button type="submit" class="gsdo-submit-btn" id="gsdo-enquiry-submit-btn">Build My Global Sales Pipeline</button>'
    + '      <div class="gsdo-form-msg" id="gsdo-enquiry-form-msg" role="alert" aria-live="polite"></div>'
    + '    </form>'
    + '  </div>'
    + '</div>';

  var CALENDAR_ICON = ''
    + '<svg viewBox="0 0 24 24" aria-hidden="true">'
    + '<rect x="3" y="4.5" width="18" height="16" rx="2" stroke-width="1.8"/>'
    + '<path d="M16 2.5v4M8 2.5v4M3 9.5h18" stroke-width="1.8" stroke-linecap="round"/>'
    + '<path d="M8.5 14l2 2 4-4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
    + '</svg>';

  var BOOK_CALL_URL = 'https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ1Fq49IiWrB2ZS85tokKUW_Oi3rFPPiUUDj_5A52HiZXbANmo6XOVlvIPh_cxtjQOrwFFqvKHX3';

  var WHATSAPP_ICON = ''
    + '<svg viewBox="0 0 24 24" aria-hidden="true">'
    + '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>'
    + '</svg>';

  var WHATSAPP_URL = 'https://wa.me/918885831688?text='
    + encodeURIComponent('Hi GlobalSDO, I’m interested in your outsourced SDR and sales development services. I’d like to discuss my requirements.');

  var CHAT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var CLOSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  // Single floating "Talk to an Expert" button; opens a menu of contact options.
  var EXPERT_FAB_HTML = ''
    + '<div id="gsdo-expert-fab">'
    + '<div id="gsdo-expert-menu">'
    + '<a class="gsdo-menu-item" id="gsdo-menu-expert" href="/contact.html">'
    + '<span class="gsdo-menu-ic">' + CHAT_ICON + '</span>'
    + '<span class="gsdo-menu-text"><span class="gsdo-menu-title">Talk to an Expert</span><span class="gsdo-menu-sub">Send us your requirements</span></span>'
    + '</a>'
    + '<a class="gsdo-menu-item" href="' + BOOK_CALL_URL + '" target="_blank" rel="noopener noreferrer">'
    + '<span class="gsdo-menu-ic">' + CALENDAR_ICON + '</span>'
    + '<span class="gsdo-menu-text"><span class="gsdo-menu-title">Book a Call</span><span class="gsdo-menu-sub">Pick a time that suits you</span></span>'
    + '</a>'
    + '<a class="gsdo-menu-item gsdo-menu-wa" href="' + WHATSAPP_URL + '" target="_blank" rel="noopener noreferrer">'
    + '<span class="gsdo-menu-ic">' + WHATSAPP_ICON + '</span>'
    + '<span class="gsdo-menu-text"><span class="gsdo-menu-title">Chat on WhatsApp</span><span class="gsdo-menu-sub">+91 88858 31688</span></span>'
    + '</a>'
    + '</div>'
    + '<button type="button" id="gsdo-expert-toggle" aria-expanded="false" aria-controls="gsdo-expert-menu" aria-label="Talk to an Expert">'
    + '<span class="gsdo-ic-chat">' + CHAT_ICON + '</span>'
    + '<span class="gsdo-ic-close">' + CLOSE_ICON + '</span>'
    + '<span class="gsdo-btn-label">Talk to an Expert</span>'
    + '</button>'
    + '</div>';

  var lastFocusedEl = null;

  function injectStyle() {
    var style = document.createElement('style');
    style.id = 'gsdo-contact-modal-style';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  function injectHtml(html) {
    var wrap = document.createElement('div');
    wrap.innerHTML = html;
    document.body.appendChild(wrap.firstElementChild);
  }

  function closeMobileNavIfOpen() {
    try {
      var hamburger = document.getElementById('nav-hamburger');
      var mobileMenu = document.getElementById('nav-mobile');
      if (mobileMenu && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        if (hamburger) {
          hamburger.classList.remove('open');
          hamburger.setAttribute('aria-expanded', 'false');
        }
      }
    } catch (e) {}
  }

  function openModal(triggerEl) {
    var overlay = document.getElementById('gsdo-contact-modal-overlay');
    if (!overlay) return;
    closeMobileNavIfOpen();
    lastFocusedEl = triggerEl || document.activeElement;
    overlay.classList.add('gsdo-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gsdo-modal-open');
    setTimeout(function () {
      var firstField = document.getElementById('gsdo-f-company');
      if (firstField) firstField.focus();
    }, 10);
  }

  function closeModal() {
    var overlay = document.getElementById('gsdo-contact-modal-overlay');
    if (!overlay) return;
    overlay.classList.remove('gsdo-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gsdo-modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function wireModalChrome() {
    var overlay = document.getElementById('gsdo-contact-modal-overlay');
    var closeBtn = document.getElementById('gsdo-contact-modal-close');

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }
    if (overlay) {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) closeModal();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay && overlay.classList.contains('gsdo-open')) {
        closeModal();
      }
    });
  }

  function wireOpenTriggers() {
    var links = document.querySelectorAll('a[href="contact.html"], a[href="/contact.html"]');
    links.forEach(function (link) {
      if (link.closest('#footer')) return; // keep Contact page reachable via footer link
      if (link.closest('#nav-about-dropdown')) return; // keep Contact page reachable via the About nav dropdown
      if (link.closest('#gsdo-expert-fab')) return; // wired in wireExpertFab
      link.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(link);
      });
    });
  }

  function wireExpertFab() {
    var fab = document.getElementById('gsdo-expert-fab');
    var toggle = document.getElementById('gsdo-expert-toggle');
    var expertLink = document.getElementById('gsdo-menu-expert');
    if (!fab || !toggle) return;

    function setOpen(open) {
      fab.classList.toggle('gsdo-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
      setOpen(!fab.classList.contains('gsdo-open'));
    });
    document.addEventListener('click', function (e) {
      if (!fab.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && fab.classList.contains('gsdo-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    fab.querySelectorAll('.gsdo-menu-item').forEach(function (item) {
      item.addEventListener('click', function () { setOpen(false); });
    });
    if (expertLink) {
      expertLink.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(toggle);
      });
    }
  }

  function wireForm() {
    var form = document.getElementById('gsdo-enquiry-form');
    var submitBtn = document.getElementById('gsdo-enquiry-submit-btn');
    var msgEl = document.getElementById('gsdo-enquiry-form-msg');
    if (!form || !submitBtn || !msgEl) return;

    function showMsg(type, text) {
      msgEl.className = 'gsdo-form-msg ' + type;
      msgEl.textContent = text;
    }
    function clearMsg() {
      msgEl.className = 'gsdo-form-msg';
      msgEl.textContent = '';
    }
    function getCheckedRegions() {
      var checked = [];
      try {
        form.querySelectorAll('input[name="regions"]:checked').forEach(function (cb) {
          checked.push(cb.value);
        });
      } catch (e) {}
      return checked.join(', ');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearMsg();

      var nameVal       = (form.querySelector('#gsdo-f-name')        || {}).value  || '';
      var roleVal       = (form.querySelector('#gsdo-f-role')        || {}).value  || '';
      var companyVal    = (form.querySelector('#gsdo-f-company')     || {}).value  || '';
      var emailVal      = (form.querySelector('#gsdo-f-email')       || {}).value  || '';
      var phoneVal      = (form.querySelector('#gsdo-f-phone')       || {}).value  || '';
      var sectorVal     = (form.querySelector('#gsdo-f-sector')      || {}).value  || '';
      var lookingForVal = (form.querySelector('#gsdo-f-looking-for') || {}).value  || '';
      var regionVal     = getCheckedRegions();
      var msgVal        = (form.querySelector('#gsdo-f-message')     || {}).value  || '';

      if (!nameVal.trim() || !companyVal.trim() || !emailVal.trim() || !phoneVal.trim() || !msgVal.trim()) {
        showMsg('error', 'Please complete all required fields (Name, Company, Email, Phone, and your message) before submitting.');
        return;
      }

      var fullMessage = msgVal.trim();
      if (roleVal.trim())   fullMessage = 'Role: ' + roleVal.trim() + '\n\n' + fullMessage;
      if (lookingForVal)    fullMessage = 'Looking For: ' + lookingForVal + '\n' + fullMessage;
      if (sectorVal)        fullMessage = 'Industry: ' + sectorVal + '\n' + fullMessage;
      if (regionVal)        fullMessage = 'Target Regions: ' + regionVal + '\n' + fullMessage;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      fetch('https://studio.forgegrowth.agency/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: PROJECT_ID,
          name:      nameVal.trim(),
          email:     emailVal.trim(),
          phone:     phoneVal.trim(),
          company:   companyVal.trim(),
          message:   fullMessage
        })
      })
      .then(function (res) {
        if (res.ok) return null;
        return res.json().then(function (data) {
          throw new Error((data && data.error) ? data.error : 'Server error (' + res.status + ')');
        });
      })
      .then(function () {
        showMsg('success', 'Your enquiry has been sent. We will come back to you with a direct response — not an automated sequence.');
        form.reset();
      })
      .catch(function (err) {
        showMsg('error', err && err.message ? err.message : 'Something went wrong. Please try calling us directly on +91 8885831688.');
      })
      .finally(function () {
        window.b2xCrmForward && window.b2xCrmForward({name: nameVal, email: emailVal, phone: phoneVal, company: companyVal, message: msgVal}, {form: 'contact-modal', 'Target Regions': regionVal, 'Industry': sectorVal, 'Looking For': lookingForVal, 'Role': roleVal});
        submitBtn.disabled = false;
        submitBtn.textContent = 'Build My Global Sales Pipeline';
      });
    });
  }

  function init() {
    injectStyle();
    injectHtml(MODAL_HTML);
    injectHtml(EXPERT_FAB_HTML);
    wireModalChrome();
    wireForm();
    wireOpenTriggers();
    wireExpertFab();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
