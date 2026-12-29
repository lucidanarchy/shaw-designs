/* =========================================================
   SHAW DESIGNS - SERVICES COUNTER + SKIP NAVIGATION
   Reads the existing pinned ScrollTrigger; creates no new pin.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const section = document.getElementById("gsapServicesSection");
    const track = document.getElementById("gsapServicesTrack");
    if (!section || !track || typeof ScrollTrigger === "undefined") return;

    const cards = Array.from(track.querySelectorAll(".scrolly-card-item"));
    const pinContainer = section.querySelector(".gsap-pin-container");
    if (!pinContainer || !cards.length) return;

    const controls = document.createElement("div");
    controls.className = "shaw-services-skip";
    controls.innerHTML = `
        <span class="shaw-services-skip-count" aria-label="Current service">01 / ${String(cards.length).padStart(2, "0")}</span>
        <button type="button" class="shaw-services-skip-button">[ SKIP TO END &rarr; ]</button>
    `;
    pinContainer.appendChild(controls);

    const count = controls.querySelector(".shaw-services-skip-count");
    const button = controls.querySelector(".shaw-services-skip-button");
    let trigger = null;
    let atEnd = false;
    let fallbackTween = null;
    let lastLabel = "";

    function findTrigger() {
        return ScrollTrigger.getAll().find(item =>
            item.trigger === section &&
            item.animation &&
            item.animation.targets().includes(track)
        );
    }

    function update() {
        // The existing home.js sets this trigger up inside gsap.matchMedia().
        trigger = findTrigger();
        if (!trigger || window.innerWidth < 576) {
            controls.hidden = true;
            return;
        }
        controls.hidden = false;

        const progress = Math.max(0, Math.min(1, trigger.progress));
        const maxTravel = Math.max(0, track.scrollWidth - window.innerWidth + 50);
        const travelled = progress * maxTravel;
        let index = 0;
        let smallestDifference = Infinity;

        cards.forEach((card, i) => {
            const offset = Math.min(maxTravel, Math.max(0, card.offsetLeft - cards[0].offsetLeft));
            const difference = Math.abs(travelled - offset);
            if (difference < smallestDifference) {
                smallestDifference = difference;
                index = i;
            }
        });

        if (progress >= 0.995) index = cards.length - 1;
        const label = `${String(index + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
        if (label !== lastLabel) {
            count.textContent = label;
            lastLabel = label;
        }

        atEnd = progress >= 0.995;
        button.innerHTML = atEnd ? "[ &larr; BACK TO START ]" : "[ SKIP TO END &rarr; ]";
    }

    button.addEventListener("click", () => {
        trigger = findTrigger();
        if (!trigger) return;

        const destination = atEnd ? trigger.start : trigger.end;
        if (fallbackTween) fallbackTween.kill();

        if (window.lenis) {
            window.lenis.scrollTo(destination, { duration: 1.1 });
        } else {
            const scroll = { y: window.scrollY };
            fallbackTween = gsap.to(scroll, {
                y: destination,
                duration: 1.1,
                ease: "power2.inOut",
                onUpdate: () => window.scrollTo(0, scroll.y)
            });
        }
    });

    // Listen to the original trigger's updates without altering its callbacks.
    // A lightweight ticker keeps the counter in sync with Lenis and scrub smoothing.
    gsap.ticker.add(update);
    update();
});
