
/* =========================================================
   SHAW DESIGNS - EDITORIAL FOOTER CONTROLLER
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       1. FOOTER ENQUIRY FORM
       ===================================================== */

    const form = document.getElementById("shawFooterForm");

    if (form) {

        form.addEventListener("submit", (event) => {

            event.preventDefault();

            const status = document.getElementById("shawFooterStatus");

            if (status) {

                status.textContent =
                    "Enquiry sending is not configured yet. " +
                    "Please contact us using the studio email above.";

            }

        });

    }


    /* =====================================================
       2. FOOTER EDITORIAL BUOYANT TEXT REVEAL
       ===================================================== */

    if (
        typeof gsap === "undefined" ||
        typeof ScrollTrigger === "undefined"
    ) {
        return;
    }

    gsap.registerPlugin(ScrollTrigger);


    /* =====================================================
       3. ANIMATE FOOTER INTRODUCTION AND WORDMARK
       ===================================================== */

    document.querySelectorAll(
        ".shaw-footer-intro, .shaw-footer-animate"
    ).forEach((section) => {

        const lines = section.querySelectorAll(".shaw-footer-buoyant");

        if (!lines.length) return;

        gsap.fromTo(
            lines,
            {
                yPercent: 130,
                opacity: 0
            },
            {
                yPercent: 0,
                opacity: 1,
                duration: 1.25,
                stagger: 0.18,
                ease: "back.out(1.9)",

                scrollTrigger: {
                    trigger: section,
                    start: "top 82%",
                    toggleActions: "play none none reverse"
                }
            }
        );

    });

});