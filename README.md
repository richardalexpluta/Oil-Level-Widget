# Oil Level Widget for iPhone

A Home Screen widget that logs your car's dipstick oil level with one tap and shows the oil facts of **your** car: oil grade, approval, capacity and litres between MIN and MAX.

It is built with Claude's own widget builder. There is nothing to install and no code to write: you paste one prompt into the Claude app, answer a few questions about your car, and Claude builds the widget.

| Large | Medium | Small |
|---|---|---|
| <img src="docs/screenshots/mini-large-light-ok.jpg" width="260"> | <img src="docs/screenshots/mini-medium-light-ok.jpg" width="260"> | <img src="docs/screenshots/small-light-centred.jpg" width="260"> |
| <img src="docs/screenshots/mini-large-dark-ok.jpg" width="260"> | <img src="docs/screenshots/seat-leon-medium-light-low.jpg" width="260"> | <img src="docs/screenshots/small-dark-centred.jpg" width="260"> |

More: [dark](docs/screenshots/mini-medium-dark-ok.jpg), [tinted](docs/screenshots/mini-medium-tinted-ok.jpg), [overfilled](docs/screenshots/skyline-medium-dark-overfilled.jpg), [full](docs/screenshots/skyline-medium-light-full.jpg).

**It has no sensors.** You read the dipstick, tap `−` or `+`, and the widget remembers the level and when you checked it.

## Installation

**You need:** the latest Claude app on an iPhone with **iOS 26.4 or later**, on a **Claude Pro, Max or Ultra** plan. Claude's widgets are in beta, and the widget builder doesn't work in an incognito chat ([Anthropic's help article](https://support.claude.com/en/articles/18999074)).

Open the Claude app on your iPhone, start a **new chat**, and send **one** of these two prompts. Not sure which? Use Option 2, it always works.

### Option 1: shorter, only if your Claude can open links

Tap the copy icon on the box, paste it into the chat and send:

```text
Set up the oil widget from https://github.com/richardalexpluta/Oil-Level-Widget for my car.
```

### Option 2: longer, if Claude can't open links

This prompt contains the link **and** everything Claude needs (the rules, the widget code and the design), so it works without opening anything. Tap to open the box, tap the copy icon, paste it into the chat and send:

<details>
<summary><b>👉 Copy the longer prompt</b> (tap to open, then tap the copy icon)</summary>

```text
You are setting up the "Oil Level" widget for my iPhone Home Screen, using Claude's built-in widget builder. It logs my car's dipstick oil level with one tap and shows the oil facts of my car.

Project page: https://github.com/richardalexpluta/Oil-Level-Widget (open it for the newest version if you can. If you can't, everything you need is in this message.)

HOW TO WORK
1. Follow the SETUP RULES below, in order. Start by interviewing me about my car, one short question at a time. Build nothing until every answer is in and every oil number has a source.
2. The WIDGET CODE below is the exact widget. Only the CAR block at the top changes. Do not change the layout, the colours or the 0-8 step logic, and do not "improve" them. Build the widget from this code. If you can only build from a description, use the DESIGN SPEC and make the behaviour identical to the code.
3. Never invent an oil number. If you cannot find it in a source, set it to null and tell me.
4. When the widget works, tell me how to add it to my Home Screen: touch and hold the Home Screen > Edit > Add Widget > Claude > swipe to Widgets > Add Widget > Choose, then pick this widget.

DESIGN SPEC (what the finished widget looks like)
- State is one whole number from 0 to 9: 0 to 8 are the steps between MIN and MAX on the dipstick, 9 = over MAX. The status icon, the bar colour and the words all come from it. Never read = "Not checked".
- Colours: 0-2 red with a warning icon (0-1 "Fill up", 2 "Low"), 3 amber with a check, 4-8 green with a check (8 = "Full"), 9 orange with a warning ("Overfilled").
- Top: the car name and the time of the last check with a clock icon. Middle: a dipstick bar with MIN, middle and MAX ticks, filled up to the level. The - and + buttons log the level in whole steps.
- Medium and large sizes show the car photo (or a silhouette in the car's paint colour when there is no photo) beside the bar. Large adds a car report (approval, oil capacity, MIN to MAX). The extra-large sizes add model, engine, oil and the last 7 days.
- No "x/8" number on the Home Screen sizes. The Lock Screen versions keep it.
- Small size: the - and + buttons are centred under the bar.
- Background follows the iPhone's appearance and the car's paint: light mode white (light gray for a white car), dark mode black (dark gray for a black car).
- The "to MAX" line shows litres from the sourced MIN to MAX volume. With no sourced volume it says steps instead, never an invented amount.

SETUP RULES (SETUP.md)

# SETUP — instructions for Claude

You are setting up the **Oil Level widget** for a new owner. The widget code is `widget.js`. The only part you change is the `CAR` block at the top (and the allowed image host, `hosts` in `widget.json`, when a photo is added). Do not change the layout, the colour logic or the 0–8 step logic.

**First check the basics.** The owner needs the Claude app on an iPhone with iOS 26.4 or later, on a Pro, Max or Ultra plan, in a normal chat (not incognito). If they can't make widgets, say so plainly and stop. Do not offer a workaround.

The order is fixed: **interview → oil data → build without a photo → confirm it works → offer the photo.** Never ask for the photo before the widget works.

## 1. Interview. Build nothing until every answer is in.

Ask the owner, one short message at a time:

1. **Brand and model** (e.g. Škoda Octavia)
2. **Generation / body code** if they know it (e.g. Mk3, 5E, R55)
3. **Year** of manufacture
4. **Engine**: size and power (e.g. 2.0 TDI 110 kW), or the engine code if they know it
5. **Fuel**: petrol, diesel, hybrid
6. **Paint colour** of the car (e.g. black, white, dark blue)

If an answer is vague ("2015 Golf"), ask the follow-up that decides the oil (engine size and power). Never guess the engine. Do not ask for a photo here.

## 2. Look up the oil data. Every number needs a source.

Find for that exact engine:

| Field | Meaning | Example |
|---|---|---|
| `engine` | engine code · power | `N12B16A · 88 kW` |
| `oil` | viscosity | `5W-30` |
| `approval` | maker approval / spec | `BMW LL-01`, `VW 504 00`, `MB 229.5` |
| `capacityL` | oil capacity with filter, litres | `4.2` |
| `minToMaxL` | litres between MIN and MAX on the dipstick | `1.0` |

Rules:
- Use the **owner's manual first**, then the maker's service data, then a reputable parts catalogue that lists the **engine code**. Forums are not a source.
- Write the sources in the comment above the `CAR` block.
- If two sources disagree, take the owner's manual and tell the owner about the difference.
- If you cannot find a number, set it to `null` (the widget shows "–") and tell the owner. **Never invent a value.** A wrong capacity or spec can damage an engine. With `minToMaxL: null` the widget says "x steps to MAX" instead of litres.
- `capacityL` and `minToMaxL` are always in litres. The widget converts to quarts for US iPhones by itself.
- If the car has no dipstick with MIN/MAX marks (electronic oil level only), say this widget does not fit that car.

## 3. Colours

Set two fields from the paint answer:

- `color`: `"black"`, `"white"` or `"other"`. It picks the background:

  | iPhone appearance | Car paint | Background |
  |---|---|---|
  | Light | any but white | white `#FFFFFF` |
  | Light | white | light gray `#E9E9EC` |
  | Dark | any but black | black `#000000` |
  | Dark | black | dark gray `#2C2C2E` |

- `paint`: the paint as a hex colour (dark blue `#1F3FAF`, red `#C8102E`, silver `#A7A9AC` …). It colours the car silhouette.

iOS switches light/dark by the owner's setting (Settings › Display & Brightness); the widget follows it automatically. The car never sits on a background of its own colour.

## 4. Build without a photo

1. Set `photo: null` (no image host is needed, so `hosts` stays empty). The widget then shows a car silhouette in the car's paint, in the same place the photo would go (medium and large sizes). The slot is never left empty.
2. Show the owner the filled `CAR` block with sources, and wait for their OK.
3. Build the widget from `widget.js` (in the Claude app: "make this iPhone widget from widget.js").
4. Ask the owner to add it to the Home Screen, tap `+` once and confirm it works. Say which values are `null` and why.

## 5. After it works: offer the photo

Only now, ask once: *"Want your own car photo in the widget instead of the silhouette? It takes about 2 minutes."*

Before the steps, tell them plainly what it needs:
- The photo must be at a **public link that opens the image itself**. A photo sent in this chat cannot be used, and iCloud, Google Drive or Dropbox links do not work (they open a web page).
- Anyone with the link can see the photo, number plate included. Covering it is optional: mention it once, then let the owner decide.
- Free image hosts can delete old images. If that happens, the widget goes back to an empty slot until a new link is added, so keep the PNG.
- Use their own photo only: no dealer, press or stock photos, no logos.

Then give the steps (no account needed):

1. **Cut out the car:** open the photo in Photos, touch and hold the car until it lifts → **Share → Save Image**. This saves a PNG with a transparent background.
   *Optional, to hide the plate:* before cutting out, open the photo → **Edit → Markup**, draw over the plate → Done.
2. **Upload:** in Safari open **postimages.org** → *Choose images* → pick the PNG → after the upload copy the **Direct link** (starts with `https://i.postimg.cc/`, ends in `.png`).
3. **Paste the link** to Claude.

Claude then sets `photo` to the link, allows its host (`i.postimg.cc`) in the widget's `hosts` (`widget.json` in the repo), and updates the same widget (not a new one). Adding the photo host resets the saved oil level once, so tell the owner to log their reading again, and to tap Allow if the widget card asks for access to the image site. Owners with GitHub can use a **raw** link instead (`https://raw.githubusercontent.com/<user>/<repo>/main/<file>.png`).

If they say no, keep the silhouette and do not ask again.

## Layout rules already in `widget.js` (do not change, do not "improve")

- **The car slot is always filled** in the medium and large sizes: the owner's photo, or the silhouette in the car's paint (`paint`) when `photo` is `null`. Never remove it and never stretch the dipstick over it. The small size has no car slot.
- **Small size: the − / + buttons are centred** under the dipstick, not pushed to the right edge, so they stay clear of the MIN and MAX labels. If you rebuild the widget from `widget.js`, keep this exactly as it is.
- If a rebuilt widget differs from `widget.js` in either point, you changed the layout: go back to `widget.js` and only change the `CAR` block.

## Status colours (do not change)

| Level | Meaning | Colour | Icon |
|---|---|---|---|
| 0–1 | Fill up | red | ⚠️ |
| 2 | Low | red | ⚠️ |
| 3 | OK, below middle | amber | ✅ |
| 4–8 | OK from the middle mark up, 8 = Full | green | ✅ |
| 9 | Over MAX | orange | ⚠️ |

WIDGET CODE (widget.js)

// Oil level widget: log the dipstick reading in 8 steps between MIN and MAX.
// CAR CONFIG: the only block to change for another car. Every number needs a source; leave it null if unknown.
// Sources for this car: capacity 4.2 L (N12B16A, R55 11/07-08/10, Wilco Direct / MiniMania), MIN to MAX 1 L
// (MINI Clubman owner's manual 2010), oil 5W-30 BMW Longlife-01 (MINI owner's manual, MiniMania, Haynes).
const CAR = {
  name: "MINI Clubman",
  model: "R55 Cooper 1.6i",
  year: 2008,
  engine: "N12B16A · 88 kW",
  oil: "5W-30",
  approval: "BMW LL-01",
  capacityL: 4.2,     // with filter, at an oil change
  minToMaxL: 1.0,     // between the MIN and MAX marks on the dipstick
  color: "black",     // the car's paint: "black", "white" or "other". It picks the background below
  paint: "#1C1C1E",   // the paint as a hex colour, for the silhouette shown when there is no photo
  photo: "https://raw.githubusercontent.com/richardalexpluta/Oil-Level-Widget/main/photos/mini.png", // optional: null shows the silhouette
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
```

</details>

### After you send it

1. Answer Claude's questions: brand, model, year, engine, fuel, paint colour. Claude looks up the oil numbers **with sources** and shows them to you before it builds anything.
2. Add the widget: touch and hold the Home Screen → **Edit** → **Add Widget** → **Claude** → swipe to **Widgets** → **Add Widget** → **Choose**, then pick your widget.
3. Optional, afterwards: Claude offers to put your own car photo in the widget. Without one you get a silhouette in your car's paint colour.

## What the widget shows

- 8 steps between MIN and MAX, plus one "over MAX" step. Each tap moves one step.
- Status at a glance: red ⚠️ low, amber, green ✅ from the middle mark up, orange ⚠️ overfilled.
- Last-check time, a 7-day history in the largest sizes, and Lock Screen versions.
- Follows Light and Dark mode. The background never matches your car's paint.

## Can I trust the numbers?

Claude follows [`SETUP.md`](SETUP.md): every oil number needs a source (your owner's manual first), and anything it can't confirm shows as "–" instead of a guess. **Always check the numbers against your own owner's manual before you top up or change oil.** A wrong spec can damage an engine.

## Good to know

- Claude's widgets are a beta feature. Anthropic's help article says the extra-large size needs an iPhone with iOS 27, and, per [launch coverage](https://www.androidheadlines.com/2026/12/claude-custom-home-screen-widgets-ios-android.html), widgets can't be shared with other people yet. That is why this repo is a prompt, not a widget file.
- If you don't open the Claude app for 7 days, background updates pause until you open it again ([news coverage of the beta launch](https://www.switchingtomac.com/claude-ai-widgets-iphone-android/)). Your saved level stays.
- Free image hosts can delete photos. If your car photo disappears, the widget shows an empty slot until you give Claude a new link.
- Showing a car photo means anyone with the photo link can see it, number plate included. Covering the plate is up to you.

## Example cars

Each file is the same widget with a different `CAR` block. They show how sources are written. Numbers marked `null` had no source and show "–".

| Car | File |
|---|---|
| MINI Clubman R55 Cooper 1.6i (the reference car) | [`widget.js`](widget.js) |
| BMW E46 320i | [`examples/bmw-e46-320i.js`](examples/bmw-e46-320i.js) |
| SEAT Leon Mk3 Cupra 265 | [`examples/seat-leon-cupra-265.js`](examples/seat-leon-cupra-265.js) |
| Nissan Skyline GT-R R34 | [`examples/skyline-r34-gtr.js`](examples/skyline-r34-gtr.js) |

## Files

| File | What it is |
|---|---|
| [`PROMPT.md`](PROMPT.md) | The same prompt as in this README, as its own file. Generated, don't edit. |
| [`widget.js`](widget.js) | The widget. Only the `CAR` block at the top changes per car. |
| [`SETUP.md`](SETUP.md) | The rules Claude follows for a new car. |
| [`widget.json`](widget.json) | Widget metadata. `hosts` lists the photo's image host. |
| `examples/` | Other cars (generated from `widget.js`). |
| `photos/` | Showcase car photos (own photos, plates covered). |
| `scripts/build.mjs` | Regenerates `README.md`, `PROMPT.md` and `examples/` from `widget.js` and `SETUP.md`. |

## Contributing

Added your car? Open a **New car** issue, or a pull request with `examples/<brand-model>.js` (header with sources + `CAR` block, then run `node scripts/build.mjs`). Every number needs a source, and photos must be your own. No press photos, no logos.

## License

MIT. See [`LICENSE`](LICENSE).
