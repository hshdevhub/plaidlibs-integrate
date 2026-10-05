/* =====================================================================
   KymaTrace  —  Reveal. Record. Resolve.
   Floating bug-report widget. Vanilla JS. Single file. Zero dependencies.

   EMBED (one tag, anywhere on any product):
     <script
       src="https://ijosema.kymafoundry.com/ijosema-widget.js"
       data-ijo-product="geofroggy"
       data-ijo-endpoint="https://ijo-worker.<your-subdomain>.workers.dev/report"
       defer></script>

   data-ijo-product   (required)  which product the report came from
   data-ijo-endpoint  (optional)  Worker URL; falls back to DEFAULT_ENDPOINT below
   data-ijo-accent    (optional)  override accent color (default KymaTrace indigo)
   data-ijo-accent2   (optional)  override the secondary color (send button / hover ring)
   data-ijo-label     (optional)  short tag on the launcher (default "Ideas & Bugs"; "" hides it)

   TWO MODES: "Something's off" (bug) and "I have an idea" (suggestion).
   Ideas are sent with kind:"idea" and a "[Suggestion] " message prefix so KORA
   files them as Feature Request. No backend change required.

   MVP captures: product, url, page_title, message, email(optional),
                 user_agent, screen size, client timestamp.
   Phase 2 ready: payload reserves room for screenshot_url (not sent yet).
   ===================================================================== */
(function () {
  "use strict";

  // --- Hard fallback so the widget still works if data-attr is omitted ----
  var DEFAULT_ENDPOINT = "https://ijosema-worker.admin-it-e6e.workers.dev/report";

  // Find our own <script> tag to read config
  var self =
    document.currentScript ||
    (function () {
      var s = document.getElementsByTagName("script");
      return s[s.length - 1];
    })();

  var PRODUCT  = (self && self.getAttribute("data-ijo-product"))  || "unknown";
  var ENDPOINT = (self && self.getAttribute("data-ijo-endpoint")) || DEFAULT_ENDPOINT;
  var UPLOAD   = ENDPOINT.replace(/\/report\/?$/, "/upload");
  var ACCENT   = (self && self.getAttribute("data-ijo-accent"))   || "#4f46e5"; // KymaTrace indigo
  var LABEL    = (self && self.hasAttribute("data-ijo-label")) ? self.getAttribute("data-ijo-label") : "Ideas & Bugs";
  var RUST     = (self && self.getAttribute("data-ijo-accent2"))  || "#0ea5e9"; // KymaTrace signal-cyan (secondary)

  // Detective-bug mascot, cropped + downscaled, base64-inlined (no extra request)
  var ICON_SVG = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.7 4.7a10.3 10.3 0 0 0 0 14.6M19.3 4.7a10.3 10.3 0 0 1 0 14.6"/></svg>';
  var ICON_IMG = "data:image/png;base64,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";

  // Don't double-inject
  if (window.__IJO_LOADED__) return;
  window.__IJO_LOADED__ = true;

  // --------------------------------------------------------------------
  // Styles (scoped under #ijo-root to avoid clobbering the host page)
  // --------------------------------------------------------------------
  var css = `
  #ijo-root, #ijo-root * { box-sizing: border-box; }
  #ijo-root {
    position: fixed; bottom: 26px; right: 22px; z-index: 2147483000;
    font-family: ui-rounded, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
    --ijo-accent: ${ACCENT}; --ijo-rust: ${RUST};
  }
  #ijo-launch {
    width: 60px; height: 60px; border-radius: 50%; border: none; cursor: pointer;
    background: #fff; padding: 0; overflow: hidden;
    box-shadow: 0 6px 20px rgba(0,0,0,.28), 0 0 0 3px var(--ijo-accent);
    transition: transform .18s ease, box-shadow .18s ease;
    display: flex; align-items: center; justify-content: center;
  }
  #ijo-launch-wrap { position: relative; width: 60px; height: 60px; }
  #ijo-tag {
    position: absolute; right: -8px; bottom: -9px;
    background: var(--ijo-accent); color: #fff; white-space: nowrap; pointer-events: none;
    font-size: 9.5px; font-weight: 800; letter-spacing: .6px; text-transform: uppercase; line-height: 1;
    padding: 4px 8px; border-radius: 999px; box-shadow: 0 2px 6px rgba(0,0,0,.25), 0 0 0 2px #fff;
    transition: transform .18s ease;
  }
  #ijo-launch-wrap:hover #ijo-tag { transform: translateY(-2px); }
  .ijo-modes { display:flex; gap:6px; background:#f0f2f5; border-radius:10px; padding:4px; margin-bottom:12px; }
  .ijo-mode {
    flex:1; border:none; background:transparent; border-radius:7px; padding:8px 6px; cursor:pointer;
    font:inherit; font-size:12.5px; font-weight:700; color:#667; transition: background .15s, color .15s;
  }
  .ijo-mode[aria-pressed="true"] { background:#fff; color: var(--ijo-accent); box-shadow: 0 1px 3px rgba(0,0,0,.14); }
  #ijo-launch:hover { transform: translateY(-3px) scale(1.05); box-shadow: 0 10px 26px rgba(0,0,0,.32), 0 0 0 3px var(--ijo-rust); }
  #ijo-launch:active { transform: translateY(-1px) scale(1.02); }
  #ijo-launch img { width: 46px; height: 46px; pointer-events: none; }
  .ijo-head svg { width: 26px; height: 26px; }

  #ijo-panel {
    position: absolute; bottom: 74px; right: 0; width: 340px; max-width: calc(100vw - 32px);
    background: #fff; border-radius: 14px; overflow: hidden;
    max-height: calc(100vh - 118px); max-height: calc(100dvh - 118px); display: flex; flex-direction: column;
    box-shadow: 0 12px 40px rgba(0,0,0,.28);
    transform: translateY(10px) scale(.96); opacity: 0; pointer-events: none;
    transition: transform .2s ease, opacity .2s ease; transform-origin: bottom right;
  }
  #ijo-root.open #ijo-panel { transform: translateY(0) scale(1); opacity: 1; pointer-events: auto; }

  .ijo-head {
    background: var(--ijo-accent); color: #fff; padding: 14px 16px;
    display: flex; align-items: center; gap: 10px;
  }
  .ijo-head img { width: 30px; height: 30px; object-fit: contain; }
  .ijo-head h3 { margin: 0; font-size: 16px; font-weight: 800; letter-spacing: .5px; line-height: 1; }
  .ijo-head p  { margin: 2px 0 0; font-size: 11px; opacity: .9; }
  .ijo-x {
    margin-left: auto; background: rgba(255,255,255,.18); border: none; color: #fff;
    width: 26px; height: 26px; border-radius: 50%; cursor: pointer; font-size: 16px; line-height: 1;
  }
  .ijo-x:hover { background: rgba(255,255,255,.32); }

  .ijo-head { flex: 0 0 auto; }
  .ijo-body { padding: 14px 16px 16px; overflow-y: auto; -webkit-overflow-scrolling: touch; }
  .ijo-ctx {
    font-size: 11px; color: #666; background: #f4f6f8; border-radius: 8px;
    padding: 8px 10px; margin-bottom: 12px; word-break: break-all; line-height: 1.4;
  }
  .ijo-ctx b { color: #333; }
  .ijo-body label { display:block; font-size: 12px; font-weight: 700; color:#333; margin: 0 0 5px; }
  .ijo-body textarea, .ijo-body input[type=email] {
    width: 100%; border: 1.5px solid #d9dde2; border-radius: 9px; padding: 10px 11px;
    font: inherit; font-size: 13px; color:#222; resize: vertical; background:#fff;
  }
  .ijo-body textarea { min-height: 92px; }
  .ijo-body textarea:focus, .ijo-body input[type=email]:focus {
    outline: none; border-color: var(--ijo-accent); box-shadow: 0 0 0 3px rgba(0,127,163,.15);
  }
  .ijo-opt { margin-top: 10px; }
  .ijo-shot { margin-top: 12px; }
  .ijo-shot-btns { display:flex; gap:8px; }
  .ijo-shot-btn {
    flex:1; border:1.5px dashed #c7cdd3; background:#f8fafb; color:#445; border-radius:9px;
    padding:9px; font:inherit; font-size:12.5px; font-weight:700; cursor:pointer; transition:border-color .15s, color .15s;
  }
  .ijo-shot-btn:hover { border-color: var(--ijo-accent); color: var(--ijo-accent); }
  .ijo-shot-hint { font-size:11px; color:#8a929a; margin-top:6px; text-align:center; }
  .ijo-thumb { position:relative; margin-top:10px; display:none; }
  .ijo-thumb img { width:100%; border-radius:9px; border:1px solid #e0e4e8; display:block; max-height:170px; object-fit:cover; }
  .ijo-thumb-x {
    position:absolute; top:6px; right:6px; width:24px; height:24px; border-radius:50%;
    background:rgba(0,0,0,.6); color:#fff; border:none; cursor:pointer; font-size:14px; line-height:1;
  }
  .ijo-thumb-x:hover { background:rgba(0,0,0,.8); }
  .ijo-submit {
    margin-top: 14px; width: 100%; border: none; border-radius: 10px; cursor: pointer;
    background: var(--ijo-rust); color:#fff; font-weight: 800; font-size: 14px; letter-spacing:.3px;
    padding: 12px; transition: filter .15s ease, transform .1s ease;
  }
  .ijo-submit:hover { filter: brightness(1.07); }
  .ijo-submit:active { transform: scale(.99); }
  .ijo-submit:disabled { opacity: .6; cursor: default; }

  /* honeypot — hidden from humans, catches bots */
  .ijo-hp { position:absolute !important; left:-9999px !important; width:1px; height:1px; overflow:hidden; }

  .ijo-done { text-align: center; padding: 26px 18px; }
  .ijo-done .tick { font-size: 38px; line-height: 1; }
  .ijo-done h4 { margin: 10px 0 4px; font-size: 16px; color:#222; }
  .ijo-done p  { margin: 0; font-size: 13px; color:#666; }
  .ijo-err { color: var(--ijo-rust); font-size: 12px; margin-top: 8px; min-height: 14px; }
  .ijo-foot { text-align:center; font-size:10px; color:#aab; margin-top:12px; letter-spacing:.4px; }
  `;

  function injectCss() {
    var s = document.createElement("style");
    s.id = "ijo-style";
    s.textContent = css;
    document.head.appendChild(s);
  }

  // --------------------------------------------------------------------
  // DOM
  // --------------------------------------------------------------------
  var root, panel, errEl, sendBtn, msgEl, emailEl, hpEl, bodyEl;
  var shotData = null;   // downscaled JPEG dataURL of the attached screenshot, or null
  var fileEl, thumbEl, thumbImg;
  var mode = "bug";        // "bug" | "idea"
  var headH, headP;
  var COPY = {
    bug:  { head: "SOMETHING FEEL OFF?", sub: "Reveal. Record. Resolve.", label: "What feels off?",
            ph: "An error, a confusing step, clunky wording, something broken or just off...",
            send: "Send Signal", short: "Tell us a little about what you noticed.",
            done: "Signal received \u2014 thank you!", doneP: "Thanks \u2014 your signal is logged with full page context." },
    idea: { head: "GOT AN IDEA?", sub: "Tell us what to add.", label: "What should we add?",
            ph: "A feature, a question you'd love to see asked, anything that would make this better...",
            send: "Send Idea", short: "Tell us a little about your idea.",
            done: "Idea received \u2014 thank you!", doneP: "Thanks \u2014 your idea is on the list." }
  };
  var formTemplate = "";   // pristine form markup, used by "Send another"

  function build() {
    root = document.createElement("div");
    root.id = "ijo-root";

    var pageTitle = (document.title || "").slice(0, 200);
    var pageUrl = location.href;

    root.innerHTML = `
      <div id="ijo-launch-wrap">
        <button id="ijo-launch" aria-label="Report a bug or suggest an idea" title="Spot a bug? Got an idea? Tell us!">
          <img src="${ICON_IMG}" alt="" style="width:46px;height:46px;object-fit:contain;pointer-events:none;">
        </button>
        ${LABEL ? '<span id="ijo-tag" aria-hidden="true">' + escapeHtml(LABEL) + '</span>' : ''}
      </div>
      <div id="ijo-panel" role="dialog" aria-label="Send a signal">
        <div class="ijo-head">
          <span style="display:flex;align-items:center;justify-content:center;color:#fff;">${ICON_SVG}</span>
          <div>
            <h3>SOMETHING FEEL OFF?</h3>
            <p>Reveal. Record. Resolve.</p>
          </div>
          <button class="ijo-x" aria-label="Close">&times;</button>
        </div>
        <div class="ijo-body" id="ijo-form">
          <div class="ijo-ctx"><b>Page:</b> ${escapeHtml(pageTitle || "(untitled)")}<br><b>URL:</b> ${escapeHtml(pageUrl)}</div>
          <div class="ijo-modes" role="group" aria-label="What kind of signal?">
            <button type="button" class="ijo-mode" data-mode="bug" aria-pressed="true">\ud83d\udc1e Something's off</button>
            <button type="button" class="ijo-mode" data-mode="idea" aria-pressed="false">\ud83d\udca1 I have an idea</button>
          </div>
          <label for="ijo-msg" id="ijo-msg-label">What feels off?</label>
          <textarea id="ijo-msg" placeholder="An error, a confusing step, clunky wording, something broken or just off..."></textarea>
          <div class="ijo-opt">
            <label for="ijo-email">Email (optional — if you'd like a reply)</label>
            <input id="ijo-email" type="email" placeholder="you@example.com" autocomplete="email">
          </div>
          <div class="ijo-shot">
            <div class="ijo-shot-btns">
              <button type="button" class="ijo-shot-btn" id="ijo-shot-upload">📎 Attach screenshot</button>
              <button type="button" class="ijo-shot-btn" id="ijo-shot-paste">📋 Paste image</button>
            </div>
            <div class="ijo-shot-hint">or just press Ctrl/Cmd+V anywhere in this box</div>
            <input type="file" id="ijo-file" accept="image/*" style="display:none;">
            <div class="ijo-thumb" id="ijo-thumb">
              <img id="ijo-thumb-img" alt="screenshot preview">
              <button type="button" class="ijo-thumb-x" id="ijo-thumb-x" aria-label="Remove">&times;</button>
            </div>
          </div>
          <input class="ijo-hp" type="text" id="ijo-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="ijo-submit" id="ijo-send">Send Signal</button>
          <div class="ijo-err" id="ijo-err"></div>
          <div class="ijo-foot">POWERED BY IJOSEMA</div>
        </div>
      </div>`;

    document.body.appendChild(root);

    panel  = root.querySelector("#ijo-panel");
    headH  = root.querySelector(".ijo-head h3");
    headP  = root.querySelector(".ijo-head p");
    bodyEl = root.querySelector("#ijo-form");
    formTemplate = bodyEl.innerHTML;   // pristine form, for "Send another"

    // outside-the-form wiring (survives form re-renders)
    root.querySelector("#ijo-launch").addEventListener("click", toggle);
    root.querySelector(".ijo-x").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    panel.addEventListener("paste", function (e) {
      var items = (e.clipboardData || {}).items || [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.indexOf("image") === 0) {
          var f = items[i].getAsFile();
          if (f) { handleImageFile(f); e.preventDefault(); break; }
        }
      }
    });

    wireForm();
  }

  // (re)wire the form fields — runs on build and after "Send another"
  function wireForm() {
    errEl    = bodyEl.querySelector("#ijo-err");
    sendBtn  = bodyEl.querySelector("#ijo-send");
    msgEl    = bodyEl.querySelector("#ijo-msg");
    emailEl  = bodyEl.querySelector("#ijo-email");
    hpEl     = bodyEl.querySelector("#ijo-hp");
    fileEl   = bodyEl.querySelector("#ijo-file");
    thumbEl  = bodyEl.querySelector("#ijo-thumb");
    thumbImg = bodyEl.querySelector("#ijo-thumb-img");

    var modeBtns = bodyEl.querySelectorAll(".ijo-mode");
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener("click", function () { setMode(this.getAttribute("data-mode")); msgEl.focus(); });
    }
    setMode(mode);

    sendBtn.addEventListener("click", submit);
    bodyEl.querySelector("#ijo-shot-upload").addEventListener("click", function () { fileEl.click(); });
    fileEl.addEventListener("change", function () { if (fileEl.files && fileEl.files[0]) handleImageFile(fileEl.files[0]); });
    bodyEl.querySelector("#ijo-shot-paste").addEventListener("click", pasteFromClipboard);
    bodyEl.querySelector("#ijo-thumb-x").addEventListener("click", clearShot);
  }

  function setMode(m) {
    mode = (m === "idea") ? "idea" : "bug";
    var c = COPY[mode];
    headH.textContent = c.head;
    headP.textContent = c.sub;
    var lab = bodyEl.querySelector("#ijo-msg-label");
    if (lab) lab.textContent = c.label;
    if (msgEl) msgEl.placeholder = c.ph;
    if (sendBtn && !sendBtn.disabled) sendBtn.textContent = c.send;
    if (errEl) errEl.textContent = "";
    var btns = bodyEl.querySelectorAll(".ijo-mode");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-mode") === mode ? "true" : "false");
    }
  }

  function resetForm() {
    shotData = null;
    bodyEl.innerHTML = formTemplate;
    wireForm();
  }

  // ---- screenshot helpers ----
  function clearShot() { shotData = null; thumbImg.src = ""; thumbEl.style.display = "none"; if (fileEl) fileEl.value = ""; }

  function handleImageFile(file) {
    if (!file || file.type.indexOf("image") !== 0) { errEl.textContent = "That doesn't look like an image."; return; }
    var reader = new FileReader();
    reader.onload = function () { downscale(reader.result); };
    reader.readAsDataURL(file);
  }

  function pasteFromClipboard() {
    if (navigator.clipboard && navigator.clipboard.read) {
      navigator.clipboard.read().then(function (items) {
        for (var i = 0; i < items.length; i++) {
          var t = items[i].types.find(function (x) { return x.indexOf("image") === 0; });
          if (t) { items[i].getType(t).then(function (blob) { handleImageFile(blob); }); return; }
        }
        errEl.textContent = "No image found on the clipboard. Copy one first, or use Attach.";
      }).catch(function () { errEl.textContent = "Couldn't read the clipboard — try Ctrl/Cmd+V instead."; });
    } else {
      errEl.textContent = "Press Ctrl/Cmd+V to paste, or use Attach.";
    }
  }

  // shrink to max 1500px on the long edge, export JPEG to keep uploads small
  function downscale(dataUrl) {
    var img = new Image();
    img.onload = function () {
      var max = 1500, w = img.width, h = img.height;
      if (w > max || h > max) { var s = max / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); }
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      try { shotData = c.toDataURL("image/jpeg", 0.82); }
      catch (e) { shotData = dataUrl; }
      thumbImg.src = shotData; thumbEl.style.display = "block"; errEl.textContent = "";
    };
    img.onerror = function () { errEl.textContent = "Couldn't read that image."; };
    img.src = dataUrl;
  }

  function toggle() {
    var opening = !root.classList.contains("open");
    root.classList.toggle("open");
    if (opening) {
      if (!bodyEl.querySelector("#ijo-msg")) resetForm();
      refreshCtx();   // single-page apps: the route may have changed since the widget was built
      msgEl.focus();
    }
  }
  function refreshCtx() {
    var ctx = bodyEl.querySelector(".ijo-ctx");
    if (ctx) ctx.innerHTML = "<b>Page:</b> " + escapeHtml((document.title || "(untitled)").slice(0, 200)) +
                             "<br><b>URL:</b> " + escapeHtml(location.href);
  }
  function close()  { root.classList.remove("open"); }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // --------------------------------------------------------------------
  // Submit  (capture wins: keep the user's text on failure, let them retry)
  // --------------------------------------------------------------------
  function submit() {
    var message = (msgEl.value || "").trim();
    errEl.textContent = "";

    if (hpEl.value) { close(); return; }            // bot tripped the honeypot
    if (message.length < 3) { errEl.textContent = COPY[mode].short; msgEl.focus(); return; }

    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    // If a screenshot is attached, upload it first; otherwise go straight to the report.
    if (shotData) {
      var comma = shotData.indexOf(",");
      var b64 = comma >= 0 ? shotData.slice(comma + 1) : shotData;
      fetch(UPLOAD, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: b64, type: "image/jpeg", product: PRODUCT })
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { sendReport(message, j && j.url ? j.url : null); })
        .catch(function () { sendReport(message, null); });   // capture wins: send report even if image upload fails
    } else {
      sendReport(message, null);
    }
  }

  function sendReport(message, screenshotUrl) {
    var payload = {
      product:    PRODUCT,
      url:        location.href,
      page_title: (document.title || "").slice(0, 200),
      kind:       mode,
      message:    ((mode === "idea" ? "[Suggestion] " : "") + message).slice(0, 4000),
      email:      (emailEl.value || "").trim().slice(0, 200),
      user_agent: navigator.userAgent,
      screen:     window.innerWidth + "x" + window.innerHeight,
      screenshot_url: screenshotUrl || null,
      created_at: new Date().toISOString()
    };

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json().catch(function(){return {};}); })
      .then(function () { showDone(); })
      .catch(function () {
        // Do not lose their words. Re-enable and let them retry.
        sendBtn.disabled = false;
        sendBtn.textContent = COPY[mode].send;
        errEl.textContent = "Couldn't send just now — your message is still here. Try again?";
      });
  }

  function showDone() {
    shotData = null;
    bodyEl.innerHTML =
      '<div class="ijo-done">' +
        '<div class="tick">✅</div>' +
        "<h4>" + COPY[mode].done + "</h4>" +
        "<p>" + COPY[mode].doneP + "</p>" +
        '<button class="ijo-submit" id="ijo-another" style="margin-top:16px;">Send another</button>' +
      "</div>";
    bodyEl.querySelector("#ijo-another").addEventListener("click", resetForm);
  }

  // --------------------------------------------------------------------
  // Boot
  // --------------------------------------------------------------------
  function init() { injectCss(); build(); }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
