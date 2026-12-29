/* ============================================================================
 * ssinfra-ui v20.0 — Zero-Dependency Motion & Craft Kit
 * Implements all 8 requested micro-interaction primitives at 60fps:
 *   1. Liquid Glass optical refraction filter ensure (rdev/liquid-glass style)
 *   2. Motion Spring & FLIP Layout transitions (motiondivision style)
 *   3. NumberFlow digit-rolling odometer reels (barvian/number-flow style)
 *   4. dnd-kit smooth pointer drag-to-reorder + FLIP (clauderic/dnd-kit style)
 *   5. Animate UI spring switches & 3-state morphing buttons (imskyleen style)
 *   6. React Bits staggered title reveal (DavidHDev/react-bits style)
 *   7. Magic UI copy-check morph button & hairline progress rail
 *   8. Centralized Bézier easing registry (gre/bezier-easing style)
 *   + Crisp 14px monochrome SVG line-icon library (zero emoji UI chrome!)
 * ============================================================================ */
(function () {
  'use strict';

  const EASING = Object.freeze({
    spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
    bounce: 'cubic-bezier(0.34, 1.48, 0.56, 1)',
    decel: 'cubic-bezier(0.16, 1, 0.3, 1)',
    hud: 'cubic-bezier(0.2, 0.9, 0.25, 1)',
  });

  const isReduced = () =>
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[m]));

  /* ==================== MONOCHROME 14PX SVG LINE ICONS ==================== */
  const ICON_PATHS = {
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    prev: '<polyline points="15 18 9 12 15 6"/>',
    next: '<polyline points="9 18 15 12 9 6"/>',
    bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    bubble: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8z"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    chevronDown: '<polyline points="6 9 12 15 18 9"/>',
    chevronUp: '<polyline points="18 15 12 9 6 15"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    flask: '<path d="M10 2v7.31"/><path d="M14 9.3V2"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/>',
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    shuffle: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    town: '<path d="M3 21h18"/><path d="M5 21V9l5-3v15"/><path d="M14 21V5l5 3v13"/><path d="M8 12h1M8 16h1M16 10h1M16 14h1"/>',
  };

  function icon(name, size = 14, extraClass = '') {
    const body = ICON_PATHS[name] || ICON_PATHS.compass;
    const cls = extraClass ? `v20-ico ${extraClass}` : 'v20-ico';
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  /* ==================== 1. LIQUID GLASS FILTER ENSURE ==================== */
  function ensureLiquidGlassFilter() {
    if (document.getElementById('v20-liquid-glass')) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
    svg.innerHTML = `
      <defs>
        <filter id="v20-liquid-glass" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.022" numOctaves="2" seed="11" result="noise"/>
          <feGaussianBlur in="noise" stdDeviation="2.2" result="softNoise"/>
          <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="7" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
    `;
    (document.body || document.documentElement).appendChild(svg);
  }

  /* ==================== 2. MOTION SPRING & FLIP LAYOUT ==================== */
  function flip(elements, mutateFn, opts = {}) {
    const duration = opts.duration || 360;
    const easing = opts.easing || EASING.spring;
    const list = Array.from(elements || []).filter((el) => el && el.getBoundingClientRect);

    if (isReduced() || !list.length) {
      if (typeof mutateFn === 'function') mutateFn();
      return;
    }

    const first = new Map();
    list.forEach((el) => {
      first.set(el, el.getBoundingClientRect());
    });

    if (typeof mutateFn === 'function') mutateFn();

    list.forEach((el) => {
      if (!el.isConnected) return;
      const a = first.get(el);
      const b = el.getBoundingClientRect();
      if (!a || (a.width === 0 && a.height === 0) || (b.width === 0 && b.height === 0)) return;
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

      if (typeof el.animate === 'function') {
        el.animate(
          [
            { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)` },
            { transform: 'translate3d(0px, 0px, 0px)' },
          ],
          { duration, easing }
        );
      } else {
        el.style.transition = 'none';
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        el.getBoundingClientRect();
        el.style.transition = `transform ${duration}ms ${easing}`;
        el.style.transform = '';
      }
    });
  }

  function animateExpand(el, duration = 320) {
    if (!el || isReduced() || typeof el.animate !== 'function') return;
    el.animate(
      [
        { opacity: 0, transform: 'translateY(-6px)' },
        { opacity: 1, transform: 'translateY(0px)' },
      ],
      { duration, easing: EASING.spring }
    );
  }

  /* ==================== 3. NUMBERFLOW DIGIT-ROLLING ODOMETER ==================== */
  function buildReelHtml(digitChar) {
    const idx = Math.max(0, Math.min(9, parseInt(digitChar, 10) || 0));
    let digits = '';
    for (let i = 0; i <= 9; i++) {
      digits += `<span>${i}</span>`;
    }
    return `<span class="v20-nf-digit" data-v20-digit="${idx}"><span class="v20-nf-strip" style="transform:translateY(-${idx * 10}%)">${digits}</span></span>`;
  }

  function renderNumberFlow(el, formattedStr) {
    if (!el) return;
    const text = String(formattedStr ?? '');
    const chars = Array.from(text);
    const prev = el.dataset.v20NfVal || '';

    // Fast path: identical value
    if (prev === text && el.classList.contains('v20-nf')) return;

    // If same structural mask (same length & digit positions), smoothly roll ONLY changed reels!
    const prevChars = Array.from(prev);
    const sameShape =
      el.classList.contains('v20-nf') &&
      prevChars.length === chars.length &&
      chars.every((ch, i) => (/\d/.test(ch)) === (/\d/.test(prevChars[i])));

    if (sameShape) {
      const slots = el.children;
      if (slots.length === chars.length) {
        chars.forEach((ch, i) => {
          const slot = slots[i];
          if (/\d/.test(ch)) {
            const idx = parseInt(ch, 10);
            if (slot.dataset.v20Digit !== String(idx)) {
              slot.dataset.v20Digit = String(idx);
              const strip = slot.firstElementChild;
              if (strip) {
                strip.style.transform = `translateY(-${idx * 10}%)`;
              }
            }
          } else if (slot.textContent !== ch) {
            slot.textContent = ch;
          }
        });
        el.dataset.v20NfVal = text;
        el.setAttribute('aria-label', text);
        return;
      }
    }

    // Structural render (initial or digit-count change)
    el.classList.add('v20-nf');
    el.setAttribute('aria-label', text);
    const html = chars
      .map((ch) =>
        /\d/.test(ch)
          ? buildReelHtml(ch)
          : `<span class="v20-nf-sym">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`
      )
      .join('');
    el.innerHTML = html;
    el.dataset.v20NfVal = text;
  }

  /* ==================== 4. DND-KIT SMOOTH DRAG-TO-REORDER ==================== */
  function makeSortable(container, opts = {}) {
    if (!container || container._v20SortBound) return;
    container._v20SortBound = true;
    const itemSelector = opts.itemSelector || '[data-sort-id]';
    const handleSelector = opts.handleSelector || '.v20-drag-handle';
    const onReorder = typeof opts.onReorder === 'function' ? opts.onReorder : () => {};

    container.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      const handle = ev.target.closest(handleSelector);
      const item = ev.target.closest(itemSelector);
      if (!item || !container.contains(item)) return;
      // Ignore interactive controls inside the item unless clicking the explicit drag handle
      if (!handle && ev.target.closest('button, input, select, textarea, a, label')) return;

      ev.preventDefault();
      const startY = ev.clientY;
      const itemRect = item.getBoundingClientRect();
      let ghost = null;
      let active = false;

      const beginDrag = () => {
        active = true;
        item.classList.add('v20-sort-placeholder');
        ghost = item.cloneNode(true);
        ghost.classList.remove('v20-sort-placeholder');
        ghost.classList.add('v20-sort-ghost');
        ghost.style.width = `${itemRect.width}px`;
        ghost.style.height = `${itemRect.height}px`;
        ghost.style.left = `${itemRect.left}px`;
        ghost.style.top = `${itemRect.top}px`;
        document.body.appendChild(ghost);
        document.body.classList.add('v20-sorting-active');
      };

      const onMove = (mv) => {
        const dy = mv.clientY - startY;
        if (!active) {
          if (Math.abs(dy) < 4) return;
          beginDrag();
        }
        if (ghost) {
          ghost.style.transform = `translate3d(0, ${dy}px, 0) scale(1.015)`;
        }
        const siblings = Array.from(container.querySelectorAll(itemSelector));
        const pointerY = mv.clientY;
        for (const sib of siblings) {
          if (sib === item) continue;
          const r = sib.getBoundingClientRect();
          const mid = r.top + r.height / 2;
          const itemIdx = siblings.indexOf(item);
          const sibIdx = siblings.indexOf(sib);
          if ((sibIdx < itemIdx && pointerY < mid) || (sibIdx > itemIdx && pointerY > mid)) {
            flip(siblings, () => {
              if (sibIdx < itemIdx) container.insertBefore(item, sib);
              else container.insertBefore(item, sib.nextSibling);
            }, { duration: 240, easing: EASING.spring });
            break;
          }
        }
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        document.body.classList.remove('v20-sorting-active');
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        if (active) {
          item.classList.remove('v20-sort-placeholder');
          const order = Array.from(container.querySelectorAll(itemSelector))
            .map((el) => el.getAttribute('data-sort-id') || el.dataset.sortId)
            .filter(Boolean);
          onReorder(order);
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
  }

  /* ==================== 5. ANIMATE UI SWITCH & 3-STATE MORPH BUTTON ==================== */
  function createSwitchHtml({ id, checked, label, sub, dataAttr = '' }) {
    return `
      <label class="v20-switch-row" ${id ? `for="${esc(id)}"` : ''}>
        <span class="v20-switch-copy">
          <span class="v20-switch-label">${esc(label)}</span>
          ${sub ? `<span class="v20-switch-sub">${esc(sub)}</span>` : ''}
        </span>
        <span class="v20-switch">
          <input type="checkbox" ${id ? `id="${esc(id)}"` : ''} ${checked ? 'checked' : ''} ${dataAttr}/>
          <span class="v20-switch-track"><span class="v20-switch-thumb"></span></span>
        </span>
      </label>
    `;
  }

  function setButtonState(btn, state, labels = {}) {
    if (!btn) return;
    if (!btn.dataset.v20IdleHtml) {
      btn.dataset.v20IdleHtml = btn.innerHTML;
    }
    btn.classList.add('v20-morph-btn');
    btn.dataset.state = state;

    if (state === 'loading') {
      btn.disabled = true;
      btn.innerHTML = `<span class="v20-spinner" aria-hidden="true"></span><span>${esc(labels.loading || '处理中…')}</span>`;
    } else if (state === 'done') {
      btn.disabled = false;
      btn.innerHTML = `<span class="v20-check-draw" aria-hidden="true">${icon('check', 14)}</span><span>${esc(labels.done || '已完成')}</span>`;
      clearTimeout(btn._v20MorphTimer);
      btn._v20MorphTimer = setTimeout(() => {
        if (btn.dataset.state === 'done') {
          btn.dataset.state = 'idle';
          btn.innerHTML = labels.idle || btn.dataset.v20IdleHtml;
        }
      }, labels.holdMs || 1800);
    } else {
      clearTimeout(btn._v20MorphTimer);
      btn.disabled = false;
      btn.innerHTML = labels.idle || btn.dataset.v20IdleHtml;
    }
  }

  /* ==================== 6. REACT BITS STAGGERED TITLE REVEAL ==================== */
  function splitReveal(el, opts = {}) {
    if (!el || isReduced()) return;
    const text = (el.textContent || '').trim();
    if (!text || el.dataset.v20Revealed === text) return;
    el.dataset.v20Revealed = text;
    el.setAttribute('aria-label', text);
    const hasCjk = /[\u4e00-\u9fff]/.test(text);
    const tokens = hasCjk ? Array.from(text) : text.split(/(\s+)/);
    const step = opts.stepMs || (hasCjk ? 22 : 34);
    el.innerHTML = tokens
      .map((tok, i) => {
        if (/^\s+$/.test(tok)) return tok;
        const d = Math.min(i * step, 380);
        return `<span class="v20-split-tok" style="animation-delay:${d}ms" aria-hidden="true">${esc(tok)}</span>`;
      })
      .join('');
  }

  /* ==================== 7. MAGIC UI COPY-CHECK BUTTON & PROGRESS RAIL ==================== */
  function bindCopyButton(btn, getText, opts = {}) {
    if (!btn || btn._v20CopyBound) return;
    btn._v20CopyBound = true;
    const idleLabel = opts.idleLabel || btn.dataset.copyLabel || '';
    const doneLabel = opts.doneLabel || '已复制';
    btn.classList.add('v20-copy-btn');
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const raw = typeof getText === 'function' ? getText() : String(getText || '');
      const finish = () => {
        btn.classList.add('is-copied');
        const orig = btn.innerHTML;
        btn.innerHTML = `${icon('check', 13)}${doneLabel ? `<span>${esc(doneLabel)}</span>` : ''}`;
        clearTimeout(btn._v20CopyTimer);
        btn._v20CopyTimer = setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.innerHTML = idleLabel ? `${icon('copy', 13)}<span>${esc(idleLabel)}</span>` : orig;
        }, 1600);
        if (typeof opts.onCopy === 'function') opts.onCopy(raw);
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(raw).then(finish).catch(finish);
      } else {
        try {
          const ta = document.createElement('textarea');
          ta.value = raw;
          ta.style.cssText = 'position:fixed;opacity:0;';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        } catch (_) {
          // ignore
        }
        finish();
      }
    });
  }

  function renderProgressRail(steps, activeIndex, completedSet) {
    const total = Math.max(1, steps.length - 1);
    const pct = Math.max(0, Math.min(100, (activeIndex / total) * 100));
    return `
      <nav class="v20-progress-rail" aria-label="Configuration Steps">
        <div class="v20-rail-track"><div class="v20-rail-fill" style="width:${pct.toFixed(1)}%"></div></div>
        <div class="v20-rail-nodes">
          ${steps.map((s, idx) => {
            const isAct = idx === activeIndex;
            const isDone = completedSet && completedSet.has(s.step_id);
            return `
              <button type="button" class="v20-rail-node ${isAct ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" data-v20-rail-step="${esc(s.step_id)}">
                <span class="v20-rail-num">${isDone && !isAct ? icon('check', 11) : `0${idx + 1}`}</span>
                <span class="v20-rail-lbl">${esc(s.shortLabel || s.title)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </nav>
    `;
  }

  /* ==================== BOOT ==================== */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureLiquidGlassFilter);
  } else {
    ensureLiquidGlassFilter();
  }

  window.V20Motion = {
    EASING,
    icon,
    ensureLiquidGlassFilter,
    flip,
    animateExpand,
    renderNumberFlow,
    makeSortable,
    createSwitchHtml,
    setButtonState,
    splitReveal,
    bindCopyButton,
    renderProgressRail,
  };
})();
