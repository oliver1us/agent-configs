# Web Bot Studio

A reusable OpenCode skill for distinctive websites whose components fade in,
assemble from pixel tiles, and dissolve while scrolling in either direction.
Anonymous little builder bots playfully
assemble the page. The effect is explicitly a visual simulation, not real
multi-agent execution.

## Use in this repository

Start OpenCode from the repository root. Its `opencode.json` registers `./skills`.
Invoke the skill in your prompt, for example:

```text
@web-bot-studio Design a boutique hotel website in Spanish, with a warm
Mediterranean editorial direction, scroll-driven pixel appearance/disappearance, and small
anonymous builder bots rather than mouse cursors.
```

```text
@web-bot-studio Redesign this product landing page using the existing stack.
Choose an original art direction. Rebuild sections when I scroll back up too,
and include a control to see the entire website without effects.
```

OpenCode reloads skill/config changes automatically; use `/reload` if needed.
Explicit relative skill sources resolve from the active working directory, so
launch from the root for this configuration.

## Use in another project

Copy this entire folder into `.opencode/skills/web-bot-studio/` in the target
project. For user-wide discovery, copy it into
`~/.config/opencode/skills/web-bot-studio/` instead. No MCP or API key is needed.
Do not install duplicate copies with the same skill ID unless overriding one
intentionally. Follow the target repository's ignore/versioning policy.

## Preview the included demo

Open `demo/index.html` directly in a browser. Fonts, artwork, styles, and scripts
are local; no build, package install, external API, or runtime network is required.

Alternatively, from the repository root:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory skills/web-bot-studio/demo
```

Visit `http://localhost:8765`.

The fictional **formá** studio demonstrates:

- Warm editorial typography, custom SVG artwork, responsive project cards.
- The whole site begins faded and fragmented. Real text, images, and backgrounds
  assemble through square-tile masks, not just a confetti overlay or blur.
- Components also fade and visibly dissolve into pixels in an onscreen exit band.
  Reverse scrolling reassembles the current tiles without resetting the component.
- Three anonymous SVG bot mascots (two on mobile) carrying and placing tiles,
  with hopping, blinking, and small assembly sparks. No names or mouse pointers.
- Entry plus scroll travel drives each reveal. The central reading area clears
  when scrolling stops; edge components may stay partially dissolved. Fully
  offscreen groups rearm so returning produces another construction reveal.
- Matching-color canvas fragments converge or disperse, with bounded particle
  counts, mask caches, and short tails. Blur is only a supporting transition.
- A compact switch for immediate sharp, effect-free viewing and reactivation.
- Reduced-motion support (no masks, pixels, blur, or bots), hidden-tab/modal suspension, immediate
  reveal on keyboard focus or direct interaction, and useful no-JavaScript content.
- Accessible case-study dialogs. No forms, analytics, backend, or data collection.
- A `mailto:` contact link using a reserved fictional example domain. Replace it
  with a real address before deploying; this is not a production contact channel.

The Spanish page content is illustrative; the skill itself follows the language
and art direction requested for each new project.

## Verify the demo

Optional browser checks use Python Playwright (test dependency only):

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 skills/web-bot-studio/tests/check_demo.py
```

The checks open the local file, test mobile/desktop layout, bidirectional scroll
re-entry, visible pixel exits in both directions, actual content masks, pixel
cleanup, effect switching, keyboard dialogs, reduced motion,
no-JavaScript content, and offline resources. They are
not a substitute for a manual screen-reader or full accessibility audit. The
requested transient masking/fading intentionally reduces legibility during assembly;
the final-view switch and reduced-motion mode avoid it entirely.

## Assets

`demo/assets/` contains original SVG illustrations and locally bundled Google
Fonts under the SIL Open Font License. See `demo/assets/SOURCES.md` and the
included license files. The demo deliberately uses no stock photography.
