# Scroll-driven construction contract

## Separate three layers

1. **Page:** complete semantic content, real navigation, and normal document flow.
2. **Reveal groups:** non-nested components covering the whole site, with real
   square-tile masks, fading, and a little supporting blur. No replacement skeleton.
3. **Overlay:** sharp anonymous bot characters, matching-color pixel fragments, a subtle
   assembly scan, and a compact effect switch outside all filtered elements.

This is a visual simulation, not AI execution, network loading, or source editing.
Never delay actual resource loading, interactions, or application state for it.

## Bidirectional entry and settling

Use per-group `waiting`, `building`, `built`, `dissolving`, and `fragmented`
states. On initial load, start the entire site faded and tiled, then assemble the groups in view.
Include navigation, text, artwork, backgrounds, and the footer, not just images.

When a group enters from the bottom **or the top**, assemble its actual content
through square tiles, fading toward full opacity. A small blur (about 0–3 px)
can soften the transition, but it is not the main effect. Use a seeded tile
pattern, staged cell alpha, and a quantized, bounded mask cache. A CSS SVG mask
can tile the original DOM without duplicating content or rasterizing user data.
Extend the mask beyond the element if designed details overflow its box.

Use a short entry stagger, not a prerecorded page-wide film. Combine scroll
travel with 1.8–2.5 seconds of settling so the central reading area becomes sharp
when scrolling stops. As a component crosses an **onscreen exit band**, decrease
its coverage and opacity so it visibly breaks apart before leaving. Reverse
scrolling should reconstruct the same pattern from current coverage, not blink
or reset to zero. Edge components may remain partly dissolved while central
content stays readable. Fully offscreen groups rearm with a margin (e.g. 72 px).

Loose pixel particles complement, but never replace, masks on the real content.
Use a capped pool (e.g. 180 desktop / 100 mobile), colors tied to the component,
square raster drawing, and short lifetimes. Incoming fragments converge; outgoing
fragments disperse. Anchor them in document coordinates so they follow scrolling.
No flashes or strobing. Stop drawing when the last fragment expires.

Keep layout dimensions stable. Measure DOM anchors, not screenshot coordinates.
If a reveal uses translation, subtract that translation from measured geometry so
the effect cannot trigger itself. Batch geometry reads before writes, refresh on
scroll/resize/font/layout changes, and cache between updates. Do not scroll for
the visitor or override touch, wheel, keyboard, or native anchor navigation.

Use one animation-frame loop only while groups are actively assembling or an
event needs one update. Stop it when settled, disabled, hidden, or modal-covered.
Stop CSS bot animations too. Reactivate on relevant events, not a polling timer.

## Bots as playful builders

Use two or three small SVG/CSS mascots, not cursors. Give them compact bodies,
eyes, and physical gestures such as carrying and placing cubes. Hopping,
blinking, reaching, falling tiles, and tiny sparks should relate to the groups
being revealed. No personal names, role badges, mouse silhouettes, fake clicks,
or task logs. Keep them crisp above the blur; anchor them near the reveal front.
Clamp them inside the viewport and above the effect switch. Hide them when no
visible group is assembling. Use at most two on mobile and avoid swarming text.

## Accessibility, controls, and recovery

- Keep the overlay `aria-hidden` and `pointer-events: none`. Keep the native
  pointer and content semantics. Never hide actual content from screen readers.
- Provide a clearly labeled, always-sharp switch to instantly show the complete
  site and stop all motion. The same stable button can reactivate the effect.
  No fixed playback percentage, mandatory wait, or task-monitor toolbar.
- Temporarily masked/blurred copy is intentional, not permanently accessible contrast.
  Immediately clear any group receiving keyboard focus or direct interaction.
  Verify normal contrast in the sharp final view; do not claim the blurred state
  passes a full accessibility audit.
- `prefers-reduced-motion: reduce`: finished content with no mask, pixels, blur,
  fade, lift, smooth scrolling, or bots. Honor it at load and if changed mid-build. Explicit
  reactivation must not override the preference.
- Suspend the animation clock and CSS motion on hidden tabs and open modals.
  Account for multiple suspension reasons; closing a modal must not resume a
  still-hidden page. Never re-enable an effect the user turned off.
- Keep native modal keyboard behavior and focus restoration. The effect switch
  must not trap focus. Announce only mode changes, not every assembly frame.
- The main page remains useful without JavaScript. On initialization/render
  failure, remove construction styles and expose the finished site immediately.
- Clean up frames, observers, and listeners on unmount in SPAs. A standalone
  document may retain its event listeners for its lifetime.

## Mobile

Keep the switch compact and above safe-area insets, with bottom document space
so no content is permanently obscured. Test 320 px width, zoom, fast scrolls,
reverse scrolls, and scroll stops with partially visible sections.
