/*
  Shared "Contact" popup + sticky "Book a call" button.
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
    + '#gsdo-contact-modal .gsdo-checkbox-item input[type="checkbox"]{width:16px;height:16px;min-width:16px;accent-color:var(--brand-accent,#cd3e2d);cursor:pointer;}'
    + '#gsdo-contact-modal .gsdo-submit-btn{display:inline-flex;align-items:center;justify-content:center;gap:0.5rem;width:100%;font-family:"Inter",system-ui,sans-serif;font-weight:600;font-size:0.9375rem;border-radius:5px;padding:0.85rem 1.5rem;cursor:pointer;border:2px solid var(--brand-accent,#cd3e2d);background:var(--brand-accent,#cd3e2d);color:#fff;margin-top:0.375rem;transition:background 0.2s ease,border-color 0.2s ease;}'
    + '#gsdo-contact-modal .gsdo-submit-btn:hover{background:var(--brand-accent-2,#942d20);border-color:var(--brand-accent-2,#942d20);}'
    + '#gsdo-contact-modal .gsdo-submit-btn:disabled{opacity:0.7;cursor:not-allowed;}'
    + '#gsdo-contact-modal .gsdo-form-msg{margin-top:1rem;padding:0.8rem 1rem;border-radius:5px;font-size:0.875rem;font-weight:500;display:none;}'
    + '#gsdo-contact-modal .gsdo-form-msg.success{background:#f0faf4;border:1.5px solid #4caf6e;color:#1a5c32;display:block;}'
    + '#gsdo-contact-modal .gsdo-form-msg.error{background:#fdf2f1;border:1.5px solid #cd3e2d;color:#942d20;display:block;}'
    + '@media (max-width:480px){#gsdo-contact-modal .gsdo-form-row{grid-template-columns:1fr;}#gsdo-contact-modal .gsdo-checkbox-grid{grid-template-columns:1fr;}}'
    + 'body.gsdo-modal-open{overflow:hidden;}'
    + '#gsdo-book-call-btn{position:fixed;right:1.5rem;bottom:1.5rem;left:auto;top:auto;transform:none;z-index:8500;display:inline-flex;align-items:center;gap:0.55rem;background:var(--brand-accent,#cd3e2d);color:#fff;padding:0.8rem 1.15rem;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,0.22);font-family:"Inter",system-ui,sans-serif;font-size:0.875rem;font-weight:600;border:none;cursor:pointer;text-decoration:none;letter-spacing:0.01em;transition:background 0.2s ease,transform 0.2s ease;}'
    + '#gsdo-book-call-btn:hover{background:var(--brand-accent-2,#942d20);transform:translateY(-2px);}'
    + '#gsdo-book-call-btn:focus-visible{outline:3px solid var(--brand-accent,#cd3e2d);outline-offset:3px;}'
    + '#gsdo-book-call-btn svg{width:18px;height:18px;flex-shrink:0;stroke:currentColor;fill:none;}'
    + '#gsdo-book-call-btn .gsdo-btn-label{white-space:nowrap;}'
    + '@media (max-width:640px){#gsdo-book-call-btn{right:1rem;bottom:1rem;padding:0.85rem;border-radius:50%;box-shadow:0 6px 18px rgba(0,0,0,0.28);}#gsdo-book-call-btn:hover{transform:none;}#gsdo-book-call-btn .gsdo-btn-label{display:none;}}';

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

  var BOOK_CALL_HTML = ''
    + '<a id="gsdo-book-call-btn" href="' + BOOK_CALL_URL + '" target="_blank" rel="noopener noreferrer">'
    + CALENDAR_ICON
    + '<span class="gsdo-btn-label">Book a call</span>'
    + '</a>';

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
    var links = document.querySelectorAll('a[href="contact.html"]');
    links.forEach(function (link) {
      if (link.closest('#footer')) return; // keep Contact page reachable via footer link
      if (link.closest('#nav-about-dropdown')) return; // keep Contact page reachable via the About nav dropdown
      link.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(link);
      });
    });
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

      fetch('https://studio.b2botix.ai/api/leads', {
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
        submitBtn.disabled = false;
        submitBtn.textContent = 'Build My Global Sales Pipeline';
      });
    });
  }

  function init() {
    injectStyle();
    injectHtml(MODAL_HTML);
    injectHtml(BOOK_CALL_HTML);
    wireModalChrome();
    wireForm();
    wireOpenTriggers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
