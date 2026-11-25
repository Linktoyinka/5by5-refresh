// 5by5 Live concept forms: accessible client-side validation and a local confirmation.
// Nothing is sent anywhere: there is no action URL and no network request.
(() => {
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // Pre-select from ?service= (links from the service pages).
  const presets = {
    touring: { type: "Tour", services: ["Live audio", "Tour management"] },
    webcasting: { services: ["Webcast or live stream"] },
    installation: { type: "Audio installation", services: ["Audio installation"] },
    production: { services: ["Live audio", "Video production"] },
  };

  document.querySelectorAll("form[data-concept-form]").forEach((form) => {
    const summary = form.querySelector(".error-summary");
    const confirm = document.querySelector(`[data-confirm-for="${form.id}"]`);
    let attempted = false;

    form.querySelectorAll("[data-min-today]").forEach((el) => (el.min = today()));

    const preset = presets[new URLSearchParams(location.search).get("service")];
    if (preset) {
      if (preset.type) {
        const r = form.querySelector(`input[name="event_type"][value="${preset.type}"]`);
        if (r) r.checked = true;
      }
      (preset.services || []).forEach((v) => {
        const c = form.querySelector(`input[name="services"][value="${v}"]`);
        if (c) c.checked = true;
      });
    }

    // Tile state classes (cheaper than :has() and works everywhere).
    const syncTiles = () => form.querySelectorAll(".tile").forEach((t) => t.classList.toggle("is-checked", t.querySelector("input").checked));
    form.addEventListener("change", (e) => e.target.closest(".tile") && syncTiles());
    form.addEventListener("focusin", (e) => { const t = e.target.closest(".tile"); if (t && e.target.matches(":focus-visible")) t.classList.add("is-focus"); });
    form.addEventListener("focusout", (e) => { const t = e.target.closest(".tile"); if (t) t.classList.remove("is-focus"); });
    form.addEventListener("reset", () => setTimeout(syncTiles));
    syncTiles();

    const fields = () => [...form.querySelectorAll("input:not([type=radio]):not([type=checkbox]), select, textarea")];
    const groups = () => [...form.querySelectorAll("fieldset[data-required-group]")];

    // Return an error message or "" for a single control.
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

    const show = (el, msg) => {
      const id = `${el.id}-error`;
      const wrap = el.closest(".field");
      const p = errorEl(wrap, id);
      p.innerHTML = msg ? `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 4.2v4.6M8 10.8v1" stroke="currentColor" stroke-width="1.8"/></svg>${msg}` : "";
      p.hidden = !msg;
      wrap.classList.toggle("has-error", !!msg);
      msg ? el.setAttribute("aria-invalid", "true") : el.removeAttribute("aria-invalid");
      describe(el, id, !!msg);
    };
    const showGroup = (fs, msg) => {
      const id = `${fs.id}-error`;
      const p = errorEl(fs, id);
      p.innerHTML = msg ? `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 4.2v4.6M8 10.8v1" stroke="currentColor" stroke-width="1.8"/></svg>${msg}` : "";
      p.hidden = !msg;
      fs.classList.toggle("has-error", !!msg);
      describe(fs, id, !!msg);
    };

    const validate = () => {
      const errors = [];
      groups().forEach((fs) => {
        const msg = checkGroup(fs);
        showGroup(fs, msg);
        if (msg) errors.push({ target: fs.querySelector("input"), msg });
      });
      fields().forEach((el) => {
        const msg = check(el);
        show(el, msg);
        if (msg) errors.push({ target: el, msg });
      });
      // Keep the summary in document order.
      errors.sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      return errors;
    };

    const renderSummary = (errors) => {
      const ul = summary.querySelector("ul");
      ul.innerHTML = "";
      errors.forEach(({ target, msg }) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#${target.id || target.closest("fieldset").id}`;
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

    // Live re-check once the person has tried to submit.
    form.addEventListener("input", (e) => {
      if (!attempted) return;
      const fs = e.target.closest("fieldset[data-required-group]");
      if (fs) showGroup(fs, checkGroup(fs));
      else if (e.target.matches("input, select, textarea")) show(e.target, check(e.target));
      renderSummary(validate());
    });
    form.addEventListener("focusout", (e) => {
      if (attempted && e.target.matches("input:not([type=radio]):not([type=checkbox]), textarea")) show(e.target, check(e.target));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      attempted = true;
      const errors = validate();
      renderSummary(errors);
      if (errors.length) {
        summary.focus();
        return;
      }
      // Build the confirmation from what was entered.
      const dl = confirm.querySelector(".confirm-summary");
      dl.innerHTML = "";
      const add = (label, value) => {
        if (!value) return;
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        dl.append(dt, dd);
      };
      groups().forEach((fs) => add(fs.dataset.label, [...fs.querySelectorAll("input:checked")].map((i) => i.value).join(", ")));
      fields().forEach((el) => {
        let v = el.value.trim();
        if (el.type === "date" && v) v = new Date(`${v}T12:00:00`).toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
        if (el.tagName === "TEXTAREA" && v.length > 180) v = `${v.slice(0, 180)}…`;
        add(el.dataset.label, v);
      });
      form.hidden = true;
      confirm.hidden = false;
      const h = confirm.querySelector("h2");
      h.focus();
      h.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });

    confirm && confirm.querySelector("[data-reset]").addEventListener("click", () => {
      form.reset();
      attempted = false;
      form.querySelectorAll(".field-error").forEach((p) => (p.hidden = true));
      form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
      form.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
      summary.hidden = true;
      confirm.hidden = true;
      form.hidden = false;
      form.querySelector("input, select, textarea").focus();
    });
  });
})();
