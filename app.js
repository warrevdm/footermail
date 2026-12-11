(() => {
  "use strict";

  const signature = window.AertsSignature;
  const byId = id => document.getElementById(id);
  const form = byId("employee-form");
  const inputs = {
    name: byId("full-name"), role: byId("job-title"),
    email: byId("work-email"), phone: byId("work-phone")
  };
  const initial = { name:"", role:"", email:signature.shop.email, phone:signature.shop.phone };
  const prefix = "aerts.footermail.v1.profile.";
  const recent = "aerts.footermail.v1.current";
  const season = byId("season");
  const profilesDialog = byId("profiles-dialog");
  const manualDialog = byId("manual-dialog");
  let active = null;
  let baseline = { ...initial };
  let activeDate = "";

  function values() {
    return Object.fromEntries(Object.entries(inputs).map(([key, field]) => [key, field.value.trim()]));
  }

  function message(id, value, error = false) {
    const node = byId(id);
    node.textContent = value;
    node.classList.toggle("error", error);
  }

  function draw() {
    byId("preview").innerHTML = signature.render(values(), season.checked, "./assets/");
  }

  function valid() {
    const data = values();
    inputs.name.setCustomValidity(data.name ? "" : "Vul je volledige naam in.");
    inputs.email.setCustomValidity(inputs.email.validity.typeMismatch || !data.email ? "Vul een geldig e-mailadres in." : "");
    inputs.phone.setCustomValidity(data.phone && !signature.telephone(data.phone) ? "Vul een geldig telefoonnummer in of laat dit veld leeg." : "");
    return form.reportValidity();
  }

  function loadRecord(key) {
    const raw = localStorage.getItem(prefix + key);
    if (!raw) return null;
    try {
      const item = JSON.parse(raw);
      if (!item || item.id !== key || typeof item.changed !== "string"
          || !Object.keys(inputs).every(k => typeof item[k] === "string")) return null;
      return item;
    } catch { return null; }
  }

  function allProfiles() {
    const list = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const item = loadRecord(key.slice(prefix.length));
      if (item) list.push(item);
    }
    return list.sort((a,b) => a.name.localeCompare(b.name, "nl-BE"));
  }

  function remember(id) {
    try {
      if (id) sessionStorage.setItem(recent, id);
      else sessionStorage.removeItem(recent);
    } catch { /* The form also works without session storage. */ }
  }

  function fill(record) {
    active = record?.id || null;
    activeDate = record?.changed || "";
    for (const [k, field] of Object.entries(inputs)) {
      field.value = record ? record[k] : initial[k];
      field.setCustomValidity("");
    }
    baseline = values();
    remember(active);
    draw();
    message("save-status", active ? "Op dit toestel bewaard." : "Bewaar je profiel op dit toestel.");
    message("action-status", "Plak de gekopieerde handtekening in je mailprogramma.");
  }

  function changedForm() {
    const now = values();
    return Object.keys(inputs).some(k => baseline[k] !== now[k]);
  }

  function switchProfile(record) {
    if (changedForm() && !window.confirm("Je hebt onbewaarde wijzigingen. Doorgaan met een ander profiel?")) return;
    fill(record);
    profilesDialog.close();
    inputs.name.focus();
  }

  function icon(id) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#" + id);
    svg.append(use);
    return svg;
  }

  function renderProfiles() {
    const list = byId("profile-list");
    list.replaceChildren();
    let records;
    try { records = allProfiles(); }
    catch {
      byId("profile-count").textContent = "0";
      byId("empty-profiles").hidden = true;
      message("profile-status", "De browser laat lokaal bewaren niet toe. Kopiëren en downloaden blijven beschikbaar.", true);
      return;
    }
    message("profile-status", "");
    byId("empty-profiles").hidden = records.length > 0;
    byId("profile-count").textContent = records.length;
    for (const record of records) {
      const row = document.createElement("li");
      const pick = document.createElement("button");
      pick.type = "button";
      pick.className = "profile-choice";
      const name = document.createElement("strong");
      name.textContent = record.name;
      const details = document.createElement("small");
      details.textContent = [record.role,record.email].filter(Boolean).join(" · ");
      pick.append(name,details);
      pick.addEventListener("click", () => {
        try {
          const current = loadRecord(record.id);
          if (current) switchProfile(current);
          else renderProfiles();
        } catch { message("profile-status", "Dit profiel kon niet worden geopend.", true); }
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "icon-button";
      remove.setAttribute("aria-label", "Verwijder profiel van " + record.name);
      remove.append(icon("i-trash"));
      remove.addEventListener("click", () => {
        if (!window.confirm("Het bewaarde profiel van " + record.name + " van dit toestel verwijderen?")) return;
        try { localStorage.removeItem(prefix + record.id); }
        catch { message("profile-status", "Verwijderen is niet gelukt in deze browser.", true); return; }
        if (active === record.id) { fill(null); }
        renderProfiles();
        message("profile-status", "Profiel verwijderd.");
      });
      row.append(pick, remove);
      list.append(row);
    }
  }

  function save() {
    if (!valid()) return;
    const profile = values();
    try {
      if (active) {
        const latest = loadRecord(active);
        if (!latest || latest.changed !== activeDate) {
          message("save-status","Dit profiel is in een ander venster gewijzigd of verwijderd. Open het opnieuw via Profielen.",true);
          return;
        }
      }
      const id = active || (window.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
      const changed = new Date().toISOString();
      localStorage.setItem(prefix + id, JSON.stringify({ ...profile, id, changed }));
      active = id;
      activeDate = changed;
      baseline = profile;
      remember(id);
      renderProfiles();
      message("save-status", "Profiel van " + profile.name + " bewaard op dit toestel.");
    } catch {
      message("save-status", "De browser kon het profiel niet bewaren. Je kunt je handtekening wel kopiëren of downloaden.", true);
    }
  }

  function selectSignature() {
    const container = byId("manual-preview");
    container.focus();
    const range = document.createRange();
    range.selectNodeContents(container);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function copyWithEvent(html, plain) {
    let written = false;
    function onCopy(event) {
      if (!event.clipboardData) return;
      event.clipboardData.setData("text/html", html);
      event.clipboardData.setData("text/plain", plain);
      event.preventDefault();
      written = true;
    }
    document.addEventListener("copy", onCopy, { once:true });
    try { return Boolean(document.execCommand("copy") && written); }
    catch { return false; }
    finally { document.removeEventListener("copy",onCopy); }
  }

  async function copySignature() {
    if (!valid()) return;
    const profile = values();
    const html = signature.render(profile, season.checked);
    const plain = signature.plain(profile, season.checked);
    let ok = false;
    if (window.isSecureContext && navigator.clipboard?.write && window.ClipboardItem) {
      try {
        const item = new ClipboardItem({
          "text/html":new Blob([html], {type:"text/html"}),
          "text/plain":new Blob([plain], {type:"text/plain"})
        });
        await navigator.clipboard.write([item]);
        ok = true;
      } catch { /* Older clients may still support the native copy event. */ }
    }
    if (ok || copyWithEvent(html, plain)) {
      message("action-status", "Gekopieerd. Plak je handtekening met opmaak in je mailprogramma.");
      return;
    }
    byId("manual-preview").innerHTML = html;
    manualDialog.showModal();
    selectSignature();
    message("action-status", "Selecteer en kopieer je handtekening in het geopende venster.");
  }

  function download() {
    if (!valid()) return;
    const profile = values();
    const slug = profile.name.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"") || "medewerker";
    const url = URL.createObjectURL(new Blob([signature.documentFor(profile,season.checked)], { type:"text/html;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Aerts-handtekening-" + slug + ".html";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    message("action-status","HTML-bestand aangemaakt. Open het in je browser om de handtekening te kopiëren.");
  }

  function showWidth(narrow) {
    byId("paper").classList.toggle("narrow",narrow);
    byId("desktop-view").setAttribute("aria-pressed",String(!narrow));
    byId("mobile-view").setAttribute("aria-pressed",String(narrow));
  }

  form.addEventListener("submit",event => { event.preventDefault(); save(); });
  form.addEventListener("input",event => {
    if (event.target !== season) {
      event.target.setCustomValidity("");
      message("save-status",changedForm() ? "Wijzigingen nog niet bewaard." : "Bewaar je profiel op dit toestel.");
    }
    message("action-status","Plak de gekopieerde handtekening in je mailprogramma.");
    draw();
  });
  byId("profiles-button").addEventListener("click", () => { renderProfiles(); profilesDialog.showModal(); });
  byId("new-profile").addEventListener("click", () => switchProfile(null));
  byId("help-button").addEventListener("click", () => byId("help-dialog").showModal());
  byId("copy-button").addEventListener("click",copySignature);
  byId("download-button").addEventListener("click",download);
  byId("select-manual").addEventListener("click",selectSignature);
  byId("desktop-view").addEventListener("click", () => showWidth(false));
  byId("mobile-view").addEventListener("click", () => showWidth(true));
  document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
  window.addEventListener("storage", event => {
    if (event.key === null || event.key.startsWith(prefix)) {
      renderProfiles();
      if (!changedForm() && active) {
        try { fill(loadRecord(active)); } catch { /* Keep editable values in the form. */ }
      }
    }
  });
  season.checked = signature.localDay() < "2027-01-05";
  let last = null;
  try { const id = sessionStorage.getItem(recent); if (id) last = loadRecord(id); } catch { /* Optional local profile. */ }
  fill(last);
  renderProfiles();
})();
