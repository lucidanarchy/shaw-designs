

(function () {
  const preview = document.getElementById('shawHudPreview');
  const previewImg = document.getElementById('shawHudPreviewImg');
  const lineEl = preview ? preview.querySelector('.shaw-hud-preview__line') : null;
  const dotEl = preview ? preview.querySelector('.shaw-hud-preview__dot') : null;
  const segEl = preview ? preview.querySelector('.shaw-hud-preview__seg') : null;
  const cardEl = preview ? preview.querySelector('.shaw-hud-preview__card') : null;
  const items = document.querySelectorAll('.shaw-word-divider__item[data-image]');

  if (!preview || !previewImg || !cardEl || !items.length) return;

  const OFFSET = 44;
  const EDGE_PAD = 16;
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;
  let isHovering = false;

  function setDirection(below) {
    preview.classList.toggle('is-below', below);

    if (below) {
      // Card sits below cursor: anchor at (currentX, currentY)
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
      // Card sits above cursor: line connects up-right to bottom-left of card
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

  items.forEach((item) => {
    const src = item.getAttribute('data-image');
    if (src) {
      const preload = new Image();
      preload.src = src;
    }

    item.addEventListener('mouseenter', (e) => {
      const src = item.getAttribute('data-image');
      if (!src) return;
      previewImg.src = src;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isHovering) {
        currentX = targetX;
        currentY = targetY;
      }
      isHovering = true;
      preview.classList.add('is-active');
    });

    item.addEventListener('mouseleave', () => {
      isHovering = false;
      preview.classList.remove('is-active');
    });
  });

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  }, { passive: true });

  function animate() {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;

    // Measure card + offset height (300x200 img + 20px padding + 44px leader = ~264px)
    const totalH = (cardEl.offsetHeight || 220) + OFFSET;
    const totalW = (cardEl.offsetWidth || 320) + OFFSET;

    // Flip below if there isn't enough room above the cursor
    const placeBelow = (currentY - totalH - EDGE_PAD) < 0;
    setDirection(placeBelow);

    // Clamp horizontally so the right edge never clips off-screen
    const clampedX = Math.min(currentX, window.innerWidth - totalW - EDGE_PAD);
    const safeX = Math.max(EDGE_PAD, clampedX);

    // When above, transform shifts up by totalH so bottom aligns with cursorY
    const drawY = placeBelow ? currentY : (currentY - totalH);

    preview.style.transform = `translate3d(${safeX}px, ${drawY}px, 0)`;

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();