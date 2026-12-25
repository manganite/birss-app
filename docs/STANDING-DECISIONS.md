# Standing decisions

> **Content:** Decisions that constrain future work.
> **Status:** living
> **Authority:** authoritative. Binding for every change.

Moved from `STATUS.md` § 5 on 2026-12-23. Older documents that cite "`STATUS.md` § 5" mean this file.
Paths in code spans are relative to the repository root unless they are links.

**Update 2026-12-23 (maintainer):** the shared core named below is the Rust implementation
`manganite/symcrys`, which replaced the TypeScript one, now `symcrys-ts`. This app is moved onto
it only after that (#138). The hold ends then: once the replacement and the renaming are done.

**Update 2026-12-25 (maintainer): the hold has ended.** `symcrys` 0.19.0 is published and has what the
app needs; the calculations moved onto it in steps (#138), complete with v0.26.0. What `symcrys` can
calculate, the app does not calculate itself; what is missing there becomes an issue there.

Carried from `ROADMAP.md` and `ROADMAP-next.md`, plus later dated maintainer decisions. These
constrain future work.

- **Shared computational core (maintainer decision, 2026-11-07).** A shared TypeScript core will
  hold the calculations of this app and of the crystallography teaching apps
  ([manganite/crystallography-common#99](https://github.com/manganite/crystallography-common/issues/99)):
  own repository, English throughout, easily extensible, built so it can be distributed as a
  standalone library. In the maintainer's assessment this app's calculation layer is the most
  complete and best verified, so it is the starting point. This app will be moved onto that core;
  otherwise it stays a separate project and does not join the teaching-app family. **This app is on
  hold until the core is finished** (maintainer, 2026-11-07): no new feature or calculation work
  here in the meantime; the next step is the migration, issue #138. The
  reference tests and fixtures travel with the calculations, together with the source files they
  re-parse, and keep their provenance rules.

- **Pre-1.0 / no backwards-compatibility promise.** SemVer: MINOR for features +
  data corrections; PATCH for display-only fixes. Data-affecting changes take a
  CHANGELOG data flag.
- **`birss-tables/` integration:** ✅ done — merged in-repo via `git subtree` (full
  history preserved). The typed-data and drift-protection intent is fulfilled by the
  generated `table7Data.ts` module, the CI-regenerated
  `table-nomenclature.md` gate, and the reference tests that re-parse the vendored
  tables at test time.
- **Setting counts:** geometric vs. user-facing; monoclinic = 2 (b/c; a-unique not
  standard); orthorhombic = 3. Max 3, never 4.
- **Mobile / desktop split:** mobile = read-and-lookup; desktop = manipulate-and-
  explore. Pure Tailwind responsive breakpoints; no UA sniffing.
- **Tab order:** Explorer → Calculator → Simulator → Tables → Help.
- **Oblique-axis Cartesian convention:** Z ∥ c, Y ∥ (c×a), X = Y×Z (Hausühl 1983 /
  IRE 1949). App uses Birss setting (monoclinic z-unique). Must be documented in
  every triclinic/monoclinic fixture note before the fixture is transcribed.
- **Orientation-(in)dependence split:** Calculator owns crystal-frame, angle-free
  results; Simulator owns lab-frame, orientation-dependent results. Source Terms tab
  is the frozen-vs-swept handoff.
- **Anti-circular fixtures:** two classes with distinct rules (T2). Correctness
  goldens come from print-verified literature, never from app output; behavioral
  regression pins (`rotatedSHG.fixtures.ts`, `shgUnification.pins.test.ts`) are
  captured from a known-good revision and regenerated only by re-capture — never
  edited to turn a red pin green. For any data/math item, extend the relevant
  fixture first and require it green, then change the code.
- **A test of the modelled quantity is not a test of its depiction.** Four defects reached visual
  acceptance in SIM-O with a fully green suite — an axis permutation, a shear, the wrong one of two
  contract-conforming cameras, and a net parity flip — because every fixture compared lab-space
  quantities the camera never touches. A drawing surface therefore carries its own **contract
  ladder**, each rung blind to the ones below it:
  1. **Metric** — the projection does not distort. For an orthographic view, `M·Mᵀ = I`, or
     equivalently Gauss's `z₁² + z₂² + z₃² = 0` on the axis images.
  2. **Orientation** — the sign structure of the axis images: which way each axis goes.
  3. **Semantics** — what the view is _of_; above all which axis is depth. Metric and orientation
     together still leave this free.
  4. **Screen handedness** — parity as it reaches the page: the winding of the drawn triad must
     agree with the occlusion, or a reader trusts the occlusion and concludes the labels are wrong.
     Such a pin must **derive its depth side from the same code that decides the occlusion**, never
     restate the convention. Restating it is how this one shipped inverted: the winding was read in
     screen coordinates, where the right-handed third axis points _into_ the page, and paired with a
     depth taken _towards the viewer_ — the two differ by a sign, and the resulting figure of merit
     was wrong for every camera at once, which is exactly the kind of error a second statement of a
     convention produces and a single source cannot.
  And **choose views by contact sheet, not by decree**: render the candidates from the real code,
  label each with its measured invariants, and let acceptance pick. Three of the four defects above
  were specification errors that a six-tile sheet would have caught before any of them was written
  down. See the SIM-O entry and its four dated revisions in `docs/planning/LEDGER.md`.
- **Authoritative convention references:** `docs/references/BIRSS-APP-CONVENTIONS-REFERENCE.md`
  (convention contract & verification ladder) and `birss-tables/table-nomenclature.md`
  (122-group nomenclature + operators/generators) are the two central, cross-linked
  references. Any change to group keys, generators, or tensor forms is validated against
  them and their Birss/ITC table anchors, not against app output.

- **Provenance of triclinic and monoclinic golden fixtures.** Before such a fixture is added, its
  note records the setting of the source (Birss first / ITC b-unique) and whether the
  first↔second-setting axis permutation (Matthies & Wenk eqs. 1–4, 23) was applied.
