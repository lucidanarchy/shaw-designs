/* =========================================================
   SHAW DESIGNS - GSAP-LINKED SERVICES SLIDER
   Uses the existing home.js ScrollTrigger; creates no new pin.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    const section = document.getElementById("gsapServicesSection");
    const track = document.getElementById("gsapServicesTrack");
    const pin = section?.querySelector(".gsap-pin-container");
    if (!section || !track || !pin) return;

    const slider = document.createElement("div");
    slider.className = "shaw-services-slider";
    slider.setAttribute("role", "group");
    slider.setAttribute("aria-label", "Services navigation");
    slider.innerHTML = `
        <div class="shaw-services-slider-track">
            <button type="button" class="shaw-services-slider-thumb"
                aria-label="Navigate services" aria-valuemin="0"
                aria-valuemax="100" aria-valuenow="0" role="slider"
                tabindex="0"></button>
        </div>
    `;
    pin.appendChild(slider);

    const line = slider.querySelector(".shaw-services-slider-track");
    const thumb = slider.querySelector(".shaw-services-slider-thumb");
    let dragging = false;
    let pointerId = null;
    let trigger = null;
    let lastProgress = -1;

    function findTrigger() {
        return ScrollTrigger.getAll().find(item =>
            item.trigger === section &&
            item.animation &&
            item.animation.targets().includes(track)
        );
    }

    function render(progress) {
        const value = Math.max(0, Math.min(1, progress));
        const half = thumb.offsetWidth / 2;
        const travel = Math.max(0, line.clientWidth - thumb.offsetWidth);
        thumb.style.left = `${half + value * travel}px`;
        thumb.setAttribute("aria-valuenow", String(Math.round(value * 100)));
        lastProgress = value;
    }

    function seek(progress) {
        trigger = findTrigger();
        if (!trigger) return;
        const clamped = Math.max(0, Math.min(1, progress));
        const destination = trigger.start + (trigger.end - trigger.start) * clamped;
        render(clamped);
        // Lenis immediate positioning avoids competing easing while dragging.
        if (window.lenis) {
            window.lenis.scrollTo(destination, { immediate: true, force: true });
        } else {
            window.scrollTo(0, destination);
        }
        ScrollTrigger.update();
    }

    function progressFromPointer(event) {
        const bounds = line.getBoundingClientRect();
        const half = thumb.offsetWidth / 2;
        const travel = Math.max(1, bounds.width - thumb.offsetWidth);
        return (event.clientX - bounds.left - half) / travel;
    }

    slider.addEventListener("pointerdown", event => {
        if (window.innerWidth < 576 || event.button !== 0) return;
        if (!findTrigger()) return;
        dragging = true;
        pointerId = event.pointerId;
        slider.setPointerCapture(pointerId);
        seek(progressFromPointer(event));
        event.preventDefault();
    });

    slider.addEventListener("pointermove", event => {
        if (!dragging || event.pointerId !== pointerId) return;
        seek(progressFromPointer(event));
    });

    function stopDragging(event) {
        if (event.pointerId !== pointerId) return;
        dragging = false;
        pointerId = null;
    }

    slider.addEventListener("pointerup", stopDragging);
    slider.addEventListener("pointercancel", stopDragging);
    slider.addEventListener("lostpointercapture", () => {
        dragging = false;
        pointerId = null;
    });

    thumb.addEventListener("keydown", event => {
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const current = findTrigger()?.progress ?? 0;
        let target = current;
        if (event.key === "ArrowLeft") target -= 0.025;
        if (event.key === "ArrowRight") target += 0.025;
        if (event.key === "PageDown") target -= 0.1;
        if (event.key === "PageUp") target += 0.1;
        if (event.key === "Home") target = 0;
        if (event.key === "End") target = 1;
        seek(target);
    });

    // Update only when the existing trigger changes, without another animation.
    gsap.ticker.add(() => {
        if (dragging) return;
        trigger = findTrigger();
        if (!trigger || window.innerWidth < 576) {
            slider.hidden = true;
            return;
        }
        slider.hidden = false;
        if (Math.abs(trigger.progress - lastProgress) > 0.0001) {
            render(trigger.progress);
        }
    });
    render(0);
});
