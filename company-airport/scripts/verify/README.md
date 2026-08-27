# Verification scripts

Run with node's native type stripping — these are NOT part of the Next build, and
`tsconfig.json` excludes this directory (they import with explicit `.ts` extensions, which
the app's `bundler` module resolution rejects).

```
node --experimental-strip-types --import ./scripts/verify/_resolve-hook.mjs scripts/verify/routes.ts
```

* `routes.ts` — departure and delivery route geometry: marker ordering, ground contact,
  centreline adherence, touchdown on the client strip, and runway separation.

Why these exist: the scene renders at roughly one frame per second headlessly, so checking
a curve by screenshot costs minutes per attempt. Anything that is a property of the geometry
is checked here in milliseconds; screenshots are reserved for what the result LOOKS like.

* `focus.ts` — click-to-focus: world-bounds measurement (nested groups, invisible objects,
  InstancedMesh written after a cached box, degenerate inputs) and camera framing (every kind
  inside the frame at a sensible fill, the distance ladder is monotonic, the aspect rule holds,
  and the computed framings agree with the hand-authored keyframes).
