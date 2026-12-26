import { KEY, FIELDS, MAXFILE, MAXPAST, blank, empty, load, merge, progress, hints, card, CHALLENGES, weekIndex } from "./learn-core.js";

const $ = (s) => document.querySelector(s);
let state = load(null);
let canSave = true;
let unreadable = null;
let notice = "";
try {
  const raw = localStorage.getItem(KEY);
  const got = load(raw);
  state = { current: got.current, past: got.past };
  if (!got.ok) {
    unreadable = raw;
    try { localStorage.setItem(KEY + "-damaged", raw); } catch { canSave = false; }
  }
} catch { canSave = false; }

const UNSAVED = "This browser isn't saving. Download a backup before you close the page. ";
const say = (t) => { $("#status").textContent = (canSave ? "" : UNSAVED) + t; };
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); canSave = true; }
  catch { canSave = false; }
  return canSave;
}
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const title = (p) => (p.notice.trim() || "Unnamed problem").slice(0, 90);
function button(text, label, fn) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = text; b.setAttribute("aria-label", label);
  b.addEventListener("click", fn);
  return b;
}

function paint() {
  const list = $("#progress");
  list.textContent = "";
  for (const s of progress(state.current)) {
    const li = document.createElement("li");
    li.textContent = s.name + (s.done ? ": done" : s.some ? ": started" : "");
    if (s.done) li.className = "done";
    list.append(li);
  }
  const h = hints(state.current);
  for (const el of document.querySelectorAll("[data-hint]")) { const t = h[el.dataset.hint] || ""; if (el.textContent !== t) el.textContent = t; }
  $("#card").textContent = card(state.current, today());
  const past = $("#past");
  past.textContent = "";
  state.past.forEach((p, i) => {
    const li = document.createElement("li");
    const name = title(p);
    li.append(name + (p.decision ? " (" + p.decision + ")" : "") + " ");
    li.append(button("Open", "Open: " + name, () => {
      const chosen = state.past.splice(i, 1)[0];
      if (!empty(state.current)) state.past.unshift(state.current);
      state.current = chosen; persist(); fill(); say("Opened. What you had is in the earlier list."); $("#f-notice").focus();
    }), " ");
    const del = button("Delete", "Delete: " + name, () => {});
    twice(del, () => { state.past.splice(i, 1); persist(); paint(); say("Deleted."); (document.querySelectorAll("#past button")[Math.min(i, state.past.length - 1) * 2] || $("#next")).focus(); });
    li.append(del);
    past.append(li);
  });
  $("#pastBox").hidden = !state.past.length;
}
function fill() { for (const f of FIELDS) { const el = $("#f-" + f); el.value = state.current[f]; } paint(); }

for (const f of FIELDS) $("#f-" + f).addEventListener("input", (e) => { state.current[f] = e.target.value; persist(); paint(); });

function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.hidden = true;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("#copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(card(state.current, today())); say("Card copied."); }
  catch { say("Copying is blocked here. Select the card text by hand."); }
});
$("#save").addEventListener("click", () => download("problem-card-" + today() + ".txt", card(state.current, today())));
$("#backup").addEventListener("click", () => download("learn-backup-" + today() + ".json", JSON.stringify(state)));
$("#restore").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (file.size > MAXFILE) return say("That file is too big to be a backup from this page.");
  let got;
  try { got = load(await file.text()); } catch { got = { ok: false }; }
  if (!got.ok) return say("That file isn't a backup from this page.");
  const next = merge(state, got);
  if (!next) return say("Loading that would go over " + MAXPAST + " earlier problems, so nothing changed. Delete some first.");
  state = next; persist(); fill(); say("Backup loaded. Nothing was replaced; other cards are in the earlier list.");
});

// A second tap confirms. A double click or a held key does not.
function twice(btn, fn) {
  const label = btn.textContent;
  let armed = 0, timer = 0;
  btn.addEventListener("keydown", (e) => { if (e.repeat) e.preventDefault(); });
  btn.addEventListener("click", (e) => {
    if (armed) {
      if (e.detail > 1 || Date.now() - armed < 600) return;
      clearTimeout(timer); armed = 0; btn.textContent = label; return fn();
    }
    armed = Date.now();
    btn.textContent = "Press again to confirm";
    say("Press " + label.toLowerCase() + " again to confirm.");
    timer = setTimeout(() => { armed = 0; btn.textContent = label; }, 6000);
  });
}
$("#next").addEventListener("click", () => {
  if (!Object.values(state.current).some((v) => v.trim())) return say("Nothing to put away yet.");
  if (state.past.length >= MAXPAST) return say("The earlier list is full. Delete one first.");
  state.past.unshift(state.current); state.current = blank(); persist(); fill(); say("Put away. You can open it again from the earlier list."); $("#f-notice").focus();
});
twice($("#clear"), () => {
  state = { current: blank(), past: [] };
  try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + "-damaged"); } catch { /* nothing stored */ }
  fill(); say("Everything from this page is cleared from this browser.");
});
$("#old").addEventListener("click", () => download("learn-old-notes.txt", unreadable ?? localStorage.getItem(KEY + "-damaged") ?? ""));
// Another tab changed the notes: show those, so this tab can't write old text back.
window.addEventListener("storage", (e) => {
  if (e.key !== KEY && e.key !== null) return;
  const got = load(e.newValue === undefined ? null : e.newValue);
  if (!got.ok) return;
  state = { current: got.current, past: got.past }; fill(); say("Updated from another tab.");
});
$("#challenge").textContent = CHALLENGES[weekIndex(new Date())];
$("#work").hidden = false;
$("#noscript").hidden = true;
for (const f of document.querySelectorAll("fieldset[disabled]")) f.disabled = false;
fill();
try { if (unreadable === null && localStorage.getItem(KEY + "-damaged") !== null) { $("#old").hidden = false; } } catch { /* storage blocked */ }
if (unreadable !== null) { $("#old").hidden = false; say("Your saved notes couldn't be read, so this page started fresh. You can download the old text."); }
else if (!canSave) say("");
