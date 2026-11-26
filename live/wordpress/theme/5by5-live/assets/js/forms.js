// 5by5 Live forms (WordPress): accessible client-side validation before the form
// posts to its own page, where inc/forms.php validates again and emails the admin address.
(() => {
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // After a successful submission the page shows a confirmation: move focus to it.
  const result = document.getElementById("form-result");
  if (result) {
    const h = result.querySelector("h2");
    // Wait for load: the browser's own #form-result fragment scroll runs before it.
    const focusResult = () => h && h.focus();
    if (document.readyState === "complete") focusResult();
    else window.addEventListener("load", focusResult, { once: true });
  }

  // Pre-select from ?service= (links from the service pages).
  const presets = {
    touring: { type: "Tour", services: ["Live audio", "Tour management"] },
    webcasting: { services: ["Webcast or live stream"] },
    installation: { type: "Audio installation", services: ["Audio installation"] },
    production: { services: ["Live audio", "Video production"] },
  };

  const alertIcon = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 4.2v4.6M8 10.8v1" stroke="currentColor" stroke-width="1.8"/></svg>';

  document.querySelectorAll("form[data-concept-form]").forEach((form) => {
    const summary = form.querySelector(".error-summary");
    let attempted = false;

    form.querySelectorAll("[data-min-today]").forEach((el) => (el.min = today()));

    const preset = presets[new URLSearchParams(location.search).get("service")];
    if (preset && !form.querySelector("input:checked")) {
      if (preset.type) {
        const r = form.querySelector(`input[name="fbl[event_type]"][value="${preset.type}"]`);
        if (r) r.checked = true;
      }
      (preset.services || []).forEach((v) => {
        const c = form.querySelector(`input[name="fbl[services][]"][value="${v}"]`);
        if (c) c.checked = true;
      });
    }

    // Tile state classes (cheaper than :has()).
    const syncTiles = () => form.querySelectorAll(".tile").forEach((t) => t.classList.toggle("is-checked", t.querySelector("input").checked));
    form.addEventListener("change", (e) => e.target.closest(".tile") && syncTiles());
    form.addEventListener("focusin", (e) => { const t = e.target.closest(".tile"); if (t && e.target.matches(":focus-visible")) t.classList.add("is-focus"); });
    form.addEventListener("focusout", (e) => { const t = e.target.closest(".tile"); if (t) t.classList.remove("is-focus"); });
    syncTiles();

    const fields = () => [...form.querySelectorAll(".field input:not([type=radio]):not([type=checkbox]), .field select, .field textarea")];
    const groups = () => [...form.querySelectorAll("fieldset[data-required-group]")];

    const check = (el) => {
      const v = el.value.trim();
      if (el.required && !v) return el.dataset.error;
      if (!v) return "";
      if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return el.dataset.error;
      if (el.validity && el.validity.patternMismatch) return el.dataset.error;
      if (el.min && el.type === "date" && v < el.min) return el.dataset.error;
      return "";
    };
    const checkGroup = (fs) => (fs.querySelector("input:checked") ? "" : fs.dataset.error);

    const errorEl = (host, id) => {
      let p = document.getElementById(id);
      if (!p) {
        p = document.createElement("p");
        p.className = "field-error";
        p.id = id;
        host.append(p);
      }
      return p;
    };
    const describe = (el, id, on) => {
      const ids = new Set((el.getAttribute("aria-describedby") || "").split(" ").filter(Boolean));
      on ? ids.add(id) : ids.delete(id);
      ids.size ? el.setAttribute("aria-describedby", [...ids].join(" ")) : el.removeAttribute("aria-describedby");
    };
    const paint = (host, el, id, msg) => {
      const p = errorEl(host, id);
      p.innerHTML = msg ? alertIcon : "";
      if (msg) p.append(msg);
      p.hidden = !msg;
      host.classList.toggle("has-error", !!msg);
      describe(el, id, !!msg);
    };
    const show = (el, msg) => {
      paint(el.closest(".field"), el, `${el.id}-error`, msg);
      msg ? el.setAttribute("aria-invalid", "true") : el.removeAttribute("aria-invalid");
    };
    const showGroup = (fs, msg) => paint(fs, fs, `${fs.id}-error`, msg);

    const validate = () => {
      const errors = [];
      groups().forEach((fs) => {
        const msg = checkGroup(fs);
        showGroup(fs, msg);
        if (msg) errors.push({ target: fs.querySelector("input"), anchor: fs.id, msg });
      });
      fields().forEach((el) => {
        const msg = check(el);
        show(el, msg);
        if (msg) errors.push({ target: el, anchor: el.id, msg });
      });
      errors.sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      return errors;
    };

    const renderSummary = (errors) => {
      const ul = summary.querySelector("ul");
      ul.innerHTML = "";
      errors.forEach(({ target, anchor, msg }) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#${anchor}`;
        a.textContent = msg;
        a.addEventListener("click", (e) => {
          e.preventDefault();
          target.focus();
        });
        li.append(a);
        ul.append(li);
      });
      summary.hidden = !errors.length;
    };

    // The server found problems (no-JS path, or a check only it can do): focus the summary.
    if (summary && !summary.hidden) {
      attempted = true;
      summary.focus();
    }

    form.addEventListener("input", (e) => {
      if (!attempted) return;
      const fs = e.target.closest("fieldset[data-required-group]");
      if (fs) showGroup(fs, checkGroup(fs));
      else if (e.target.closest(".field")) show(e.target, check(e.target));
    });
    form.addEventListener("focusout", (e) => {
      if (attempted && e.target.closest(".field") && e.target.matches("input, textarea")) show(e.target, check(e.target));
    });

    form.addEventListener("submit", (e) => {
      attempted = true;
      const errors = validate();
      if (errors.length) {
        e.preventDefault();
        renderSummary(errors);
        summary.focus();
        return;
      }
      // Valid: let the browser post the form. Prevent double submits.
      const btn = form.querySelector("button[type=submit]");
      if (btn) {
        if (btn.dataset.busy) { e.preventDefault(); return; }
        btn.dataset.busy = "1";
        btn.setAttribute("aria-disabled", "true");
      }
    });
  });
})();
