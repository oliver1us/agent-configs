# Delivery checklist

## Visual

- Clear hierarchy, distinctive art direction, readable copy, and consistent tokens.
- Inspect actual screenshots at approximately 1440, 768, 390, and 320 CSS pixels.
- No horizontal overflow, cropped headings, broken assets, or accidental overlaps.
- Font loading and artwork dimensions do not cause a disruptive layout shift.
- The final composition stands on its own without bot effects.

## Interaction

- Navigation and every advertised CTA do something useful; no empty `href="#"`.
- Modals open/close with keyboard support and restore focus. Forms, if included,
  validate accessibly and state clearly whether anything is actually submitted.
- Actual components gain/lose square tiles, not just decorative confetti. Verify
  appearance, fade, and pixel dissolution in the rendered page.
- Groups assemble on entry and visibly dissolve in an onscreen exit band in
  both scroll directions. Fully offscreen groups rearm with a margin.
- Stopping lets central reading-area groups finish. Edge components can remain
  partly fragmented. Reversing rematerializes their current pattern without a
  blink, blank reset, or discontinuity. Immediate final-view remains available.
- Repeated effect switching/re-entry does not duplicate bots, listeners, timers,
  DOM nodes, or lose the focused control.
- Anonymous builder mascots carry/place pieces; there are no names or cursors.
- Bots follow real groups after scroll/resize and remain within the viewport.
- The compact switch never blocks input elsewhere. Real text is selectable.

## Accessibility

- Correct document language, landmarks, heading order, and a skip link.
- Visible keyboard focus and sufficient contrast in the sharp final view (WCAG
  AA: 4.5:1 normal text, 3:1 large text and meaningful UI graphics). Check
  interactive states too. Do not misrepresent intentional transient blur as
  accessible contrast; provide immediate, sharp final-view and focus bypasses.
- Decorative art/bots are ignored by screen readers; meaningful images have
  useful alternatives. Color is not the only role/state indicator.
- Reduced-motion mode starts sharp and stays still, even after reactivation.
- Dynamic motion preference, effect-off mode, and hidden-tab/modal handling work.
- Content/navigation remain useful without JavaScript; do not make false claims
  about JS-dependent enhancements working without it.

## Technical and honesty

- No console errors, missing resources, unnecessary dependencies, or network calls
  in an advertised offline demo. Asset sources/licenses are recorded.
- Mask caches and particle counts are bounded. Final-view, reduced-motion, and
  focus bypasses remove masks too, not just blur/opacity.
- No animation frames, canvas drawing, or CSS bot animation after settling and
  the short pixel tail, when disabled, or while hidden/modal-covered. Scrolling
  can restart assembly/dissolution when enabled.
- Fictional brands, work, status messages, and local-only actions are disclosed.
- No invented real-agent execution, telemetry, testimonials, or business metrics.
- List what was actually checked and what still needs a production integration.
