import { useRef } from 'react';

// Reusable swipe gesture helper (touch + mouse drag, vertical-scroll safe)
export function useSwipeSlides(count, activeIndex, onChange) {
  const startRef = useRef(null);

  const onStart = (x, y) => {
    startRef.current = { x, y, t: Date.now() };
  };

  const onEnd = (x, y) => {
    if (!startRef.current) return;
    const dx = x - startRef.current.x;
    const dy = y - startRef.current.y;
    const dt = Date.now() - startRef.current.t;
    startRef.current = null;

    // Require clear horizontal swipe (not vertical scroll or tiny tap)
    if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.2 || dt > 900) return;

    if (dx < 0) {
      // Swiped left -> bring right orb to center
      onChange((activeIndex + 1) % count, 'left');
    } else {
      // Swiped right -> bring left orb to center
      onChange((activeIndex - 1 + count) % count, 'right');
    }
  };

  return {
    onTouchStart: (e) => {
      const t = e.touches[0];
      if (t) onStart(t.clientX, t.clientY);
    },
    onTouchEnd: (e) => {
      const t = e.changedTouches[0];
      if (t) onEnd(t.clientX, t.clientY);
    },
    onPointerDown: (e) => {
      if (e.pointerType === 'touch') return; // handled by touch events
      onStart(e.clientX, e.clientY);
    },
    onPointerUp: (e) => {
      if (e.pointerType === 'touch') return;
      onEnd(e.clientX, e.clientY);
    }
  };
}

// 3-Orb Swipeable Carousel: active orb scales smoothly into center, others sit left & right
export function OrbCarousel({ items, activeIndex, onSelect, caption }) {
  const count = items.length;
  const leftIdx = (activeIndex - 1 + count) % count;
  const rightIdx = (activeIndex + 1) % count;

  const slots = [
    { idx: leftIdx, pos: 'left' },
    { idx: activeIndex, pos: 'center' },
    { idx: rightIdx, pos: 'right' }
  ];

  return (
    <div className="neu-orb-stage">
      <div className="neu-orb-carousel" role="tablist" aria-label="Swipeable section switcher">
        {slots.map(({ idx, pos }) => {
          const item = items[idx];
          const Icon = item.icon;
          const isCenter = pos === 'center';
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isCenter}
              className={`neu-orb ${isCenter ? 'lg' : 'sm'} ${item.accent || ''} orb-slot-${pos}`}
              onClick={() => {
                if (isCenter) {
                  item.onCenterTap?.();
                } else {
                  onSelect(idx, pos === 'right' ? 'left' : 'right');
                }
              }}
              title={item.label}
            >
              <Icon size={isCenter ? 31 : 20} strokeWidth={2.3} />
              {isCenter && item.badge ? (
                <span className="neu-orb-badge mono">{item.badge}</span>
              ) : null}
              {!isCenter && <span className="neu-orb-lbl">{item.label}</span>}
            </button>
          );
        })}
      </div>

      {/* Subtle swipe indicator dots */}
      <div className="orb-dots" aria-hidden="true">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className={`orb-dot ${i === activeIndex ? 'active' : ''}`}
            onClick={() => onSelect(i, i > activeIndex ? 'left' : 'right')}
            tabIndex={-1}
          />
        ))}
      </div>

      {caption && <p className="neu-hero-caption">{caption}</p>}
    </div>
  );
}
