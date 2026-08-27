# HDRI environment maps

All CC0 (public domain) from [Poly Haven](https://polyhaven.com). No attribution is
required; it is recorded here because this repo credits every downloaded asset.

The night probe is deliberately a **no-lamps** capture (EV 8, the darkest realistic outdoor
night in the library): every light in this scene is supposed to come from the airfield's own
fixtures, and a probe carrying someone else's sodium street lighting both double-lights the
scene and breaks the authored palette. The first attempt used a "puresky" slug that turned
out to be a bright daytime sky and washed the whole airport to white — verify a probe's
actual exposure, not its name.

The day probe is a **"puresky"** variant — sky only, no ground and no surrounding buildings. That
matters: a full-scene HDRI would import someone else's sodium street lighting and horizon
geometry into a deliberately authored night palette. These contribute light and nothing else,
and `<Environment background>` stays false so the scene's own `palette.background` and fog
band remain the visible sky.

| File | Source | Used by |
|---|---|---|
| `night_1k.hdr` | [Satara Night (no lamps)](https://polyhaven.com/a/satara_night_no_lamps) | night theme |
| `day_1k.hdr` | [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | day theme |

1k, not 2k: the PMREM/cube bake of a 2k probe stalls first paint noticeably on a weak GPU,
and at the intensities these are used the extra resolution is not visible.
