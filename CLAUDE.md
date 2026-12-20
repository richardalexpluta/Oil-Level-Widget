# CLAUDE.md

If someone asks you to set up, install or adapt this widget for their car, read `SETUP.md` first and follow it step by step. Start with the interview; build nothing before every answer is in and every oil number has a source.

## For maintainers

- `widget.js` is the single source of truth. Change a design or logic rule there first.
- `examples/*.js`, `PROMPT.md` and `README.md` are **generated** (edit `scripts/readme.template.md`, not `README.md`). After changing `widget.js`, `SETUP.md` or an example's `CAR` block, run `node scripts/build.mjs`. Never edit the generated parts by hand. `node scripts/build.mjs --check` must pass before a commit.
- Keep `widget.js` under 300 lines. Change layout only on the owner's request.
- Photos: only the owner's own, or with permission. Plates covered in the repo's showcase photos. No press photos, no logos.
