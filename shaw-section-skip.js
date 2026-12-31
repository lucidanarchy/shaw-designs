/* Reusable Skip Section control. Configure by calling ShawSectionSkip.add().
   Requires GSAP ScrollTrigger for pinned sections; also works for normal sections. */
(function () {
    'use strict';
    const instances = [];
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

    function add(options) {
        const cfg = Object.assign({
            section: '#gsapServicesSection',
            target: '.excellence-section',
            label: 'Skip section',
            hideAt: 0.90,
            minWidth: 576,
            offset: 2
        }, options || {});
        const section = document.querySelector(cfg.section);
        const target = document.querySelector(cfg.target);
        if (!section || !target) {
            console.warn('ShawSectionSkip: section or target not found', cfg);
            return null;
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'shaw-section-skip';
        button.setAttribute('aria-label', cfg.label);
button.innerHTML =
    '<svg class="shaw-section-skip__arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path d="M12 4V20M5 13L12 20L19 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>' +
    '<span class="shaw-section-skip__tooltip" aria-hidden="true"></span>';
        button.querySelector('.shaw-section-skip__tooltip').textContent = cfg.label;
        document.body.appendChild(button);

        function trigger() {
            if (!window.ScrollTrigger) return null;
            return ScrollTrigger.getAll().find(st => st.trigger === section && st.pin) || null;
        }
        function update() {
            if (window.innerWidth < cfg.minWidth) {
                button.classList.remove('is-visible');
                return;
            }
            const st = trigger();
            let progress;
            let active;
            if (st) {
                progress = st.progress;
                active = st.scroll() >= st.start && st.scroll() < st.end;
            } else {
                const rect = section.getBoundingClientRect();
                const total = Math.max(1, rect.height);
                progress = clamp(-rect.top / total, 0, 1);
                active = rect.top <= 0 && rect.bottom > 0;
            }
            button.classList.toggle('is-visible', active && progress < cfg.hideAt);
        }
        function jump() {
            const st = trigger();
            // Pinned sections: use the existing ScrollTrigger's end as the destination.
            // For ordinary sections: use the target element's document position.
            const y = st ? st.end + cfg.offset :
                window.scrollY + target.getBoundingClientRect().top + cfg.offset;
            if (window.lenis && typeof window.lenis.scrollTo === 'function') {
                window.lenis.scrollTo(y, { duration: 1.1, force: true });
            } else {
                window.scrollTo({ top: y, behavior: 'smooth' });
            }
        }
        button.addEventListener('click', jump);
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update, { passive: true });
        if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', update);
        // ScrollTrigger / Lenis may drive scroll updates between native scroll events.
        const ticker = window.gsap && window.gsap.ticker ? () => update() : null;
        if (ticker) window.gsap.ticker.add(ticker);
        update();
        const instance = { button, update, destroy() {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
            if (window.ScrollTrigger) ScrollTrigger.removeEventListener('refresh', update);
            if (ticker) window.gsap.ticker.remove(ticker);
            button.remove();
        }};
        instances.push(instance);
        return instance;
    }
    window.ShawSectionSkip = { add, instances };
    function init() { add(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
