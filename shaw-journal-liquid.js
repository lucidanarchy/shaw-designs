/* =========================================================
   SHAW JOURNAL - LIQUID DOT INDICATOR
   Observes existing home.js active class; no slider replacement.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const dots = Array.from(document.querySelectorAll(".shaw-nav-dot[data-index]"));
    if (dots.length < 2 || typeof gsap === "undefined") return;

    const group = dots[0].parentElement;
    if (!group || !dots.every(dot => dot.parentElement === group)) return;
    group.classList.add("shaw-journal-liquid-dots");

    const indicator = document.createElement("span");
    indicator.className = "shaw-journal-liquid-indicator";
    indicator.setAttribute("aria-hidden", "true");
    group.appendChild(indicator);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let currentIndex = Math.max(0, dots.findIndex(dot => dot.classList.contains("active")));
    let timeline = null;

    function center(index) {
        const dot = dots[index];
        return {
            x: dot.offsetLeft + dot.offsetWidth / 2,
            y: dot.offsetTop + dot.offsetHeight / 2
        };
    }

    function place(index) {
        const point = center(index);
        gsap.set(indicator, {
            x: point.x - 6,
            y: point.y - 6,
            width: 12,
            height: 12,
            scale: 1
        });
    }

    function animateTo(index) {
        if (index === currentIndex) return;
        if (timeline) timeline.kill();

        const from = center(currentIndex);
        const to = center(index);
        currentIndex = index;

        if (reducedMotion.matches) {
            place(index);
            return;
        }

        const direction = Math.sign(to.x - from.x) || 1;
        const distance = Math.abs(to.x - from.x);
        const stretch = Math.min(distance + 12, 42);
        const startLeft = from.x - 6;
        const endLeft = to.x - 6;

        timeline = gsap.timeline();
        timeline.to(indicator, {
            width: stretch,
            x: direction > 0 ? startLeft : startLeft - (stretch - 12),
            duration: 0.24,
            ease: "power2.out"
        });
        timeline.to(indicator, {
            width: 12,
            x: endLeft,
            y: to.y - 6,
            duration: 0.4,
            ease: "back.out(1.35)"
        });
    }

    place(currentIndex);

    // home.js changes .active on both timed and clicked transitions.
    const observer = new MutationObserver(() => {
        const next = dots.findIndex(dot => dot.classList.contains("active"));
        if (next >= 0) animateTo(next);
    });

    dots.forEach(dot => observer.observe(dot, {
        attributes: true,
        attributeFilter: ["class"]
    }));

    window.addEventListener("resize", () => {
        if (timeline) timeline.kill();
        place(currentIndex);
    });
});
