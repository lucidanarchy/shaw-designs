/* =========================================================
   SHAW DESIGNS - SERVICES PREVIOUS / NEXT NAVIGATION
   Add-on only: does not create or replace a ScrollTrigger.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const section = document.getElementById("gsapServicesSection");
    const track = document.getElementById("gsapServicesTrack");
    if (!section || !track || typeof ScrollTrigger === "undefined") return;

    const cards = Array.from(track.querySelectorAll(".scrolly-card-item"));
    if (cards.length < 2) return;

    const controls = document.createElement("nav");
    controls.className = "shaw-services-nav";
    controls.setAttribute("aria-label", "Service card navigation");
    controls.innerHTML = `
        <span class="shaw-services-nav-count" aria-live="off">01 / ${String(cards.length).padStart(2, "0")}</span>
        <button type="button" class="shaw-services-nav-prev" aria-label="Previous service">&#8592;</button>
        <button type="button" class="shaw-services-nav-next" aria-label="Next service">&#8594;</button>
    `;

    const pinContainer = section.querySelector(".gsap-pin-container");
    if (!pinContainer) return;
    pinContainer.appendChild(controls);

    const prev = controls.querySelector(".shaw-services-nav-prev");
    const next = controls.querySelector(".shaw-services-nav-next");
    const count = controls.querySelector(".shaw-services-nav-count");
    let activeIndex = 0;
    let currentTrigger = null;
    let navigationTween = null;

    function getTrigger() {
        return ScrollTrigger.getAll().find(trigger =>
            trigger.trigger === section &&
            trigger.animation &&
            trigger.animation.targets().includes(track)
        );
    }

    function cardProgress(index) {
        const trigger = currentTrigger;
        if (!trigger) return 0;
        const distance = Math.abs(Number(gsap.getProperty(track, "x")) || 0);
        const total = Math.max(1, track.scrollWidth - window.innerWidth + 50);
        // Position each card's left edge in the visible track.
        const offset = cards[index].offsetLeft - cards[0].offsetLeft;
        return Math.min(1, Math.max(0, offset / total));
    }

    function update() {
        currentTrigger = getTrigger();
        if (!currentTrigger) {
            controls.hidden = true;
            return;
        }
        controls.hidden = false;
        const progress = currentTrigger.progress;
        const total = Math.max(1, track.scrollWidth - window.innerWidth + 50);
        const position = progress * total;
        let nearest = 0;
        let best = Infinity;
        cards.forEach((card, index) => {
            const offset = Math.min(total, Math.max(0, card.offsetLeft - cards[0].offsetLeft));
            const difference = Math.abs(position - offset);
            if (difference < best) {
                best = difference;
                nearest = index;
            }
        });
        activeIndex = nearest;
        count.textContent = `${String(nearest + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
        prev.disabled = nearest === 0;
        next.disabled = nearest === cards.length - 1;
    }

    function goTo(index) {
        currentTrigger = getTrigger();
        if (!currentTrigger) return;
        const total = Math.max(1, track.scrollWidth - window.innerWidth + 50);
        const offset = Math.min(total, Math.max(0, cards[index].offsetLeft - cards[0].offsetLeft));
        const destination = currentTrigger.start +
            (currentTrigger.end - currentTrigger.start) * offset / total;

        if (navigationTween) navigationTween.kill();
        if (window.lenis) {
            window.lenis.scrollTo(destination, { duration: 0.8 });
        } else {
            const position = { y: window.scrollY };
            navigationTween = gsap.to(position, {
                y: destination,
                duration: 0.8,
                ease: "power2.inOut",
                onUpdate: () => window.scrollTo(0, position.y)
            });
        }
    }

    prev.addEventListener("click", () => goTo(Math.max(0, activeIndex - 1)));
    next.addEventListener("click", () => goTo(Math.min(cards.length - 1, activeIndex + 1)));

    // Read the original ScrollTrigger; never create a competing one.
    gsap.ticker.add(update);
    window.addEventListener("resize", update);
    update();
});
