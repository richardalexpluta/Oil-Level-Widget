## What this PR does

- [ ] Adds a new car example
- [ ] Fixes a bug
- [ ] Changes the design or logic in `widget.js`
- [ ] Changes `SETUP.md`

## New car checklist (skip if not a car PR)

- Car: <!-- brand model generation year engine -->
- [ ] `examples/<brand-model>.js` has a header comment with the source of every number
- [ ] Numbers with no source are `null`, not guessed
- [ ] Any photo is my own (or I have permission), no press photos or logos, number plate covered
- [ ] I ran `node scripts/build.mjs`

## Design / code checklist

- [ ] `node scripts/build.mjs --check` passes (`widget.js` under 300 lines, examples and `PROMPT.md` up to date)
- [ ] Checked in Light, Dark and Tinted Home Screen modes
- [ ] Rapid `−` / `+` taps stay in 0 to 9
- [ ] Status icon and bar colour agree at levels 0, 2, 3, 4, 5, 8, 9
