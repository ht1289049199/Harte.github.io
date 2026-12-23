(() => {
  const cards = [...document.querySelectorAll('[data-draggable]')];
  const visual = document.querySelector('.hero-visual');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let topLayer = 10;

  const resetCards = () => {
    cards.forEach((card) => {
      card.style.setProperty('--drag-x', '0px');
      card.style.setProperty('--drag-y', '0px');
      card.style.zIndex = card.dataset.layer;
      card.classList.remove('is-dragging');
    });
  };

  const keepInsideVisual = (card, x, y) => {
    const visualBounds = visual.getBoundingClientRect();
    const cardBounds = card.getBoundingClientRect();
    const scaleX = visualBounds.width / visual.offsetWidth || 1;
    const scaleY = visualBounds.height / visual.offsetHeight || 1;
    const renderedX = Number.parseFloat(card.style.getPropertyValue('--drag-x')) || 0;
    const renderedY = Number.parseFloat(card.style.getPropertyValue('--drag-y')) || 0;
    const baseLeft = cardBounds.left - renderedX * scaleX;
    const baseTop = cardBounds.top - renderedY * scaleY;
    const padding = 12;

    const minX = (visualBounds.left + padding - baseLeft) / scaleX;
    const maxX = (visualBounds.right - padding - cardBounds.width - baseLeft) / scaleX;
    const minY = (visualBounds.top + padding - baseTop) / scaleY;
    const maxY = (visualBounds.bottom - padding - cardBounds.height - baseTop) / scaleY;

    return {
      x: Math.min(Math.max(x, Math.min(minX, maxX)), Math.max(minX, maxX)),
      y: Math.min(Math.max(y, Math.min(minY, maxY)), Math.max(minY, maxY))
    };
  };

  cards.forEach((card) => {
    let activePointer = null;
    let startPointerX = 0;
    let startPointerY = 0;
    let startCardX = 0;
    let startCardY = 0;
    let currentX = 0;
    let currentY = 0;

    card.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || activePointer !== null) return;

      activePointer = event.pointerId;
      startPointerX = event.clientX;
      startPointerY = event.clientY;
      startCardX = Number.parseFloat(card.style.getPropertyValue('--drag-x')) || 0;
      startCardY = Number.parseFloat(card.style.getPropertyValue('--drag-y')) || 0;
      currentX = startCardX;
      currentY = startCardY;

      card.classList.add('is-dragging');
      card.style.zIndex = ++topLayer;
      card.setPointerCapture(activePointer);
      event.preventDefault();
    });

    card.addEventListener('pointermove', (event) => {
      if (event.pointerId !== activePointer) return;

      const next = keepInsideVisual(
        card,
        startCardX + event.clientX - startPointerX,
        startCardY + event.clientY - startPointerY
      );
      currentX = next.x;
      currentY = next.y;
      card.style.setProperty('--drag-x', `${currentX}px`);
      card.style.setProperty('--drag-y', `${currentY}px`);
    });

    const releaseCard = (event) => {
      if (event.pointerId !== activePointer) return;
      if (card.hasPointerCapture(activePointer)) {
        card.releasePointerCapture(activePointer);
      }
      activePointer = null;
      card.classList.remove('is-dragging');
    };

    card.addEventListener('pointerup', releaseCard);
    card.addEventListener('pointercancel', releaseCard);
    card.addEventListener('lostpointercapture', () => {
      activePointer = null;
      card.classList.remove('is-dragging');
    });

    card.addEventListener('keydown', (event) => {
      const directions = {
        ArrowLeft: [-10, 0],
        ArrowRight: [10, 0],
        ArrowUp: [0, -10],
        ArrowDown: [0, 10]
      };
      const direction = directions[event.key];
      if (!direction) return;

      event.preventDefault();
      const existingX = Number.parseFloat(card.style.getPropertyValue('--drag-x')) || 0;
      const existingY = Number.parseFloat(card.style.getPropertyValue('--drag-y')) || 0;
      const next = keepInsideVisual(card, existingX + direction[0], existingY + direction[1]);
      card.style.setProperty('--drag-x', `${next.x}px`);
      card.style.setProperty('--drag-y', `${next.y}px`);
      card.style.zIndex = ++topLayer;
    });
  });

  if (!reducedMotion.matches) {
    document.documentElement.classList.add('motion-ready');
  }

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) resetCards();
  });
})();
