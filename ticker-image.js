
/* =========================================================
   SHAW DESIGNS - FLOATING IMAGE & VIDEO PREVIEW
   WITH ELASTIC CURSOR CONNECTOR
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

    const ELASTIC_CURVE = 0.25;


    /* =========================================================
       POSITION VARIABLES
       ========================================================= */

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let isHovering = false;

    let activeVideoSrc = null;

    let activeItem = null;


    /* =========================================================
       VIDEO ELEMENT
       ========================================================= */

    const previewVideo = document.createElement("video");

    previewVideo.className = "shaw-hud-preview-video";

    previewVideo.muted = true;
    previewVideo.loop = true;
    previewVideo.playsInline = true;
    previewVideo.autoplay = false;
    previewVideo.preload = "none";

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
       ORIGINAL PREVIEW DIRECTION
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
       STOP VIDEO
       ========================================================= */

    function stopVideo() {

        previewVideo.pause();

        previewVideo.style.display = "none";

        previewVideo.onloadeddata = null;
        previewVideo.onerror = null;

        activeVideoSrc = null;

        previewVideo.removeAttribute("src");

        previewVideo.load();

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
       SHOW VIDEO
       ========================================================= */

    function showVideo(videoSrc, fallbackImage) {

        stopVideo();

        activeVideoSrc = videoSrc;

        previewVideo.src = videoSrc;

        previewVideo.style.display = "none";

        if (fallbackImage) {

            previewImg.src = fallbackImage;

            previewImg.style.display = "block";

        } else {

            // Video-only items must not show a previous image.

            previewImg.style.display = "none";

        }


        previewVideo.onloadeddata = function () {

            if (!isHovering || activeVideoSrc !== videoSrc) {
                return;
            }

            previewVideo.style.display = "block";

            previewImg.style.display = "none";

        };


        previewVideo.onerror = function () {

            if (activeVideoSrc !== videoSrc) {
                return;
            }

            previewVideo.style.display = "none";

            if (fallbackImage) {

                previewImg.style.display = "block";

            }

        };


        previewVideo.load();

        const playPromise = previewVideo.play();

        if (playPromise !== undefined) {

            playPromise.catch(function () {

                if (activeVideoSrc !== videoSrc) {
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
       ELASTIC CONNECTOR - NEAREST CORNER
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
       ELASTIC CONNECTOR - DYNAMIC CURVE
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
           ACTUAL MOVING FRAME POSITION
           ----------------------------------------------------- */

        const rect = cardEl.getBoundingClientRect();


        /* -----------------------------------------------------
           NEAREST FRAME CORNER
           ----------------------------------------------------- */

        const corner = getNearestCorner(
            rect,
            startX,
            startY
        );


        const endX = corner.x;

        const endY = corner.y;


        /* -----------------------------------------------------
           DISTANCE BETWEEN CURSOR AND FRAME
           ----------------------------------------------------- */

        const dx = endX - startX;

        const dy = endY - startY;


        /* -----------------------------------------------------
           ELASTIC CURVE CONTROL POINTS
           ----------------------------------------------------- */

        const control1X =
            startX + dx * ELASTIC_CURVE;

        const control1Y =
            startY + dy * 0.05;


        const control2X =
            endX - dx * ELASTIC_CURVE;

        const control2Y =
            endY - dy * 0.05;


        /* -----------------------------------------------------
           DRAW CURVED SVG PATH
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


            if (videoSrc) {

                showVideo(videoSrc, imageSrc);

            } else {

                showImage(imageSrc);

            }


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
           UPDATE ELASTIC LINE
           ----------------------------------------------------- */

        updateElasticConnector();


        requestAnimationFrame(animate);

    }


    requestAnimationFrame(animate);

})();