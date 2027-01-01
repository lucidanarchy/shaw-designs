
/* =========================================================
   SHAW DESIGNS - FLOATING IMAGE & VIDEO PREVIEW
   WITH STRAIGHT FLEXIBLE CURSOR CONNECTOR
   ========================================================= */

(function () {

    "use strict";


    /* =========================================================
       ELEMENT REFERENCES
       ========================================================= */

    const preview = document.getElementById("shawHudPreview");

    const previewImg = document.getElementById("shawHudPreviewImg");

    const cardEl = preview
        ? preview.querySelector(".shaw-hud-preview__card")
        : null;

    const items = document.querySelectorAll(
        ".shaw-word-divider__item[data-image], " +
        ".shaw-word-divider__item[data-video]"
    );

    const elasticSvg = document.getElementById("shawHudElastic");

    const elasticPath = document.getElementById("shawHudElasticPath");


    if (!preview || !previewImg || !cardEl || !items.length) {
        return;
    }


    /* =========================================================
       CONFIGURATION
       ========================================================= */

    const OFFSET = 44;

    const EDGE_PAD = 16;

    const FOLLOW_SPEED = 0.18;


    /* =========================================================
       POSITION VARIABLES
       ========================================================= */

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let isHovering = false;

    let activeItem = null;

    let activeVideoSrc = null;

    let videoRequest = 0;


    /* =========================================================
       VIDEO ELEMENT - CREATED AUTOMATICALLY
       ========================================================= */

    const previewVideo = document.createElement("video");

    previewVideo.className = "shaw-hud-preview-video";

    previewVideo.muted = true;

    previewVideo.defaultMuted = true;

    previewVideo.loop = true;

    previewVideo.playsInline = true;

    previewVideo.autoplay = false;

    previewVideo.preload = "auto";

    previewVideo.setAttribute("muted", "");

    previewVideo.setAttribute("playsinline", "");

    previewVideo.setAttribute("aria-hidden", "true");

    previewVideo.style.display = "none";

    previewVideo.style.width = "300px";

    previewVideo.style.height = "180px";

    previewVideo.style.objectFit = "cover";

    previewVideo.style.border = "none";

    previewVideo.style.borderRadius = "0";

    previewVideo.style.boxShadow =
        "0 12px 28px rgba(0, 0, 0, 0.22)";


    previewImg.insertAdjacentElement(
        "afterend",
        previewVideo
    );


    /* =========================================================
       PREVIEW DIRECTION - ABOVE / BELOW CURSOR
       ========================================================= */

    function setDirection(below) {

        preview.classList.toggle("is-below", below);

        if (below) {

            cardEl.style.marginTop = OFFSET + "px";

            cardEl.style.marginBottom = "0px";

        } else {

            cardEl.style.marginTop = "0px";

            cardEl.style.marginBottom = OFFSET + "px";

        }

    }


    /* =========================================================
       STOP VIDEO - KEEP SOURCE LOADED
       ========================================================= */

    function stopVideo() {

        videoRequest++;

        previewVideo.pause();

        previewVideo.style.display = "none";

        previewVideo.onloadeddata = null;

        previewVideo.onerror = null;

        // IMPORTANT:
        // Do not remove the video source.
        // Do not call load() here.
        // Keep the current video available for reuse.

    }


    /* =========================================================
       SHOW IMAGE
       ========================================================= */

    function showImage(src) {

        stopVideo();

        previewImg.src = src;

        previewImg.style.display = "block";

    }


    /* =========================================================
       SHOW VIDEO - REUSE LOADED SOURCE
       ========================================================= */

    function showVideo(videoSrc, fallbackImage) {

        stopVideo();

        const requestId = videoRequest;


        /* -----------------------------------------------------
           ONLY LOAD WHEN VIDEO SOURCE CHANGES
           ----------------------------------------------------- */

        if (activeVideoSrc !== videoSrc) {

            activeVideoSrc = videoSrc;

            previewVideo.src = videoSrc;

            previewVideo.load();

        }


        /* -----------------------------------------------------
           FALLBACK IMAGE
           ----------------------------------------------------- */

        if (fallbackImage) {

            previewImg.src = fallbackImage;

            previewImg.style.display = "block";

        } else {

            // Video-only previews must not show an old image.

            previewImg.style.display = "none";

        }


        previewVideo.style.display = "none";


        /* -----------------------------------------------------
           REVEAL VIDEO WHEN READY
           ----------------------------------------------------- */

        function revealVideo() {

            if (
                !isHovering ||
                videoRequest !== requestId ||
                activeVideoSrc !== videoSrc
            ) {
                return;
            }

            previewVideo.style.display = "block";

            previewImg.style.display = "none";

        }


        previewVideo.onloadeddata = revealVideo;


        /* -----------------------------------------------------
           VIDEO ERROR FALLBACK
           ----------------------------------------------------- */

        previewVideo.onerror = function () {

            if (
                videoRequest !== requestId ||
                activeVideoSrc !== videoSrc
            ) {
                return;
            }

            previewVideo.style.display = "none";

            if (fallbackImage) {

                previewImg.style.display = "block";

            }

        };


        /* -----------------------------------------------------
           ALREADY LOADED VIDEO - SHOW IMMEDIATELY
           ----------------------------------------------------- */

        if (previewVideo.readyState >= 2) {

            revealVideo();

        }


        /* -----------------------------------------------------
           RESTART VIDEO FROM BEGINNING
           ----------------------------------------------------- */

        if (previewVideo.readyState >= 1) {

            try {

                previewVideo.currentTime = 0;

            } catch (error) {

                // Metadata may not be ready yet.

            }

        }


        /* -----------------------------------------------------
           PLAY VIDEO
           ----------------------------------------------------- */

        const playPromise = previewVideo.play();


        if (playPromise !== undefined) {

            playPromise.catch(function () {

                if (
                    videoRequest !== requestId ||
                    activeVideoSrc !== videoSrc
                ) {
                    return;
                }

                previewVideo.style.display = "none";

                if (fallbackImage) {

                    previewImg.style.display = "block";

                }

            });

        }

    }


    /* =========================================================
       ELASTIC CONNECTOR - VISIBILITY
       ========================================================= */

    function showConnector() {

        if (!elasticSvg || !elasticPath) {
            return;
        }

        elasticSvg.classList.add("is-active");

    }


    function hideConnector() {

        if (!elasticSvg) {
            return;
        }

        elasticSvg.classList.remove("is-active");

    }


    /* =========================================================
       ELASTIC CONNECTOR - NEAREST FRAME CORNER
       ========================================================= */

    function getNearestCorner(rect, mouseX, mouseY) {

        const corners = [

            {
                x: rect.left,
                y: rect.top
            },

            {
                x: rect.right,
                y: rect.top
            },

            {
                x: rect.left,
                y: rect.bottom
            },

            {
                x: rect.right,
                y: rect.bottom
            }

        ];


        let nearest = corners[0];

        let shortestDistance = Infinity;


        corners.forEach((corner) => {

            const dx = corner.x - mouseX;

            const dy = corner.y - mouseY;

            const distance = dx * dx + dy * dy;


            if (distance < shortestDistance) {

                shortestDistance = distance;

                nearest = corner;

            }

        });


        return nearest;

    }


    /* =========================================================
       STRAIGHT FLEXIBLE CONNECTOR
       ========================================================= */

    function updateElasticConnector() {

        if (!elasticPath || !isHovering) {
            return;
        }


        /* -----------------------------------------------------
           ACTUAL MOUSE POSITION
           ----------------------------------------------------- */

        const startX = targetX;

        const startY = targetY;


        /* -----------------------------------------------------
           MOVING PREVIEW FRAME
           ----------------------------------------------------- */

        const rect = cardEl.getBoundingClientRect();


        /* -----------------------------------------------------
           NEAREST CORNER
           ----------------------------------------------------- */

        const corner = getNearestCorner(
            rect,
            startX,
            startY
        );


        const endX = corner.x;

        const endY = corner.y;


        /* -----------------------------------------------------
           STRAIGHT DYNAMIC SVG LINE
           ----------------------------------------------------- */

        const path = `
            M ${startX} ${startY}
            L ${endX} ${endY}
        `;


        elasticPath.setAttribute("d", path);

    }


    /* =========================================================
       IMAGE PRELOADING & HOVER EVENTS
       ========================================================= */

    items.forEach((item) => {

        const src = item.getAttribute("data-image");


        if (src) {

            const preload = new Image();

            preload.src = src;

        }


        /* -----------------------------------------------------
           MOUSE ENTER
           ----------------------------------------------------- */

        item.addEventListener("mouseenter", (e) => {

            const imageSrc =
                item.getAttribute("data-image");

            const videoSrc =
                item.getAttribute("data-video");


            if (!imageSrc && !videoSrc) {
                return;
            }


            activeItem = item;

            isHovering = true;


            /* -------------------------------------------------
               DISPLAY IMAGE OR VIDEO
               ------------------------------------------------- */

            if (videoSrc) {

                showVideo(videoSrc, imageSrc);

            } else {

                showImage(imageSrc);

            }


            /* -------------------------------------------------
               CURSOR POSITION
               ------------------------------------------------- */

            targetX = e.clientX;

            targetY = e.clientY;


            if (!preview.classList.contains("is-active")) {

                currentX = targetX;

                currentY = targetY;

            }


            preview.classList.add("is-active");

            showConnector();

        });


        /* -----------------------------------------------------
           MOUSE LEAVE
           ----------------------------------------------------- */

        item.addEventListener("mouseleave", () => {

            if (activeItem !== item) {
                return;
            }


            activeItem = null;

            isHovering = false;


            preview.classList.remove("is-active");

            hideConnector();

            stopVideo();

        });

    });


    /* =========================================================
       MOUSE TRACKING
       ========================================================= */

    window.addEventListener("mousemove", (e) => {

        targetX = e.clientX;

        targetY = e.clientY;

    }, { passive: true });


    /* =========================================================
       SMOOTH FOLLOW ANIMATION
       ========================================================= */

    function animate() {

        currentX +=
            (targetX - currentX) * FOLLOW_SPEED;

        currentY +=
            (targetY - currentY) * FOLLOW_SPEED;


        /* -----------------------------------------------------
           PREVIEW DIMENSIONS
           ----------------------------------------------------- */

        const totalH =
            (cardEl.offsetHeight || 220) + OFFSET;

        const totalW =
            (cardEl.offsetWidth || 320) + OFFSET;


        /* -----------------------------------------------------
           ABOVE / BELOW POSITIONING
           ----------------------------------------------------- */

        const placeBelow =
            (currentY - totalH - EDGE_PAD) < 0;


        setDirection(placeBelow);


        /* -----------------------------------------------------
           HORIZONTAL VIEWPORT CLAMPING
           ----------------------------------------------------- */

        const clampedX = Math.min(
            currentX,
            window.innerWidth - totalW - EDGE_PAD
        );


        const safeX = Math.max(
            EDGE_PAD,
            clampedX
        );


        /* -----------------------------------------------------
           FINAL PREVIEW POSITION
           ----------------------------------------------------- */

        const drawY = placeBelow
            ? currentY
            : currentY - totalH;


        preview.style.transform =
            `translate3d(${safeX}px, ${drawY}px, 0)`;


        /* -----------------------------------------------------
           UPDATE STRAIGHT FLEXIBLE CONNECTOR
           ----------------------------------------------------- */

        updateElasticConnector();


        requestAnimationFrame(animate);

    }


    requestAnimationFrame(animate);

})();

