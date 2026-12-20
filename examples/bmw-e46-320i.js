// Oil level widget: log the dipstick reading in 8 steps between MIN and MAX.
// CAR CONFIG: the only block to change for another car. Every number needs a source; leave it null if unknown.
// Sources for this car: engine M54B22 125 kW / 170 hp (BMW Group Classic 320i E46 data sheet, Wikipedia BMW M54);
// capacity 6.5 L with filter (Haynes BMW 3 Series 1998-2006 service data, M52TU and M54 six-cylinders);
// oil 5W-30 BMW Longlife-01 (Haynes; BMW TSB MC-10135019-9999: 5W-30 LL01 for older BMW gasoline engines);
// MIN to MAX 1 L (BMW E46 325Ci/330Ci owner's manual 09/03: about 1.1 US qt / 1 L between the dipstick marks;
// the 320i-specific manual was not found, so check it against your own manual).
const CAR = {
  name: "BMW 3 Series",
  model: "E46 320i",
  year: 2004,
  engine: "M54B22 · 125 kW",
  oil: "5W-30",
  approval: "BMW LL-01",
  capacityL: 6.5,     // with filter, at an oil change
  minToMaxL: 1.0,     // between the MIN and MAX marks on the dipstick
  color: "other",     // the car's paint: "black", "white" or "other". It picks the background below
  paint: "#A7A9AC",   // the paint as a hex colour, for the silhouette shown when there is no photo
  photo: null,        // optional: null shows the silhouette
};
const STEPS = 8, LOW = 2, TOP = STEPS + 1; // TOP = one overfill step
const P = (light, dark) => ({ light, dark });
// Background follows the iPhone's appearance and the car's colour, so the photo always stands out:
// light mode white (light gray for a white car), dark mode black (dark gray for a black car).
const GROUND = P(CAR.color === "white" ? "#E9E9EC" : "#FFFFFF", CAR.color === "black" ? "#2C2C2E" : "#000000");
const WELL = P(CAR.color === "white" ? "#D1D1D6" : "#E5E5EA", CAR.color === "black" ? "#1A1A1B" : "#2C2C2E");
const TRACK = P("#0000001A", CAR.color === "black" ? "#0000006B" : "#FFFFFF2E");
const INK = P("#1C1C1E", "#FFFFFF"), SOFT = P("#1C1C1EB8", "#FFFFFFE0"), FAINT = P("#1C1C1E40", "#FFFFFF40");

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const { t, second, root } = system({ ground: GROUND, well: WELL, ink: INK, gray: SOFT, muted: SOFT, accent: INK });

// Single source of truth: the integer level (null = never checked). 0-2 low, 3 amber, 4 (the middle mark) to 8 green, 9 over MAX.
const RED = "#E5484D", AMBER = "#F5A524", GREEN = "#30A46C", ORANGE = "#F76B15";
function status(lv) {
  if (lv == null) return { word: "Not checked", short: "Check it", icon: "question", ink: SOFT, fill: FAINT };
  if (lv < LOW) return { word: "Fill up", short: "Fill up", icon: "warning", ink: P("#C62828", "#FFB4B4"), fill: RED };
  if (lv === LOW) return { word: "Low", short: "Low", icon: "warning", ink: P("#C62828", "#FFB4B4"), fill: RED };
  if (lv > STEPS) return { word: "Overfilled", short: "Overfilled", icon: "warning", ink: P("#B4530A", "#FFC28F"), fill: ORANGE };
  if (lv === STEPS) return { word: "Full", short: "Full", icon: "check-circle", ink: P("#1E7B34", "#8FE6B0"), fill: GREEN };
  return lv < STEPS / 2 ? { word: "OK", short: "OK", icon: "check-circle", ink: P("#9A6200", "#FFD98A"), fill: AMBER } : { word: "OK", short: "OK", icon: "check-circle", ink: P("#1E7B34", "#8FE6B0"), fill: GREEN };
}
const lvOf = ctx => ctx.state.level;
const steps = lv => (lv == null ? "–" : lv) + "/" + STEPS;
const when = (ms, ctx) => formatOf(ctx.locale, { timeZone: ctx.timeZone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hourCycle: ctx.units.hours === 12 ? "h12" : "h23" }).format(new Date(ms));
const dateOnly = (ms, ctx) => formatOf(ctx.locale, { timeZone: ctx.timeZone, day: "numeric", month: "short" }).format(new Date(ms));
const lastCheck = ctx => (ctx.state.checked ? when(ctx.state.checked, ctx) : "Not checked yet");
const amount = (l, ctx) => l == null ? "–" : ctx.units.system === "us" ? (l * 1.057).toFixed(2) + " qt" : (Math.round(l * 1000) / 1000) + " L";
function toMax(lv, ctx) {
  if (lv == null) return "Read the dipstick";
  if (lv > STEPS) return "Above MAX";
  if (lv === STEPS) return "At MAX";
  // With no sourced MIN to MAX volume, say the distance in steps, never a made-up amount.
  if (CAR.minToMaxL == null) return (STEPS - lv) + (STEPS - lv === 1 ? " step" : " steps") + " to MAX";
  return "≈" + amount((STEPS - lv) * CAR.minToMaxL / STEPS, ctx) + " to MAX";
}

// Parts
const statusIcon = (lv, font = 17) => { const s = status(lv); return Icon(s.icon, { font, style: "fill", color: s.ink, label: "Oil " + s.word.toLowerCase(), accentable: true }); };
// The owner's own photo of the car, on its transparent background. With no photo: a silhouette in the car's paint,
// lifted to gray where the paint would vanish into the background (black car in dark mode, white car in light mode).
const SILHOUETTE = P(CAR.color === "white" ? "#8E8E93" : CAR.paint, CAR.color === "black" ? "#8E8E93" : CAR.paint);
const carPhoto = (w, h) => CAR.photo
  ? Image(CAR.photo, { mode: "fit", media: true, label: CAR.name, width: w, height: h })
  : ZStack({ width: w, height: h }, Icon("car-profile", { font: h >= 80 ? 80 : 56, style: "fill", color: SILHOUETTE, label: CAR.name, accentable: true }));
const clock = ctx => HStack({ spacing: 4 }, Icon("clock", { font: 17, style: ctx.state.checked ? "fill" : undefined, color: SOFT }), second(lastCheck(ctx), 13, { fixedSize: true }));

// The dipstick: a rounded track with 3 marks (MIN, middle, MAX). The oil fills from the tip of the stick
// up to the level, so at 0 it stops at MIN, and past MAX it runs on into the end of the track.
function bar(w, lv, tickH) {
  const barH = Math.round(tickH * 0.6), minX = Math.max(20, Math.round(w * 0.07)), maxX = w - minX, step = (maxX - minX) / STEPS, top = Math.round((tickH - barH) / 2);
  const fillW = lv == null ? 0 : Math.min(minX + step * lv, w);
  return ZStack({ align: "topLeading", width: w, height: tickH + 18, label: "Oil level " + (lv == null ? "not checked" : lv + " of " + STEPS) },
    box(0, top, w, barH, Capsule({ fill: TRACK, width: w, height: barH })),
    fillW > 0 ? box(0, top, fillW, barH, Capsule({ fill: status(lv).fill, width: fillW, height: barH, accentable: true })) : null,
    [minX, minX + step * STEPS / 2, maxX].map(x => box(x - 2, 0, 4, tickH, Capsule({ fill: INK, width: 4, height: tickH }))),
    box(minX - 20, tickH + 2, 40, 16, t("MIN", 13, "medium", { width: 40 })),
    box(maxX - 20, tickH + 2, 40, 16, t("MAX", 13, "medium", { width: 40 })));
}

const stepBtn = (by, lv, w, h) => Button({ action: "adjust", args: { by }, hidden: by < 0 ? lv === 0 : lv === TOP },
  Icon(by < 0 ? "minus" : "plus", { label: by < 0 ? "Lower oil level" : "Raise oil level", font: 17, weight: "bold", color: INK, width: w, height: h, background: WELL, clip: "capsule" }));
const stepBtns = (lv, w, h, o = {}) => HStack({ spacing: 8, ...o }, stepBtn(-1, lv, w, h), stepBtn(1, lv, w, h));

// Last 7 days: a bar where a reading was logged, a dot where none was.
function week(ctx, h) {
  const today = dayOf(ctx.now, ctx.timeZone);
  return HStack({ spacing: 0, maxWidth: "infinity" }, Array.from({ length: 7 }, (_, i) => {
    const day = today - 6 + i, v = ctx.state.log[String(day)], name = sayDay(day, ctx.locale, { weekday: "narrow" });
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: 30 },
      ZStack({ align: "bottom", width: 16, height: h },
        Capsule({ fill: v == null ? FAINT : status(v).fill, width: 16, height: v == null ? 16 : Math.max(16, h * v / TOP), accentable: v != null })),
      t(name, 13, i === 6 ? "semibold" : "regular", { color: i === 6 ? INK : SOFT, label: sayDay(day, ctx.locale) + ", " + (v == null ? "no reading" : steps(v)) }))];
  }));
}

// The car report: the facts of THIS car from the config.
function report(ctx, full, rowH) {
  const row = (a, b) => HStack({ height: rowH }, second(a, 15, { maxWidth: "infinity", frameAlign: "leading" }), t(b ?? "–", 15, "semibold"));
  const rows = full
    ? [row("Model", CAR.model), row("Engine", CAR.engine), row("Oil", CAR.oil), row("Approval", CAR.approval), row("Oil capacity", amount(CAR.capacityL, ctx))]
    : [row("Approval", CAR.approval), row("Oil capacity", amount(CAR.capacityL, ctx)), row("MIN to MAX", amount(CAR.minToMaxL, ctx))];
  return VStack({ align: "leading", spacing: 0, padding: { top: 6 } }, t("Car report", full ? 17 : 15, "semibold", { height: 22 }), rows);
}

function heroBlock(ctx, photoW, photoH) {
  const lv = lvOf(ctx);
  // The car slot is always filled: the owner's photo, or the silhouette in the car's paint when there is no photo.
  return HStack({ spacing: 12, align: "center" }, carPhoto(photoW, photoH),
    VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" },
      second("Oil level", 15),
      HStack({ spacing: 8 }, t(status(lv).short, 28, "bold", { minScale: 0.7, accentable: true }), statusIcon(lv)),
      second(CAR.year + " · " + CAR.oil, 15)));
}
const header = (ctx, font) => HStack({ spacing: 8, height: 20 }, t(CAR.name, font, "semibold", { maxWidth: "infinity", frameAlign: "leading" }), clock(ctx));
const footer = ctx => { const lv = lvOf(ctx);
  return HStack({ spacing: 8, height: 40, margin: { horizontal: -4, bottom: -4 } }, second(toMax(lv, ctx), 15, { maxWidth: "infinity", frameAlign: "leading", padding: { leading: 4 } }),
    stepBtns(lv, 56, 40)); };

function render(ctx) {
  const lv = lvOf(ctx), f = ctx.family, W = ctx.width - 40;
  let body;
  if (f === "small") {
    body = VStack({ align: "leading", spacing: 4, ...FULL },
      t(CAR.name, 15, "semibold", { maxWidth: "infinity", frameAlign: "leading" }),
      HStack({ spacing: 4 }, statusIcon(lv), second(ctx.state.checked ? status(lv).word + " · " + dateOnly(ctx.state.checked, ctx) : "Not checked", 13, { maxWidth: "infinity", frameAlign: "leading" })),
      Spacer({ minLength: 0 }), bar(W, lv, 18), Spacer({ minLength: 0 }),
      HStack({ spacing: 8, margin: { bottom: -4 } }, Spacer({ minLength: 0 }), stepBtns(lv, 40, 32), Spacer({ minLength: 0 }))); // small: the buttons are centred
  } else if (f === "medium") {
    body = VStack({ align: "leading", spacing: 2, ...FULL }, HStack({ spacing: 8, height: 20 }, t(CAR.name, 15, "semibold", { maxWidth: "infinity", frameAlign: "leading" }), clock(ctx)),
      // The car slot is always filled: photo, or the silhouette in the car's paint when there is no photo.
      HStack({ spacing: 12, height: 66 }, carPhoto(115, 66),
        VStack({ maxWidth: "infinity" }, bar(W - 127, lv, 20))),
      HStack({ spacing: 8, height: 32, margin: { trailing: -4, bottom: -4 } },
        HStack({ spacing: 6, maxWidth: "infinity", frameAlign: "leading" }, statusIcon(lv), t(status(lv).word, 15, "semibold"), second("· " + CAR.oil, 15)), stepBtns(lv, 44, 32)));
  } else if (f === "extraWide") {
    const C = (W - 32) / 2;
    body = HStack({ spacing: 32, align: "top", ...FULL },
      VStack({ align: "leading", spacing: 12, width: C, maxHeight: "infinity" }, header(ctx, 17), heroBlock(ctx, 160, 92), bar(C, lv, 28), Spacer({ minLength: 0 }), footer(ctx)),
      VStack({ align: "leading", spacing: 10, width: C, maxHeight: "infinity" }, report(ctx, true, 28), Spacer({ minLength: 0 }),
        VStack({ align: "leading", spacing: 6 }, t("Last 7 days", 15, "semibold"), week(ctx, 36))));
  } else if (f === "extraLarge") {
    body = VStack({ align: "leading", spacing: 12, ...FULL }, header(ctx, 17), heroBlock(ctx, 160, 92), bar(W, lv, 28),
      report(ctx, true, 28),
      VStack({ align: "leading", spacing: 6 }, t("Last 7 days", 15, "semibold"), week(ctx, 36)),
      Spacer({ minLength: 0 }), footer(ctx));
  } else {
    body = VStack({ align: "leading", spacing: 8, ...FULL }, header(ctx, 17), heroBlock(ctx, 124, 70), bar(W, lv, 26),
      report(ctx, false, 26), Spacer({ minLength: 0 }), footer(ctx));
  }
  return VStack({ ...root }, body);
}

widget = {
  layout: 2,
  initialState: { level: null, checked: null, log: {} },
  refreshMinutes: 720,
  // The 7-day strip moves on at midnight.
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    // by: -1, +1, or 0 for "checked, same level". The first reading starts at the middle tick.
    adjust(ctx, args) {
      const by = args?.by ?? 0, start = ctx.state.level ?? STEPS / 2;
      ctx.state.level = Math.min(TOP, Math.max(0, start + by));
      ctx.state.checked = ctx.now;
      ctx.state.log[String(dayOf(ctx.now, ctx.timeZone))] = ctx.state.level;
      const keys = Object.keys(ctx.state.log).sort((a, b) => a - b);
      while (keys.length > 60) delete ctx.state.log[keys.shift()];
    },
  },
  render,
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: Math.min(lvOf(ctx) ?? 0, STEPS), min: 0, max: STEPS, valueLabel: lvOf(ctx) == null ? "–" : String(lvOf(ctx)), label: "Oil", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Oil · " + CAR.name, { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(lvOf(ctx) == null ? "Not checked" : steps(lvOf(ctx)) + " · " + status(lvOf(ctx)).word, { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: Math.min(lvOf(ctx) ?? 0, STEPS), total: STEPS })),
    inline: ctx => Text(lvOf(ctx) == null ? "Oil not checked" : "Oil " + steps(lvOf(ctx)) + " · " + status(lvOf(ctx)).word, { lineLimit: 1 }),
  },
};
