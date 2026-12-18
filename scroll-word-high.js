
/* =========================================================
   10. SCROLL-TRIGGERED WORD REVEAL + SELECTIVE HIGHLIGHT
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    if (typeof gsap === "undefined" ||
        typeof ScrollTrigger === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll(".scroll-reveal-group").forEach((col) => {

        const targets = col.querySelectorAll(".scroll-word-reveal");

        if (!targets.length) return;

        const allWords = [];

        targets.forEach((el) => {

            const walker = document.createTreeWalker(
                el,
                NodeFilter.SHOW_TEXT
            );

            const textNodes = [];

            while (walker.nextNode()) {
                if (walker.currentNode.nodeValue.trim()) {
                    textNodes.push(walker.currentNode);
                }
            }

            textNodes.forEach((node) => {

                const isHighlighted = !!node.parentElement.closest(
                    ".word-highlight"
                );

                const frag = document.createDocumentFragment();
                const parts = node.nodeValue.split(/(\s+)/);

                parts.forEach((part) => {

                    if (!part) return;

                    if (/^\s+$/.test(part)) {
                        frag.appendChild(
                            document.createTextNode(part)
                        );
                    } else {

                        const span = document.createElement("span");
                        span.className = "sw-word";

                        span.textContent = part;

                        frag.appendChild(span);

                        allWords.push({
                            element: span,
                            highlight: isHighlighted
                        });

                    }

                });

                node.parentNode.replaceChild(frag, node);

            });

        });

        if (!allWords.length) return;

        const tl = gsap.timeline({

            scrollTrigger: {
                trigger: col,
                start: "top 82%",
                end: "bottom 50%",
                scrub: 0.2,
                invalidateOnRefresh: true
            }

        });

        allWords.forEach((word, index) => {

            tl.fromTo(
                word.element,
                {
                    color: "#b8b8b8"
                },
                {
                    color: word.highlight
                        ? "#1a1a1a"
                        : "#1a1a1a",

                    ease: "none",
                    duration: 1
                },
                index * 0.55
            );

        });

    });

    ScrollTrigger.refresh();

});




/* =========================================================
   10B. SCROLL-TRIGGERED WORD HIGHLIGHT BLOCK
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    if (typeof gsap === "undefined" ||
        typeof ScrollTrigger === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll(".word-highlight").forEach((highlight) => {

        gsap.fromTo(
            highlight,
            {
                backgroundSize: "0% 100%"
            },
            {
                backgroundSize: "100% 100%",
                ease: "none",

                scrollTrigger: {
                    trigger: highlight,
                    start: "top 85%",
                    end: "top 45%",
                    scrub: 0.5
                }
            }
        );

    });

});

