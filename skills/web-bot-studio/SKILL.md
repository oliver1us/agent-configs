---
name: Web Bot Studio
description: Design distinctive websites whose real components fade in, assemble from pixel tiles, and dissolve into pixels on viewport exit while scrolling in either direction, with anonymous animated builder bots and subtle supporting blur. Use for scroll-driven live-construction sites, not cursor simulations or real multi-agent orchestration.
---

# Web Bot Studio

Create a website worth keeping after the bots leave. The construction effect is
an optional presentation layer, never the product's loading mechanism.

## 1. Establish the brief

- Inspect the existing stack, design system, content, and project instructions.
  Preserve them unless a redesign is requested. Do not replace the application.
- Determine the audience, purpose, primary action, language, and required pages.
  Ask only for decisions that materially block implementation; otherwise state
  a short, reasonable assumption and proceed.
- Distinguish **visual simulation** from real agent execution. Animated bots
  are not evidence of AI work. Do not invent logs, task completion, performance
  numbers, client logos, or testimonials. Label fictional/demo content.
- Do not spawn subagents merely because the page depicts bots. Real delegation
  requires the user's authorization or applicable project instructions.

## 2. Choose an art direction before coding

Read `references/art-direction.md`. Write a compact direction containing:

1. A visual concept tailored to the subject, not just “modern and clean”.
2. Background, ink, accent, and quiet-surface color tokens.
3. Display/body type choices, a fluid scale, and spacing rhythm.
4. A signature composition or visual motif and a restrained motion vocabulary.
5. The main conversion action and the mobile interpretation of the layout.

Pick one strong direction and implement it. Offer alternatives only if asked.
Do not blindly copy the bundled demo's colors, layout, brand, or language.

## 3. Build the finished website first

- Use semantic HTML, real content hierarchy, working navigation and CTAs.
  Existing framework conventions take priority. Plain HTML/CSS/JS is suitable
  for a standalone demo; do not add dependencies without a concrete need.
- Make all essential content usable without animation. For a static site,
  preserve content and navigation without JavaScript too. A transient pixel reveal
  must immediately clear on keyboard focus, direct interaction, reduced motion,
  or selection of the final-view control.
- Use intentional local SVG/CSS artwork, licensed assets, or user-provided
  media. Record downloaded asset sources and licenses. Do not use an image
  generation tool unless the user asks to create/edit images.
- Never silently publish, add tracking, submit forms, purchase assets, or
  connect services. Clearly identify local-only form simulations.
- Validate the completed composition at wide desktop, tablet, and narrow mobile
  sizes before adding the presentation layer.

## 4. Add the construction presentation

Read `references/construction-effect.md` before implementing animation.

- Begin with the **whole site** faded and fragmented, including typography,
  navigation, images, and section backgrounds. Use non-nested component groups.
  Pixel assembly is the main effect; soft blur is only a secondary transition.
- Reveal each group through actual square-tile masks in **either scroll
  direction**. The real text, image, and background must gain/lose pieces;
  square confetti over otherwise unchanged content is not enough.
- Fade and dissolve components **while still visible in an exit band**, not only
  after they have left the screen. Reverse scrolling should reassemble the same
  partially dissolved component smoothly from its current state.
- Keep the central reading area sharp after a short entry settling period
  (approximately 1.8–2.5 s). A partially exiting component can remain fragmented
  at the viewport edge; final-view and focus bypasses always clear it immediately.
- Fully offscreen groups rearm with a margin to prevent boundary flicker. Use a
  deterministic tile pattern and a bounded, matching-color pixel-particle pool.
- Use 2–3 small, anonymous bot mascots with bodies, eyes, and playful assembly
  gestures: carrying tiles, stacking pieces, hopping, or welding little sparks.
  Use at most two on mobile. No names, role labels, mouse arrows, click pointers,
  fake terminals, or long prerecorded cursor paths.
- Anchor bots and subtle assembly scans to the actual groups being revealed.
  Keep the overlay crisp above the blurred content. Use current DOM geometry,
  not coordinates tailored to a screenshot. Never hijack native scrolling.
- Put decoration in an `aria-hidden`, `pointer-events: none` overlay. Keep the
  real pointer, selection, focus order, and semantic content intact.
- Provide one compact control to immediately show the complete, sharp site and
  stop the effect, plus a way to reactivate it. No global progress percentage:
  this is a viewport-driven experience, not a fixed playback timeline.
- Reduced motion always shows the finished site without masks, pixels, blur, or bot animation,
  including if the preference changes mid-build. Suspend on hidden tabs and
  while a modal is open. Stop animation frames and CSS motion when work settles;
  restart only on scrolling, layout changes, or explicit reactivation.

## 5. Verify and refine

Read `references/quality-checklist.md` and verify it against the actual page.
Use the project's existing tests where available. Inspect screenshots in a
browser, not just source code. Fix hierarchy, spacing, awkward wraps, overflow,
and motion collisions before calling the design complete.

Report the implemented result, preview instructions, checks performed, and any
remaining limitations. Never imply a browser test was run if it was not.

## Included reference implementation

`demo/` is a dependency-free editorial studio example with local fonts and SVG
artwork. Read `demo/studio.js`, `demo/pixel-field.js`, and `demo/construction.css`
for bidirectional entry/exit, real DOM tile masks, bounded canvas fragments,
anonymous bot mascots, final-view controls, and reduced-motion handling. Reuse the mechanism
when appropriate, not the entire design by default.

See `README.md` for installation, example prompts, preview, and testing.
