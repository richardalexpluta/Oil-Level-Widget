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
