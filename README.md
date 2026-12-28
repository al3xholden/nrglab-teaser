# NRGLAB teaser

Phase 1 static teaser for [nrglab.co.uk](https://nrglab.co.uk), served from GitHub Pages.

## Charge and layout switches

In `index.html`:

- `BATTERY_STATE` — set to `0`, `1`, `2`, `3`, or `4` to choose the battery charge shown on the live site. Default is `0`.
- `MINIMAL_ZERO_STATE` — set to `false` or `true`. When `true` and charge is `0`, the middle copy block is hidden. Default is `false`.

Local preview overrides: `?charge=0`–`4` and `?minimal=1`.

## Hosting note

NRGLAB plans to migrate to a dedicated hosting provider once moving past the teaser phase into holding data.
