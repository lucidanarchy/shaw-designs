




/* =========================================================
   01. MOBILE TOUCH SWIPE HANDLER
   ========================================================= */
 
 
    document.addEventListener("DOMContentLoaded", () => {
      function setupCleanSwipe(sliderId, prevBtnSelector, nextBtnSelector) {
        const sliderEl = document.getElementById(sliderId);
        const prevBtn = document.querySelector(prevBtnSelector);
        const nextBtn = document.querySelector(nextBtnSelector);
        if (!sliderEl || !prevBtn || !nextBtn) return;

        let touchStartX = 0;
        let touchStartY = 0;
        let isScrolling = false;

        sliderEl.addEventListener("touchstart", (e) => {
          touchStartX = e.changedTouches[0].screenX;
          touchStartY = e.changedTouches[0].screenY;
          isScrolling = false;
        }, { passive: true });

        sliderEl.addEventListener("touchmove", (e) => {
          if (isScrolling) return;
          let diffX = Math.abs(e.changedTouches[0].screenX - touchStartX);
          let diffY = Math.abs(e.changedTouches[0].screenY - touchStartY);
          if (diffY > diffX && diffY > 10) {
            isScrolling = true;
          }
        }, { passive: true });

        sliderEl.addEventListener("touchend", (e) => {
          if (isScrolling) return;
          let diffX = touchStartX - e.changedTouches[0].screenX;
          if (Math.abs(diffX) > 50) {
            if (diffX > 0) nextBtn.click();
            else prevBtn.click();
          }
        }, { passive: true });
      }

      setupCleanSwipe("imageLeftSlider", ".imgleft-prev", ".imgleft-next");
      setupCleanSwipe("textLeftSlider", ".textleft-prev", ".textleft-next");
    });
  







/* =========================================================
   02. TESTIMONIAL SLIDER - NAVIGATION & AUTO PLAY
   ========================================================= */



    (function() {
      document.addEventListener("DOMContentLoaded", function() {
        const track = document.getElementById('shawTrack');
        const slides = document.querySelectorAll('.shaw-slide');
        const dots = document.querySelectorAll('.shaw-nav-dot');
        const container = document.getElementById('shawSwipeContainer');
        if (!track || !slides.length || !dots.length) return;

        let currentIndex = 0;
        let timer = null;

        function updateSlide(index) {
          currentIndex = (index + slides.length) % slides.length;
          track.style.transform = `translateX(-${currentIndex * 100}%)`;

          slides.forEach((slide, i) => {
            slide.classList.toggle('shaw-active', i === currentIndex);
          });

          dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
          });

          restartTimer();
        }

        function nextSlide() { updateSlide(currentIndex + 1); }
        function prevSlide() { updateSlide(currentIndex - 1); }

        function restartTimer() {
          if (timer) clearInterval(timer);
          timer = setInterval(nextSlide, 6000);
        }

        dots.forEach((dot) => {
          dot.addEventListener('click', function() {
            updateSlide(parseInt(this.getAttribute('data-index'), 10));
          });
        });

        if (container) {
          let touchStartX = 0;
          let touchStartY = 0;
          container.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
          }, { passive: true });

          container.addEventListener('touchend', (e) => {
            let diffX = touchStartX - e.changedTouches[0].screenX;
            let diffY = Math.abs(touchStartY - e.changedTouches[0].screenY);
            if (Math.abs(diffX) > 50 && diffY < 80) {
              if (diffX > 0) nextSlide();
              else prevSlide();
            }
          }, { passive: true });
        }

        restartTimer();
      });
    })();

  
  
  
  
  
  
  
  
 /* =========================================================
   03. UNIFIED GSAP ANIMATIONS CONTROLLER
       - Hero Lift & Scale
       - Sequential Cover Animations
       - Story Section Sticky Pinning
       - Horizontal Services Track
       - Image Reveal Animations
       - Text Stagger Animations
       - Three-Column Panel Hover Effects
       - Service Card Hover Animations
   ========================================================= */ 
  
  
   
  

    document.addEventListener("DOMContentLoaded", () => {
      // 1. Register ScrollTrigger globally once
      gsap.registerPlugin(ScrollTrigger);

      // 2. HERO LIFT & SCALE ANIMATION
      let heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#heroLiftSection",
          start: "top top",
          end: "+=100%",
          pin: true,
          scrub: true,
          anticipatePin: 1
        }
      });

      heroTl.to("#giantTitle", {
        scale: 1.25,
        opacity: 0,
        ease: "power2.in"
      }, 0);

      heroTl.to("#heroSubtitle", {
        opacity: 0,
        ease: "power2.in"
      }, 0);


      // 3. SEQUENTIAL 1 -> 2 -> 3 COVER LIFT & ZOOM (>= 576px)
      let seqMm = gsap.matchMedia();

      seqMm.add("(min-width: 576px)", () => {
        let seqTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#sequentialLiftSection",
            start: "top top",
            end: "+=150%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1
          }
        });

        seqTl.to(".seq-cover-1", { yPercent: -100, ease: "power2.inOut", duration: 1 }, 0)
             .fromTo(".seq-img-1", { scale: 1.22 }, { scale: 1.08, ease: "power2.out", duration: 1.2 }, 0)

             .to(".seq-cover-2", { yPercent: -100, ease: "power2.inOut", duration: 1 }, 0.4)
             .fromTo(".seq-img-2", { scale: 1.22 }, { scale: 1.08, ease: "power2.out", duration: 1.2 }, "<")

             .to(".seq-cover-3", { yPercent: -100, ease: "power2.inOut", duration: 1 }, 0.8)
             .fromTo(".seq-img-3", { scale: 1.22 }, { scale: 1.08, ease: "power2.out", duration: 1.2 }, "<");
      });


      // 4. STORY SECTION DESKTOP PINNING & STOPPING POINT (Desktop >= 992px Only)
      let storyMm = gsap.matchMedia();
      
      storyMm.add("(min-width: 992px)", () => {
        let storyTween = ScrollTrigger.create({
          trigger: "#storySection",
          start: "top top+=5px",
          end: () => `+=${document.querySelector("#storySection").offsetHeight - document.querySelector(".story-sticky-inner").offsetHeight - 100}`,
          pin: ".story-sticky-inner",
          pinSpacing: false,
          invalidateOnRefresh: true
        });
      });

// 5. PINNED HORIZONTAL SERVICES TRACK
      const track = document.getElementById("gsapServicesTrack");
      const section = document.getElementById("gsapServicesSection");

      if (track && section) {
        let servicesMm = gsap.matchMedia();

        servicesMm.add("(min-width: 576px)", () => {
          gsap.set(track, { force3D: true, transform: "translate3d(0,0,0)" });
          const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 50);

          let servicesTween = gsap.to(track, {
            x: getScrollAmount,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              pin: true,
              pinSpacing: true, // SAFE: Keeps next section pushed cleanly below
              scrub: 0.5,
              start: "top top",
              end: () => `+=${track.scrollWidth * 0.5}`,
              invalidateOnRefresh: true,
              anticipatePin: 1
            }
          });

          return () => {
            servicesTween.kill();
          };
        });

        servicesMm.add("(max-width: 575.98px)", () => {
          gsap.set(track, { clearProps: "all" });
        });
      }


      // 6. IMAGE REVEAL ANIMATIONS
      document.querySelectorAll('.gsap-reveal-box').forEach((box) => {
        const img = box.querySelector('.gsap-reveal-img');
        if (!img) return;

        gsap.to(img, {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: box,
            start: "top 85%",
            end: "top 25%",
            scrub: 1
          }
        });
      });


      // 7. SAFE TEXT STAGGER ANIMATIONS (Targeting .trigger1 elements)
      document.querySelectorAll('.trigger1').forEach((el) => {
        gsap.fromTo(el, 
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });


     // 8. BUTTERY SMOOTH GSAP HOVER REVEAL FOR 3-COLUMN PANELS
      document.querySelectorAll('.seq-col-link').forEach((link) => {
        const img = link.querySelector('.seq-img');
        const caption = link.querySelector('.seq-caption');
        const cta = link.querySelector('.seq-btn-proj');

        if (!img || !caption || !cta) return;

        link.addEventListener('mouseenter', () => {
          gsap.killTweensOf([img, caption, cta]);

          // Smooth image zoom-out
          gsap.to(img, { 
            scale: 1, 
            duration: 0.8, 
            ease: "power2.out", 
            force3D: true 
          });

          // Smooth slide-up fade for caption box
          gsap.to(caption, { 
            autoAlpha: 1, 
            y: 0, 
            duration: 0.6, 
            ease: "power2.out", 
            force3D: true 
          });

          // Staggered smooth slide-up for the button
          gsap.to(cta, { 
            autoAlpha: 1, 
            y: 0, 
            duration: 0.6, 
            delay: 0.08, 
            ease: "power2.out", 
            force3D: true 
          });
        });

        link.addEventListener('mouseleave', () => {
          gsap.killTweensOf([img, caption, cta]);

          // Smooth return image scale
          gsap.to(img, { 
            scale: 1.08, 
            duration: 0.7, 
            ease: "power2.inOut", 
            force3D: true 
          });

          // Fast, clean fade-out for caption
          gsap.to(caption, { 
            autoAlpha: 0, 
            y: 20, 
            duration: 0.4, 
            ease: "power2.in", 
            force3D: true 
          });

          // Fast, clean fade-out for button
          gsap.to(cta, { 
            autoAlpha: 0, 
            y: 15, 
            duration: 0.3, 
            ease: "power2.in", 
            force3D: true 
          });
        });
      });

      // Refresh ScrollTrigger calculations once all elements are loaded
      ScrollTrigger.refresh();
    });

    window.addEventListener("load", () => {
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
      }
    });
	
	
	
	
	
	// GSAP HOVER ZOOM & TEXT DROP-AWAY (Desktop Only >= 576px)
      let serviceHoverMm = gsap.matchMedia();

      serviceHoverMm.add("(min-width: 576px)", () => {
        const serviceCards = document.querySelectorAll('.gsap-service-card');

        serviceCards.forEach((card) => {
          const img = card.querySelector('.gsap-service-img');
          const overlay = card.querySelector('.img-hover-overlay');
          const overlayText = overlay ? overlay.querySelectorAll('span, h5') : [];
          if (!img) return;

          // Set initial desktop resting states
          gsap.set(img, { scale: 1.08, force3D: true });
          if (overlayText.length) {
            gsap.set(overlayText, { autoAlpha: 0, y: 20, force3D: true });
          }
          if (overlay) {
            gsap.set(overlay, { autoAlpha: 0 });
          }

          const onMouseEnter = () => {
            gsap.killTweensOf([img, overlay, overlayText]);

            gsap.to(img, { 
              scale: 1, 
              duration: 0.7, 
              ease: "power2.out", 
              force3D: true 
            });

            if (overlay) {
              gsap.to(overlay, { autoAlpha: 1, duration: 0.4, ease: "power2.out" });
            }
            if (overlayText.length) {
              gsap.to(overlayText, {
                autoAlpha: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.06,
                ease: "power2.out",
                force3D: true
              });
            }
          };

          const onMouseLeave = () => {
            gsap.killTweensOf([img, overlay, overlayText]);

            gsap.to(img, { 
              scale: 1.08, 
              duration: 0.7, 
              ease: "power2.inOut", 
              force3D: true 
            });

            if (overlayText.length) {
              gsap.to(overlayText, {
                autoAlpha: 0,
                y: 20,
                duration: 0.35,
                ease: "power2.in",
                force3D: true
              });
            }
            if (overlay) {
              gsap.to(overlay, { autoAlpha: 0, duration: 0.4, delay: 0.05, ease: "power2.in" });
            }
          };

          card.addEventListener('mouseenter', onMouseEnter);
          card.addEventListener('mouseleave', onMouseLeave);

          // Clean up event listeners if media query changes
          return () => {
            card.removeEventListener('mouseenter', onMouseEnter);
            card.removeEventListener('mouseleave', onMouseLeave);
            gsap.set([img, overlay, overlayText], { clearProps: "all" });
          };
        });
      });
	
	
	
  

  
  
 /* =========================================================
   04. FEATURED PROJECTS - STICKY SCROLL CONTROLLER
   ========================================================= */
  
  
  document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // Sticky Scroll Narrative for Featured Projects (Desktop >= 992px Only)
    let projectScrollMm = gsap.matchMedia();

    projectScrollMm.add("(min-width: 992px)", () => {
      const projectRows = document.querySelectorAll('.opacity-fade-block');
      const triggers = [];

      projectRows.forEach((row) => {
        const stickyInner = row.querySelector('.project-sticky-inner');
        if (!stickyInner) return;

       let tween = ScrollTrigger.create({
          trigger: row,
          start: "top top+=100px",
                end: () => `+=${row.offsetHeight - stickyInner.offsetHeight - 90}`,
          pin: stickyInner,
          pinSpacing: false,
          invalidateOnRefresh: true
        });

        triggers.push(tween);
      });

      return () => {
        triggers.forEach(t => t.kill());
      };
    });
  });

  
  
  
  
  
  
/* =========================================================
   05. GSAP PAGE TRANSITIONS - FADE TO BLACK
   ========================================================= */


    document.addEventListener("DOMContentLoaded", () => {
      if (typeof gsap === 'undefined') return;

      const curtain = document.querySelector('.gsap-page-curtain');
      if (!curtain) return;

      // 1. PAGE LOAD ENTRANCE (Fade from black to clear)
      gsap.set(curtain, { opacity: 1 });
      gsap.to(curtain, {
        opacity: 0,
        duration: 0.8,
        ease: "power2.inOut",
        onComplete: () => {
          gsap.set(curtain, { pointerEvents: "none" });
        }
      });

      // 2. LINK CLICK EXIT (Fade from clear to black before navigating)
      document.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', function(e) {
          let href = this.getAttribute('href');

          if (
            href && 
            !href.startsWith('#') && 
            !href.startsWith('http') && 
            !href.startsWith('mailto:') && 
            !href.startsWith('tel:') &&
            this.target !== '_blank'
          ) {
            e.preventDefault();

            // Reactivate pointer events so clicks stop while fading
            gsap.set(curtain, { pointerEvents: "auto" });

            // Play fade-out animation
            gsap.to(curtain, {
              opacity: 1,
              duration: 0.6,
              ease: "power2.inOut",
              onComplete: () => {
                window.location.href = href;
              }
            });
          }
        });
      });
    });

  
  
  

/* =========================================================
   06. AUTOMATIC INTRODUCTION SCROLL - PAGE NAVIGATION
   ========================================================= */


  window.addEventListener("load", () => {
    const target = document.getElementById("after-intro");
    if (!target) return;

    const cameFromOtherPage =
      document.referrer &&
      new URL(document.referrer).origin === window.location.origin &&
      !document.referrer.endsWith("/") &&
      !document.referrer.toLowerCase().includes("index");

    const hasAnchorHash = window.location.hash === "#after-intro";

    if (cameFromOtherPage || hasAnchorHash) {
      setTimeout(() => {
        if (window.lenis) {
          window.lenis.scrollTo(target, { immediate: true });
        } else {
          target.scrollIntoView({ behavior: "instant" });
        }
      }, 100);
    }
  });

  






/* =========================================================
   07. MEGA MENU - IMAGE PREVIEW & CROSSFADE
   ========================================================= */



document.addEventListener("DOMContentLoaded", () => {

  document.querySelectorAll(".mega-dropdown-box").forEach(box => {

    const currentImg = document.getElementById(box.dataset.previewImgId);
    const tag = document.getElementById(box.dataset.previewTagId);
    const desc = document.getElementById(box.dataset.previewDescId);

    if (!currentImg) return;

    const wrap = currentImg.parentElement;

    let requestId = 0;
    let displayedSrc = currentImg.getAttribute("src");
    let lastTarget = null;

    box.addEventListener("mouseover", e => {

      const target = e.target.closest(".mega-item, .mega-journal-card");

      if (!target || !box.contains(target) || target === lastTarget) return;

      lastTarget = target;

      // Update active navigation item
      box.querySelectorAll(".mega-item, .mega-journal-card").forEach(el => {
        el.classList.toggle("is-active", el === target);
      });

      const nextSrc = target.dataset.previewImg;
      const thisRequest = ++requestId;

      if (nextSrc && nextSrc !== displayedSrc) {

        const preload = new Image();

        preload.onload = () => {

          // Ignore outdated image requests
          if (thisRequest !== requestId) return;

          const nextImg = document.createElement("img");

          nextImg.alt = currentImg.alt || "Preview";
          nextImg.src = preload.src;
          nextImg.style.opacity = "0";

          wrap.appendChild(nextImg);

          // Start crossfade
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {

              if (thisRequest !== requestId) {
                nextImg.remove();
                return;
              }

              nextImg.style.opacity = "1";

            });
          });

          // Remove previous images after transition
          const cleanUp = () => {

            if (thisRequest !== requestId) return;

            wrap.querySelectorAll("img").forEach(img => {
              if (img !== nextImg) img.remove();
            });

            displayedSrc = nextSrc;
          };

          nextImg.addEventListener("transitionend", event => {
            if (event.propertyName === "opacity") cleanUp();
          }, { once: true });

          // Fallback cleanup
          setTimeout(cleanUp, 420);

        };

        preload.src = nextSrc;
      }

      // Update caption
      if (tag && target.dataset.previewTitle) {
        tag.textContent = target.dataset.previewTitle;
      }

      if (desc && target.dataset.previewSub) {
        desc.textContent = target.dataset.previewSub;
      }

    });

    // Cancel pending requests when leaving menu
    box.addEventListener("mouseleave", () => {
      lastTarget = null;
      requestId++;
    });

  });

});

  
  
  
  
 /* =========================================================
   08. PARALLAX DIVIDERS - BUOYANT TEXT & BACKGROUND
   ========================================================= */ 
  

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll(".parallax-divider-wrap").forEach(divider => {
      const dividerMasks = divider.querySelectorAll(".gsap-divider-buoyant");
      if (dividerMasks.length) {
        gsap.fromTo(
          dividerMasks,
          { yPercent: 180, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.2,
            stagger: 0.18,
            ease: "back.out(4)",
            scrollTrigger: {
              trigger: divider,
              start: "top 82%",
              toggleActions: "play none none reverse"
            }
          }
        );
      }

      gsap.fromTo(
        divider,
        { backgroundPositionY: "25%" },
        {
          backgroundPositionY: "75%",
          ease: "none",
          scrollTrigger: {
            trigger: divider,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        }
      );
    });
  });

  
  
 

/* =========================================================
   09. NEWS TICKER - HORIZONTAL SCROLL ANIMATION
   ========================================================= */


  document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll(".gsap-word-divider").forEach((divider) => {
      const viewport = divider.querySelector(".shaw-word-divider__viewport");
      if (!viewport) return;

      gsap.fromTo(
        viewport,
        { x: 36 },
        {
          x: -36,
          ease: "none",
          scrollTrigger: {
            trigger: divider,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8
          }
        }
      );
    });
  });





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
                        ? "#ffffff"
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

















/* =========================================================
   11. CUSTOM PROJECT CURSOR - TRACKING & TEXT TICKER
   ========================================================= */


(function () {
    const cursor = document.getElementById('shawClickCursor');
    const labelEl = cursor ? cursor.querySelector('.shaw-click-cursor__label') : null;
    const targets = document.querySelectorAll('[data-cursor-label]');

    if (!cursor || !labelEl || !targets.length) return;

    const OFFSET_X = 14;
    const OFFSET_Y = -22;

    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let active = false;

    // Create scrolling ticker inside existing cursor label
    labelEl.innerHTML = `
        <span class="cursor-ticker">
            <span class="cursor-ticker-track">
                <span class="cursor-ticker-text"></span>
                <span class="cursor-ticker-text" aria-hidden="true"></span>
            </span>
        </span>
    `;

    const tickerTexts = labelEl.querySelectorAll('.cursor-ticker-text');

    targets.forEach((el) => {

        el.addEventListener('mouseenter', (e) => {

            const text = (
                el.getAttribute('data-cursor-label') || 'click'
            ).toLowerCase();

            // Update both ticker copies
            tickerTexts.forEach(span => {
                span.textContent = text;
            });

            targetX = e.clientX;
            targetY = e.clientY;

            if (!active) {
                currentX = targetX;
                currentY = targetY;
            }

            active = true;

            cursor.classList.add('is-visible');
        });

        el.addEventListener('mouseleave', () => {
            active = false;
            cursor.classList.remove('is-visible', 'is-pressed');
        });

        el.addEventListener('mousedown', () => {
            cursor.classList.add('is-pressed');
        });

    });

    window.addEventListener('mouseup', () => {
        cursor.classList.remove('is-pressed');
    });

    window.addEventListener('mousemove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
    }, { passive: true });

    function tick() {

        currentX += (targetX - currentX) * 0.18;
        currentY += (targetY - currentY) * 0.18;

        const x = currentX + OFFSET_X;
        const y = currentY + OFFSET_Y;

        cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;

        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);

})();






/* =========================================================
   12. INTRODUCTION SECTION - INDEPENDENT STICKY CONTROLLER
   ========================================================= */



document.addEventListener("DOMContentLoaded", () => {

    if (typeof gsap === "undefined" ||
        typeof ScrollTrigger === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    // Independent introduction sticky controller
    const introductionMm = gsap.matchMedia();

    introductionMm.add("(min-width: 992px)", () => {

        const introductionRow = document.querySelector(
            "#after-intro .opacity-fade-block2"
        );

        const stickyInner = introductionRow?.querySelector(
            ".project-sticky-inner2"
        );

        if (!introductionRow || !stickyInner) return;

        const introductionTrigger = ScrollTrigger.create({

            trigger: introductionRow,

            start: "top top+=100",

            end: () => "+=" + Math.max(
                1,
                introductionRow.offsetHeight -
                stickyInner.offsetHeight -
                20
            ),

            pin: stickyInner,

            pinSpacing: false,

            invalidateOnRefresh: true

        });

        return () => {
            introductionTrigger.kill();
        };

    });

});

