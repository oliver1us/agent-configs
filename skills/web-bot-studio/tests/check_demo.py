"""Optional Playwright checks for scroll construction; viewing needs no dependencies."""

from pathlib import Path

from playwright.sync_api import expect, sync_playwright


DEMO = (Path(__file__).resolve().parents[1] / "demo" / "index.html").as_uri()


def assert_no_overflow(page):
    assert page.evaluate(
        "document.documentElement.scrollWidth <= document.documentElement.clientWidth"
    ), "The page overflows horizontally"
    assert page.locator(".character").evaluate(
        "el => el.scrollWidth <= el.clientWidth + 1"
    ), "The headline overflows its container"


def scroll_to(page, y):
    # Explicitly deliver the scroll notification under the frozen test clock;
    # native compositor event delivery otherwise depends on wall-clock timing.
    page.evaluate("""y => {
      window.scrollTo({top: y, behavior: 'instant'});
      window.dispatchEvent(new Event('scroll'));
    }""", y)
    page.clock.run_for(100)


def install_clock(page):
    page.clock.install()
    # Do not let CPU/network delays advance animation assertions in real time.
    page.clock.pause_at(page.evaluate("Date.now()") + 100)


def settled(page):
    page.clock.run_for(3000)
    expect(page.locator("body")).to_have_attribute("data-build-state", "ready")
    expect(page.locator(".construction-overlay")).to_be_hidden()
    assert page.evaluate("window.pendingConstructionFrames.size") == 0
    assert page.evaluate("document.getAnimations().length") == 0


def check_construction(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    errors, failed, remote = [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: failed.append(request.url))
    page.on("request", lambda request: remote.append(request.url) if request.url.startswith(("http:", "https:")) else None)
    install_clock(page)
    page.add_init_script("""(() => {
      const request = window.requestAnimationFrame.bind(window);
      const cancel = window.cancelAnimationFrame.bind(window);
      window.pendingConstructionFrames = new Set();
      window.requestAnimationFrame = callback => {
        const id = request(time => {
          window.pendingConstructionFrames.delete(id);
          callback(time);
        });
        window.pendingConstructionFrames.add(id);
        return id;
      };
      window.cancelAnimationFrame = id => {
        window.pendingConstructionFrames.delete(id);
        cancel(id);
      };
    })();""")
    page.goto(DEMO)
    page.evaluate("document.fonts.ready")
    page.clock.run_for(300)
    expect(page.locator("body")).to_have_attribute("data-build-state", "building")
    expect(page.locator(".builder-bot.visible")).to_have_count(3)
    assert page.locator(".construction-overlay").get_attribute("aria-hidden") == "true"
    assert page.locator(".construction-overlay").evaluate("el => getComputedStyle(el).pointerEvents") == "none"
    assert page.locator(".bot-cursor, .bot-label").count() == 0
    for name in ["navigation", "intro", "type", "art", "detail", "noma", "contact", "footer"]:
        assert page.locator(f"[data-build='{name}']").evaluate(
            "el => parseFloat(getComputedStyle(el).opacity) < 1 && getComputedStyle(el).filter !== 'none'"
        ), f"{name} was not initially faded and blurred"

    page.clock.run_for(350)
    assert page.locator("h1").evaluate("el => getComputedStyle(el).maskImage.includes('data:image/svg+xml')")
    assert int(page.locator("h1").get_attribute("data-pixel-cells")) > 30
    assert int(page.locator(".pixel-field").get_attribute("data-particles")) > 0
    assert page.locator(".pixel-field").evaluate("""canvas => {
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      return data.some((value, index) => index % 4 === 3 && value > 0);
    }""")

    # A scroll stop settles the reading area; no idle rAF/CSS/particle loop.
    settled(page)
    expect(page.locator("[data-build='type']")).to_have_attribute("data-assembly", "built")
    assert page.locator("[data-build='type']").evaluate("el => getComputedStyle(el).filter") == "none"
    assert page.locator("[data-build='type']").evaluate("el => getComputedStyle(el).maskImage") == "none"
    expect(page.locator("[data-build='noma']")).to_have_attribute("data-assembly", "waiting")

    scroll_to(page, 900)
    expect(page.locator("[data-build='noma']")).to_have_attribute("data-assembly", "building")
    expect(page.locator("[data-build='type']")).to_have_attribute("data-assembly", "waiting")
    scroll_to(page, 1100)
    opacity = page.locator("[data-build='noma']").evaluate("el => Number(getComputedStyle(el).opacity)")
    scroll_to(page, 900)
    assert page.locator("[data-build='noma']").evaluate("el => Number(getComputedStyle(el).opacity)") >= opacity
    settled(page)
    count = int(page.locator("[data-build='noma']").get_attribute("data-assembly-count"))

    scroll_to(page, 2000)
    expect(page.locator("[data-build='noma']")).to_have_attribute("data-assembly", "waiting")
    settled(page)
    scroll_to(page, 900)
    expect(page.locator("body")).to_have_attribute("data-build-direction", "up")
    expect(page.locator("[data-build='noma']")).to_have_attribute("data-assembly", "building")
    assert int(page.locator("[data-build='noma']").get_attribute("data-assembly-count")) > count
    settled(page)

    # Going back to the opening is another construction, not a one-shot reveal.
    scroll_to(page, 0)
    expect(page.locator("[data-build='type']")).to_have_attribute("data-assembly", "building")
    page.get_by_role("navigation").get_by_role("link", name="Proyectos").focus()
    expect(page.locator("[data-build='navigation']")).to_have_attribute("data-assembly", "built")
    assert page.locator("[data-build='navigation']").evaluate("el => getComputedStyle(el).filter") == "none"
    settled(page)

    # Mode switching keeps the same focused button and does not duplicate bots.
    page.get_by_role("button", name="Ver sin efecto").click()
    expect(page.locator("body")).to_have_attribute("data-build-state", "complete")
    page.evaluate("window.originalToggle = document.querySelector('#construction-toggle')")
    for _ in range(3):
        page.get_by_role("button", name="Activar efecto").click()
        page.clock.run_for(350)
        assert page.evaluate("document.activeElement === window.originalToggle")
        page.get_by_role("button", name="Ver sin efecto").click()
        expect(page.locator(".builder-bot")).to_have_count(3)
        assert page.evaluate("window.pendingConstructionFrames.size") == 0
        assert page.locator("[data-build]").evaluate_all(
            "els => els.every(el => getComputedStyle(el).filter === 'none' && getComputedStyle(el).opacity === '1' && getComputedStyle(el).maskImage === 'none')"
        )
        assert page.locator(".pixel-field").get_attribute("data-particles") == "0"
    scroll_to(page, 1500)
    expect(page.locator("body")).to_have_attribute("data-build-state", "complete")
    assert page.evaluate("window.pendingConstructionFrames.size") == 0

    # Simulated hidden tabs suspend elapsed time and never re-enable effect-off mode.
    page.get_by_role("button", name="Activar efecto").click()
    page.clock.run_for(300)
    page.evaluate("""() => {
      window.testHidden = true;
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.testHidden });
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    expect(page.locator("body")).to_have_attribute("data-build-state", "suspended")
    before = page.locator("[data-build='approach']").get_attribute("style")
    page.clock.run_for(4000)
    assert page.locator("[data-build='approach']").get_attribute("style") == before
    assert page.evaluate("window.pendingConstructionFrames.size") == 0
    page.evaluate("window.testHidden = false; document.dispatchEvent(new Event('visibilitychange'))")
    page.clock.run_for(50)
    expect(page.locator("body")).to_have_attribute("data-build-state", "building")
    page.get_by_role("button", name="Ver sin efecto").click()
    page.evaluate("""window.testHidden = true; document.dispatchEvent(new Event('visibilitychange'));
      window.testHidden = false; document.dispatchEvent(new Event('visibilitychange'));""")
    expect(page.locator("body")).to_have_attribute("data-build-state", "complete")

    page.get_by_role("button", name="Activar efecto").click()
    page.clock.run_for(300)
    page.emulate_media(reduced_motion="reduce")
    expect(page.locator("body")).to_have_attribute("data-build-state", "complete")
    expect(page.locator("#build-status")).to_contain_text("Movimiento reducido")
    page.get_by_role("button", name="Sin movimiento").click()
    expect(page.locator("body")).to_have_attribute("data-build-state", "complete")
    expect(page.locator(".construction-overlay")).to_be_hidden()
    assert page.evaluate("window.pendingConstructionFrames.size") == 0
    page.emulate_media(reduced_motion="no-preference")

    # Keyboard dialogs suspend construction and return focus on closing.
    scroll_to(page, 900)
    page.get_by_role("button", name="Activar efecto").click()
    page.clock.run_for(250)
    for brand in ["Casa Noma", "OFFGRID"]:
        link = page.get_by_role("link", name=f"Ver el concepto de {brand}")
        link.focus()
        page.keyboard.press("Enter")
        expect(page.get_by_role("dialog")).to_be_visible()
        expect(page.get_by_role("dialog").get_by_role("heading")).to_have_text(brand)
        expect(page.locator("body")).to_have_attribute("data-build-state", "suspended")
        assert page.evaluate("window.pendingConstructionFrames.size") == 0
        page.keyboard.press("Escape")
        expect(page.get_by_role("dialog")).not_to_be_visible()
        expect(link).to_be_focused()
        expect(page.locator("body")).not_to_have_attribute("data-build-state", "suspended")
        page.clock.run_for(100)
    settled(page)

    # Resize and native scrolling keep the characters onscreen, including 320px.
    for width in [1440, 768, 390, 320]:
        page.get_by_role("button", name="Ver sin efecto").click()
        page.set_viewport_size({"width": width, "height": 900})
        scroll_to(page, 0)
        assert_no_overflow(page)
        page.get_by_role("button", name="Activar efecto").click()
        page.clock.run_for(500)
        if width <= 600:
            expect(page.locator(".builder-bot.visible")).to_have_count(2)
        assert page.locator(".builder-bot.visible").evaluate_all("""bots => bots.every(bot => {
          const r = bot.getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
        })""")
        settled(page)
        assert_no_overflow(page)

    assert not errors, errors
    assert not failed, failed
    assert not remote, remote
    context.close()
    print("PASS: real DOM pixel masks, canvas fragments, down/up re-entry, settling, focus bypass, mode switching, simulated visibility, reduced motion, dialogs, layout, bot bounds, no idle animation, local resources")


def check_pixel_exits(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    install_clock(page)
    page.goto(DEMO)
    page.evaluate("document.fonts.ready")
    page.clock.run_for(3500)
    title = page.locator("h1")
    expect(title).to_have_attribute("data-assembly", "built")

    # Fade and break the still-visible title into tiles on an upward viewport exit.
    exit_y = title.evaluate("el => { const r = el.getBoundingClientRect(); return scrollY + r.bottom - r.height * .4; }")
    scroll_to(page, exit_y)
    expect(title).to_have_attribute("data-assembly", "dissolving")
    page.clock.run_for(250)
    assert title.evaluate("el => { const r = el.getBoundingClientRect(); return r.top < 0 && r.bottom > 0; }")
    assert 0 < int(title.get_attribute("data-pixel-step")) < 28
    assert title.evaluate("el => Number(getComputedStyle(el).opacity) < 1 && getComputedStyle(el).maskImage.includes('data:image/svg+xml')")
    count = int(title.get_attribute("data-assembly-count"))

    # Reverse before leaving entirely: restore current coverage, not a zero reset.
    coverage = int(title.get_attribute("data-pixel-step"))
    scroll_to(page, 0)
    expect(title).to_have_attribute("data-assembly", "building")
    assert int(title.get_attribute("data-pixel-step")) >= coverage
    assert int(title.get_attribute("data-assembly-count")) > count
    page.clock.run_for(2800)
    expect(title).to_have_attribute("data-assembly", "built")
    assert title.evaluate("el => getComputedStyle(el).maskImage") == "none"

    scroll_to(page, 900)
    page.clock.run_for(3000)
    project = page.locator("[data-build='noma']")
    expect(project).to_have_attribute("data-assembly", "built")
    # Scrolling up now dissolves the project into the bottom viewport edge.
    bottom_exit = project.evaluate("""el => {
      const r = el.getBoundingClientRect();
      const floor = document.querySelector('.construction-dock').getBoundingClientRect().top - 10;
      return scrollY + r.top - floor + r.height * .35;
    }""")
    scroll_to(page, bottom_exit)
    expect(page.locator("body")).to_have_attribute("data-build-direction", "up")
    expect(project).to_have_attribute("data-assembly", "dissolving")
    page.clock.run_for(250)
    assert project.evaluate("el => { const r = el.getBoundingClientRect(); return r.top > 0 && r.top < innerHeight && r.bottom > innerHeight - 100; }")
    assert 0 < int(project.get_attribute("data-pixel-step")) < 28
    assert project.evaluate("el => getComputedStyle(el).maskImage.includes('data:image/svg+xml')")
    scroll_to(page, 900)
    page.clock.run_for(2800)
    expect(project).to_have_attribute("data-assembly", "built")
    assert project.evaluate("el => getComputedStyle(el).maskImage") == "none"
    page.get_by_role("button", name="Ver sin efecto").click()
    assert page.locator(".pixel-field").get_attribute("data-particles") == "0"
    context.close()
    print("PASS: onscreen pixel dissolution at both edges, opacity fading, smooth partial reversal, component-mask cleanup")


def check_fallbacks(browser):
    context = browser.new_context(java_script_enabled=False, viewport={"width": 320, "height": 800})
    page = context.new_page()
    page.goto(DEMO)
    expect(page.get_by_role("heading", level=1)).to_be_visible()
    expect(page.locator(".construction-dock")).to_be_hidden()
    assert page.locator("h1").evaluate("el => getComputedStyle(el).filter") == "none"
    page.get_by_role("link", name="Ver el concepto de Casa Noma").click()
    assert page.url.endswith("#case-noma")
    expect(page.locator("#case-noma")).to_be_visible()
    assert_no_overflow(page)
    context.close()

    context = browser.new_context(offline=True, reduced_motion="reduce")
    page = context.new_page()
    page.goto(DEMO)
    expect(page.locator("body")).to_have_attribute("data-build-state", "complete")
    expect(page.locator(".construction-overlay")).to_be_hidden()
    page.evaluate("document.fonts.ready")
    assert page.evaluate("[...document.images].every(img => img.complete && img.naturalWidth > 0)")
    assert page.evaluate("document.fonts.check('600 24px Bricolage') && document.fonts.check('400 16px \"DM Sans\"')")
    assert page.locator("[data-build]").evaluate_all(
        "els => els.every(el => getComputedStyle(el).filter === 'none' && getComputedStyle(el).opacity === '1' && getComputedStyle(el).maskImage === 'none')"
    )
    context.close()
    print("PASS: no-JavaScript sharp content/navigation, reduced-motion startup, offline fonts/artwork")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        try:
            check_construction(browser)
            check_pixel_exits(browser)
            check_fallbacks(browser)
        finally:
            browser.close()
