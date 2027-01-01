

/* =========================================================
   SHAW DESIGNS - FLOATING IMAGE & VIDEO PREVIEW
   ========================================================= */

(function () {

    const preview = document.getElementById('shawHudPreview');

    const previewImg = document.getElementById('shawHudPreviewImg');

    const lineEl = preview
        ? preview.querySelector('.shaw-hud-preview__line')
        : null;

    const dotEl = preview
        ? preview.querySelector('.shaw-hud-preview__dot')
        : null;

    const segEl = preview
        ? preview.querySelector('.shaw-hud-preview__seg')
        : null;

    const cardEl = preview
        ? preview.querySelector('.shaw-hud-preview__card')
        : null;

    const items = document.querySelectorAll(
        '.shaw-word-divider__item[data-image], .shaw-word-divider__item[data-video]'
    );

    if (!preview || !previewImg || !cardEl || !items.length) return;


    /* =========================================================
       VIDEO ELEMENT - CREATED AUTOMATICALLY
       ========================================================= */

    const previewVideo = document.createElement('video');

    previewVideo.className = 'shaw-hud-preview-video';

    previewVideo.muted = true;
    previewVideo.loop = true;
    previewVideo.playsInline = true;
    previewVideo.autoplay = false;
    previewVideo.preload = 'none';

    previewVideo.setAttribute('aria-hidden', 'true');

    previewVideo.style.display = 'none';

    previewVideo.style.width = '300px';
    previewVideo.style.height = '180px';
    previewVideo.style.objectFit = 'cover';

    previewVideo.style.border = 'none';
    previewVideo.style.borderRadius = '0';

    previewVideo.style.boxShadow =
        '0 12px 28px rgba(0, 0, 0, 0.22)';

    previewImg.insertAdjacentElement('afterend', previewVideo);


    /* =========================================================
       ORIGINAL POSITIONING VARIABLES
       ========================================================= */

    const OFFSET = 44;

    const EDGE_PAD = 16;

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let isHovering = false;

    let activeVideoSrc = null;


    /* =========================================================
       ORIGINAL ABOVE / BELOW POSITIONING
       ========================================================= */

    function setDirection(below) {

        preview.classList.toggle('is-below', below);

        if (below) {

            cardEl.style.marginTop = OFFSET + 'px';
            cardEl.style.marginBottom = '0px';

            if (lineEl) {

                lineEl.style.top = '0px';
                lineEl.style.bottom = 'auto';

            }

            if (dotEl && segEl) {

                dotEl.setAttribute('cx', '2');
                dotEl.setAttribute('cy', '2');

                segEl.setAttribute('x1', '2');
                segEl.setAttribute('y1', '2');

                segEl.setAttribute('x2', String(OFFSET));
                segEl.setAttribute('y2', String(OFFSET));

            }

        } else {

            cardEl.style.marginTop = '0px';
            cardEl.style.marginBottom = OFFSET + 'px';

            if (lineEl) {

                lineEl.style.top = 'auto';
                lineEl.style.bottom = OFFSET + 'px';

            }

            if (dotEl && segEl) {

                dotEl.setAttribute('cx', '2');
                dotEl.setAttribute('cy', String(OFFSET - 2));

                segEl.setAttribute('x1', '2');
                segEl.setAttribute('y1', String(OFFSET - 2));

                segEl.setAttribute('x2', String(OFFSET));
                segEl.setAttribute('y2', '0');

            }

        }

    }


    /* =========================================================
       STOP VIDEO
       ========================================================= */

    function stopVideo() {

        previewVideo.pause();

        previewVideo.style.display = 'none';

        activeVideoSrc = null;

        previewVideo.removeAttribute('src');

        previewVideo.load();

    }


    /* =========================================================
       SHOW IMAGE
       ========================================================= */

    function showImage(src) {

        stopVideo();

        previewImg.src = src;

        previewImg.style.display = 'block';

    }


    /* =========================================================
       SHOW VIDEO
       ========================================================= */

    function showVideo(videoSrc, fallbackImage) {

        if (activeVideoSrc !== videoSrc) {

            previewVideo.pause();

            activeVideoSrc = videoSrc;

            previewVideo.src = videoSrc;

            previewVideo.load();

        }

        // Keep the image visible until the video is ready.

        if (fallbackImage) {

            previewImg.src = fallbackImage;

        }

        previewImg.style.display = 'block';

        previewVideo.style.display = 'none';

        previewVideo.onloadeddata = function () {

            if (!isHovering || activeVideoSrc !== videoSrc) return;

            previewVideo.style.display = 'block';

            previewImg.style.display = 'none';

        };

        previewVideo.onerror = function () {

            if (activeVideoSrc !== videoSrc) return;

            previewVideo.style.display = 'none';

            previewImg.style.display = 'block';

        };

        previewVideo.currentTime = 0;

        const playPromise = previewVideo.play();

        if (playPromise !== undefined) {

            playPromise.catch(function () {

                if (activeVideoSrc !== videoSrc) return;

                previewVideo.style.display = 'none';

                previewImg.style.display = 'block';

            });

        }

    }


    /* =========================================================
       IMAGE PRELOADING & HOVER EVENTS
       ========================================================= */

    items.forEach((item) => {

        const src = item.getAttribute('data-image');

        if (src) {

            const preload = new Image();

            preload.src = src;

        }


        /* -----------------------------------------------------
           MOUSE ENTER
           ----------------------------------------------------- */

        item.addEventListener('mouseenter', (e) => {

            const imageSrc = item.getAttribute('data-image');

            const videoSrc = item.getAttribute('data-video');

            if (!imageSrc && !videoSrc) return;

            isHovering = true;

            if (videoSrc) {

                showVideo(videoSrc, imageSrc);

            } else {

                showImage(imageSrc);

            }

            targetX = e.clientX;
            targetY = e.clientY;

            if (!preview.classList.contains('is-active')) {

                currentX = targetX;
                currentY = targetY;

            }

            preview.classList.add('is-active');

        });


        /* -----------------------------------------------------
           MOUSE LEAVE
           ----------------------------------------------------- */

        item.addEventListener('mouseleave', () => {

            isHovering = false;

            preview.classList.remove('is-active');

            stopVideo();

        });

    });


    /* =========================================================
       ORIGINAL MOUSE TRACKING
       ========================================================= */

    window.addEventListener('mousemove', (e) => {

        targetX = e.clientX;
        targetY = e.clientY;

    }, { passive: true });


    /* =========================================================
       ORIGINAL SMOOTH FOLLOW ANIMATION
       ========================================================= */

    function animate() {

        currentX += (targetX - currentX) * 0.18;

        currentY += (targetY - currentY) * 0.18;


        /* -----------------------------------------------------
           MEASURE PREVIEW DIMENSIONS
           ----------------------------------------------------- */

        const totalH = (cardEl.offsetHeight || 220) + OFFSET;

        const totalW = (cardEl.offsetWidth || 320) + OFFSET;


        /* -----------------------------------------------------
           AUTOMATIC ABOVE / BELOW POSITIONING
           ----------------------------------------------------- */

        const placeBelow =
            (currentY - totalH - EDGE_PAD) < 0;

        setDirection(placeBelow);


        /* -----------------------------------------------------
           PREVENT RIGHT EDGE OVERFLOW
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
           FINAL POSITION
           ----------------------------------------------------- */

        const drawY = placeBelow
            ? currentY
            : (currentY - totalH);


        preview.style.transform =
            `translate3d(${safeX}px, ${drawY}px, 0)`;


        requestAnimationFrame(animate);

    }


    requestAnimationFrame(animate);

})();