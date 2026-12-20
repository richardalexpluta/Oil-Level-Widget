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

{{PROMPT_BLOCK}}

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
