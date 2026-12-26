// Pure rules for the Learn tab. No page access, so they can be tested.
export const KEY = "begr8-learn-v1";
export const MAXLEN = 600;
export const FIELDS = [
  "notice", "who", "when", "today", "cost",
  "frame2", "frame3",
  "asked1", "asked2", "asked3",
  "others", "join",
  "belief", "test", "pass", "stop", "bydate", "ifthen",
  "happened", "decision", "learned",
];
export const DECISIONS = ["", "Keep going", "Change it", "Drop it"];

export const blank = () => Object.fromEntries(FIELDS.map((f) => [f, ""]));

export function clean(o) {
  const out = blank();
  if (!o || typeof o !== "object") return out;
  for (const f of FIELDS) if (typeof o[f] === "string") out[f] = o[f].slice(0, MAXLEN);
  if (!DECISIONS.includes(out.decision)) out.decision = "";
  if (out.bydate && !realDate(out.bydate)) out.bydate = "";
  return out;
}

export function realDate(s) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || "");
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.toISOString().slice(0, 10) === s;
}

export const MAXPAST = 50;
export const MAXFILE = 5000000;
const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
export const empty = (p) => FIELDS.every((f) => !p[f].trim());
// ok is false when the text was not something this page saved.
export function load(text) {
  if (text === null || text === undefined) return { current: blank(), past: [], ok: true };
  try {
    const j = JSON.parse(text);
    if (!isObj(j) || !isObj(j.current) || (j.past !== undefined && !Array.isArray(j.past))) throw new Error("shape");
    return { current: clean(j.current), past: (j.past || []).filter(isObj).slice(0, MAXPAST).map(clean), ok: true };
  } catch {
    return { current: blank(), past: [], ok: false };
  }
}
// Adds a backup to what is open. Identical cards are kept once. Returns null if it would not fit.
export function merge(state, backup) {
  const seen = new Set();
  const all = [state.current, backup.current, ...backup.past, ...state.past].filter((p) => {
    const k = JSON.stringify(p);
    if (empty(p) || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const current = empty(backup.current) ? state.current : backup.current;
  const past = all.filter((p) => JSON.stringify(p) !== JSON.stringify(current));
  return past.length > MAXPAST ? null : { current, past };
}

const filled = (v) => v.trim().length > 0;
export const STEPS = [
  ["Notice", ["notice"]],
  ["Frame", ["who", "when", "today", "cost", "frame2", "frame3"]],
  ["Ask", ["asked1", "asked2", "asked3"]],
  ["Look around", ["others", "join"]],
  ["Test", ["belief", "test", "pass", "stop", "bydate", "ifthen"]],
  ["Decide", ["happened", "decision", "learned"]],
];
export const progress = (p) => STEPS.map(([name, f]) => ({ name, done: f.every((k) => filled(p[k])), some: f.some((k) => filled(p[k])) }));

// Gentle prompts. They never block.
export function hints(p) {
  const h = {};
  const solution = /\b(we need|there should be|there is no app|lack of an?|an app (for|to|that)|a platform (for|to|that)|build(ing)? an?)\b/i;
  if (solution.test(p.notice)) h.notice = "This reads like a solution. What happens to a person when it goes wrong?";
  if (/^\s*(people|everyone|society|users|young people|the public)\s*\.?\s*$/i.test(p.who)) h.who = "Too wide to go and ask. Name one kind of person in one place.";
  const asked = [p.asked1, p.asked2, p.asked3];
  if (asked.some((a) => /\b(would|might|sounds good|great idea|love it)\b/i.test(a))) h.asked = "Compliments and maybes aren't evidence. Ask about the last time it happened and what they did.";
  if (filled(p.pass) && !/\d/.test(p.pass)) h.pass = "Add a number, so you can't move the line later.";
  if (filled(p.stop) && !/\d/.test(p.stop)) h.stop = "Add a number that would make you stop.";
  if (filled(p.ifthen) && !/\bif\b|\bwhen\b|\bafter\b|\bon\b/i.test(p.ifthen)) h.ifthen = "Start with the moment: 'If it's Tuesday at 6pm, I will...'";
  if (p.decision && !filled(p.happened)) h.decision = "Write what happened before you decide.";
  return h;
}

export const CHALLENGES = [
  "Watch one queue for 20 minutes. Write what people do while they wait. Don't film anyone.",
  "Ask someone older than you what wasted their time last week. Listen for five minutes without suggesting anything.",
  "Find one form that makes people give up. Count its questions and note where you got stuck.",
  "Walk one street as if pushing a pushchair or using a wheelchair. Note three places it fails.",
  "Read one open consultation. Write what it would change for one person you can picture.",
  "Take one thing you complain about. Write it three ways: as a cost, as a risk, as a wasted hour.",
  "Find who already works on a problem you care about. Ask them what they can't get done.",
  "Drop one idea this week. Write what you learned and what would bring it back.",
  "Explain a problem to a friend in two sentences with no technology words. Ask them to repeat it back.",
  "Fix one small thing in something shared: a map note, a product label, a line of documentation.",
  "Ask a shopkeeper, carer or driver what they work around every day. Don't promise a fix.",
  "Turn last week's test into one page someone else could repeat.",
];
export function weekIndex(date, n = CHALLENGES.length) {
  const t = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const monday = Date.UTC(2026, 0, 5);
  const w = Math.floor((t - monday) / 6048e5);
  return ((w % n) + n) % n;
}

const line = (s) => s.replace(/\s+/g, " ").trim() || "(not yet)";
export function card(p, today) {
  const q = (k) => line(p[k]);
  return [
    "PROBLEM CARD, " + today, "",
    "What I noticed: " + q("notice"),
    "Who it happens to: " + q("who"), "When: " + q("when"), "What they do today: " + q("today"), "What it costs them: " + q("cost"),
    "Other ways to see it: " + q("frame2") + " / " + q("frame3"), "",
    "What people told me (no names): " + [q("asked1"), q("asked2"), q("asked3")].join(" / "),
    "Who already works on it: " + q("others"), "What I can join or add: " + q("join"), "",
    "I believe: " + q("belief"), "Test: " + q("test"), "Passes if: " + q("pass"), "I stop if: " + q("stop"), "By: " + q("bydate"), "Next action: " + q("ifthen"), "",
    "What happened: " + q("happened"), "Decision: " + q("decision"), "What I learned: " + q("learned"), "",
    "Self-reported. Nobody has checked this card.",
  ].join("\n");
}
