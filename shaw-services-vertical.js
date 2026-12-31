/* =========================================================
   SHAW DESIGNS - VERTICAL SERVICES NAVIGATION
   Connects to the existing horizontal ScrollTrigger only.
   No additional pin, transform, or independent scroll animation.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    const section = document.getElementById("gsapServicesSection");
    const track = document.getElementById("gsapServicesTrack");
    const pin = section?.querySelector(".gsap-pin-container");
    if (!section || !track || !pin) return;

    const cards = Array.from(track.querySelectorAll(".scrolly-card-item"));
    if (!cards.length) return;

    const nav = document.createElement("div");
    nav.className = "shaw-services-vertical";
    nav.innerHTML = `
        <div class="shaw-services-vertical-rail">
            <span class="shaw-services-vertical-line" aria-hidden="true"></span>
            <button type="button" class="shaw-services-vertical-thumb"
                role="slider" aria-label="Navigate services"
                aria-orientation="vertical" aria-valuemin="0"
                aria-valuemax="100" aria-valuenow="0"></button>
        </div>
        <span class="shaw-services-vertical-count" aria-live="off">01 / ${String(cards.length).padStart(2, "0")}</span>
    `;
    pin.appendChild(nav);

    const rail = nav.querySelector(".shaw-services-vertical-rail");
    const thumb = nav.querySelector(".shaw-services-vertical-thumb");
    const counter = nav.querySelector(".shaw-services-vertical-count");
    let dragging = false;
    let pointerId = null;
    let lastProgress = -1;
    let lastCount = -1;

    function findTrigger() {
        return ScrollTrigger.getAll().find(item =>
            item.trigger === section &&
            item.animation &&
            item.animation.targets().includes(track)
        );
    }

    function clamp(value) {
        return Math.max(0, Math.min(1, value));
    }

    function render(progress) {
        const value = clamp(progress);
        const radius = thumb.offsetHeight / 2;
        const travel = Math.max(0, rail.clientHeight - thumb.offsetHeight);
        thumb.style.top = `${radius + travel * value}px`;
        thumb.setAttribute("aria-valuenow", String(Math.round(value * 100)));
        lastProgress = value;

        const maxTravel = Math.max(0, track.scrollWidth - window.innerWidth + 50);
        const currentOffset = maxTravel * value;
        let closest = 0;
        let best = Infinity;

        cards.forEach((card, index) => {
            const offset = Math.min(maxTravel, Math.max(0, card.offsetLeft - cards[0].offsetLeft));
            const difference = Math.abs(currentOffset - offset);
            if (difference < best) {
                best = difference;
                closest = index;
            }
        });

        if (value >= 0.995) closest = cards.length - 1;
        if (closest !== lastCount) {
            counter.textContent = `${String(closest + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
            lastCount = closest;
        }
    }

    function seek(progress) {
        const trigger = findTrigger();
        if (!trigger) return;
        const value = clamp(progress);
        const destination = trigger.start + (trigger.end - trigger.start) * value;
        render(value);

        if (window.lenis) {
            window.lenis.scrollTo(destination, { immediate: true, force: true });
        } else {
            window.scrollTo(0, destination);
        }
        ScrollTrigger.update();
    }

    function pointerProgress(event) {
        const rect = rail.getBoundingClientRect();
        const radius = thumb.offsetHeight / 2;
        return (event.clientY - rect.top - radius) /
            Math.max(1, rect.height - thumb.offsetHeight);
    }

    rail.addEventListener("pointerdown", event => {
        if (window.innerWidth < 576 || event.button !== 0 || !findTrigger()) return;
        dragging = true;
        pointerId = event.pointerId;
        rail.setPointerCapture(pointerId);
        seek(pointerProgress(event));
        event.preventDefault();
    });

    rail.addEventListener("pointermove", event => {
        if (dragging && event.pointerId === pointerId) {
            seek(pointerProgress(event));
        }
    });

    function endDrag(event) {
        if (event.pointerId !== pointerId) return;
        dragging = false;
        pointerId = null;
    }

    rail.addEventListener("pointerup", endDrag);
    rail.addEventListener("pointercancel", endDrag);
    rail.addEventListener("lostpointercapture", () => {
        dragging = false;
        pointerId = null;
    });

    thumb.addEventListener("keydown", event => {
        const keys = ["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const trigger = findTrigger();
        if (!trigger) return;
        let progress = trigger.progress;
        if (event.key === "ArrowUp") progress -= 0.025;
        if (event.key === "ArrowDown") progress += 0.025;
        if (event.key === "PageUp") progress -= 0.1;
        if (event.key === "PageDown") progress += 0.1;
        if (event.key === "Home") progress = 0;
        if (event.key === "End") progress = 1;
        seek(progress);
    });

    // Keep in sync with the original ScrollTrigger, including Lenis smoothing.
    gsap.ticker.add(() => {
        if (dragging) return;
        const trigger = findTrigger();
        if (!trigger || window.innerWidth < 576) {
            nav.hidden = true;
            return;
        }
        nav.hidden = false;
        if (Math.abs(trigger.progress - lastProgress) > 0.0001) {
            render(trigger.progress);
        }
    });

    render(0);
});
