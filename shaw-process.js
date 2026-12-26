/* =========================================================
   SHAW DESIGNS - REUSABLE PROCESS TIMER
   Timed highlighting, progress bars and click navigation
   Supports multiple independent sections
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    if (
        typeof gsap === "undefined" ||
        typeof ScrollTrigger === "undefined"
    ) {
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /* =====================================================
       FIND ALL PROCESS SECTIONS
       ===================================================== */

    const sections = document.querySelectorAll(".shaw-process-timer");

    if (!sections.length) return;

    sections.forEach((section) => {

        /* =================================================
           EACH SECTION GETS ITS OWN STEPS
           ================================================= */

        const steps = Array.from(
            section.querySelectorAll(".shaw-process-step")
        );

        if (!steps.length) return;

        /* =================================================
           INDEPENDENT TIMER VARIABLES
           ================================================= */

        let current = 0;
        let tween = null;
        let started = false;
        let inView = false;

        const duration = 4;

        /* =================================================
           ACTIVATE A STEP
           ================================================= */

        function showStep(index) {

            if (tween) {
                tween.kill();
            }

            steps.forEach((step, i) => {

                step.classList.toggle("is-active", i === index);

                step.style.setProperty(
                    "--shaw-process-progress",
                    0
                );

            });

            const active = steps[index];

            const progress = {
                value: 0
            };

            tween = gsap.to(progress, {

                value: 1,
                duration: duration,
                ease: "none",

                onUpdate: () => {

                    active.style.setProperty(
                        "--shaw-process-progress",
                        progress.value
                    );

                },

                onComplete: () => {

                    current = (current + 1) % steps.length;

                    showStep(current);

                }

            });

        }

        /* =================================================
           CLICK TO ACTIVATE ANY STEP
           ================================================= */

        steps.forEach((step, index) => {

            step.setAttribute("role", "button");
            step.setAttribute("tabindex", "0");

            step.addEventListener("click", () => {

                current = index;
                started = true;

                showStep(current);

                if (!inView && tween) {
                    tween.pause();
                }

            });

            step.addEventListener("keydown", (event) => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {

                    event.preventDefault();
                    step.click();

                }

            });

        });

        /* =================================================
           INITIAL ACTIVE STEP
           ================================================= */

        steps[0].classList.add("is-active");

        /* =================================================
           SCROLLTRIGGER VISIBILITY CONTROL
           ================================================= */

        ScrollTrigger.create({

            trigger: section,
            start: "top 85%",
            end: "bottom 15%",

            onToggle: (self) => {

                inView = self.isActive;

                if (inView) {

                    if (!started) {

                        started = true;
                        showStep(current);

                    } else if (tween) {

                        tween.resume();

                    }

                } else if (tween) {

                    tween.pause();

                }

            }

        });

    });

});