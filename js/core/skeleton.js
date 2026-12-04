(function (window) {
  'use strict';

  const DEFAULT_MIN_MS = 240;
  const IMAGE_FALLBACK_MS = 1200;
  const activeTokens = new Map();

  function cancelPending(viewId) {
    const prev = activeTokens.get(viewId);
    if (!prev) return;
    prev.cancelled = true;
    if (prev.minTimer) clearTimeout(prev.minTimer);
    if (prev.imgTimer) clearTimeout(prev.imgTimer);
    if (prev.cleanupImg) prev.cleanupImg();
    activeTokens.delete(viewId);
  }

  function show(viewId) {
    const viewEl = document.getElementById(viewId);
    if (!viewEl) return;
    cancelPending(viewId);
    viewEl.classList.add('is-loading');
  }

  function reveal(viewId, imgEl = null, minMs = DEFAULT_MIN_MS) {
    const viewEl = document.getElementById(viewId);
    if (!viewEl) return;

    cancelPending(viewId);

    const token = {
      cancelled: false,
      minTimer: null,
      imgTimer: null,
      cleanupImg: null,
    };
    activeTokens.set(viewId, token);

    const delay = typeof minMs === 'number' && minMs >= 0 ? minMs : DEFAULT_MIN_MS;
    const waitForImg = Boolean(imgEl && imgEl.getAttribute('src') && !imgEl.complete);

    let minDone = delay === 0;
    let imgDone = !waitForImg;

    function finish() {
      if (token.cancelled) return;
      if (!minDone || !imgDone) return;
      cancelPending(viewId);
      viewEl.classList.remove('is-loading');
    }

    if (!minDone) {
      token.minTimer = setTimeout(() => {
        minDone = true;
        finish();
      }, delay);
    }

    if (waitForImg) {
      const onImgDone = () => {
        if (token.cleanupImg) {
          token.cleanupImg();
          token.cleanupImg = null;
        }
        if (token.imgTimer) {
          clearTimeout(token.imgTimer);
          token.imgTimer = null;
        }
        imgDone = true;
        finish();
      };

      imgEl.addEventListener('load', onImgDone, { once: true });
      imgEl.addEventListener('error', onImgDone, { once: true });
      token.cleanupImg = () => {
        imgEl.removeEventListener('load', onImgDone);
        imgEl.removeEventListener('error', onImgDone);
      };

      token.imgTimer = setTimeout(() => {
        onImgDone();
      }, IMAGE_FALLBACK_MS);
    }

    if (minDone && imgDone) {
      finish();
    }
  }

  window.MakanSkeleton = {
    show,
    reveal,
  };
})(window);
