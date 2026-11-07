import { Localized } from '../../i18n/Language'
'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

import './AccordionGallery.css';

gsap.registerPlugin(useGSAP);

const DEFAULT_ITEMS = [
  { image: 'https://picsum.photos/id/1015/900/1200', label: 'Canyon', link: '#' },
  { image: 'https://picsum.photos/id/1018/900/1200', label: 'Ridgeline', link: '#' },
  { image: 'https://picsum.photos/id/1039/900/1200', label: 'Falls', link: '#' },
  { image: 'https://picsum.photos/id/1043/900/1200', label: 'Harbour', link: '#' },
  { image: 'https://picsum.photos/id/1044/900/1200', label: 'Skyline', link: '#' }
];

const AccordionGallery = ({
  items = DEFAULT_ITEMS,
  defaultIndex = 2,
  accentColor = '#ffffff',
  overlayColor = '#060010',
  textColor = '#ffffff',
  height = 460,
  gap = 10,
  radius = 16,
  expandRatio = 0.52,
  orientation = 'horizontal',
  duration = 0.6,
  ease = 'power3.out',
  parallax = 0.5,
  tilt = 8,
  trigger = 'hover',
  showLabels = true,
  grayscale = true,
  entranceActive = true,
  onItemClick,
  className = ''
}) => {
  const rootRef = useRef(null);
  const panelRefs = useRef([]);
  const mediaRefs = useRef([]);
  const tlRef = useRef(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);
  const layoutRef = useRef(null);

  const vertical = orientation === 'vertical';
  const count = items.length;
  const [active, setActive] = useState(-1);
  const [imageBox, setImageBox] = useState(null);

  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  useGSAP(() => {
    const gallery = rootRef.current;
    if (!gallery) return;
    setActive(-1);
    const offset = Math.max(0, window.innerWidth - gallery.getBoundingClientRect().left);
    if (!entranceActive) {
      gsap.set(gallery, { x: offset });
      return;
    }
    gsap.fromTo(gallery,
      { x: prefersReduced ? 0 : offset },
      { x: 0, duration: prefersReduced ? 0 : 1.5, ease: 'power3.out',
        onComplete: () => setActive(Math.min(Math.max(defaultIndex, 0), count - 1)) }
    );
  }, { scope: rootRef, dependencies: [entranceActive, count, defaultIndex, prefersReduced], revertOnUpdate: true });

  const applyLayout = useCallback(
    animate => {
      const panels = panelRefs.current;
      if (!panels.length) return;

      const r = Math.min(Math.max(expandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
      const mediaSize = mediaSizeRef.current;
      const total = Math.max(120, (vertical ? rootRef.current.clientHeight : rootRef.current.clientWidth) - gap * (count - 1));
      const expandedFont = Math.min(62.4, Math.max(15.6, total * r * 0.13));
      const narrowFont = Math.min(62.4, Math.max(15.6, total * (1 - r) / Math.max(1, count - 1) * 0.13));
      rootRef.current.style.setProperty('--ag-label-size', `${expandedFont}px`);

      tlRef.current?.kill();
      const dur = animate && !prefersReduced ? duration : 0;
      const tl = gsap.timeline();

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];

        const rot = isActive ? 0 : i < active ? tilt : -tilt;
        const rotProp = vertical ? { rotateX: -rot } : { rotateY: rot };

        tl.to(panel, { flexGrow: isActive ? grow : 1, ...rotProp, duration: dur, ease }, 0);
        tl.to(panel.querySelector('.ag-panel__text'), { scale: isActive ? 1 : narrowFont / expandedFont, duration: dur, ease }, 0);

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - i));
          const shift = drift * parallax * mediaSize * 0.06;
          const gray = grayscale ? (isActive ? 0 : 1) : 0;
          tl.to(
            media,
            {
              xPercent: -50,
              yPercent: -50,
              x: vertical ? 0 : isActive ? 0 : shift,
              y: vertical ? (isActive ? 0 : shift) : 0,
              '--ag-gray': gray,
              '--ag-dim': isActive ? 0 : 0.50,
              duration: dur,
              ease
            },
            0
          );
        }

      });

      tlRef.current = tl;
    },
    [
      active,
      count,
      expandRatio,
      duration,
      ease,
      vertical,
      tilt,
      parallax,
      grayscale,
      prefersReduced,
      gap
    ]
  );
  layoutRef.current = applyLayout;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const total = vertical ? rect.height : rect.width;
      const usable = Math.max(total - gap * (count - 1), 120);
      const size = Math.max(140, usable * Math.min(Math.max(expandRatio, 0.2), 0.9) * 1.22);
      mediaSizeRef.current = size;
      el.style.setProperty('--ag-media-size', `${size}px`);
      // The image spans the expanded media area even inside a narrow panel.
      // Size for that area and object-fit: cover, so expansion never swaps a blurry crop.
      const stacked = vertical || window.innerWidth <= 520;
      const width = Math.ceil(stacked ? rect.width : size);
      const imageHeight = Math.ceil(stacked ? size : rect.height);
      setImageBox(previous => previous?.width === width && previous?.height === imageHeight
        ? previous : { width, height: imageHeight });
      layoutRef.current?.(false);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gap, count, expandRatio, vertical]);

  useEffect(() => {
    applyLayout(!firstRunRef.current);
    firstRunRef.current = false;
  }, [applyLayout]);

  useEffect(
    () => () => {
      tlRef.current?.kill();
    },
    []
  );

  const handleEnter = i => {
    if (active >= 0 && trigger === 'hover') setActive(i);
  };

  const handleClick = (i, e) => {
    if (active < 0) { e.preventDefault(); return; }
    if (onItemClick) {
      e.preventDefault();
      setActive(i);
      onItemClick(items[i]);
      return;
    }
    if (i !== active) {
      e.preventDefault();
      setActive(i);
    }
  };

  const handleKeyDown = (i, e) => {
    if (active < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i + 1) % count);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i - 1 + count) % count);
    }
  };

  return (
    <Localized>{(<div
      ref={rootRef}
      className={`accordion-gallery${vertical ? ' accordion-gallery--vertical' : ''}${!grayscale ? ' accordion-gallery--color' : ''}${className ? ` ${className}` : ''}`}
      style={{
        '--ag-accent': accentColor,
        '--ag-overlay': overlayColor,
        '--ag-text': textColor,
        '--ag-gap': `${gap}px`,
        '--ag-radius': `${radius}px`,
        height: vertical ? `${Math.round(height * 1.6)}px` : `${height}px`
      }}
      role="list"
      aria-label="Image accordion gallery"
    >
      {items.map((item, i) => {
        const isActive = i === active;
        const Tag = item.link ? 'a' : 'div';
        return (
          <Tag
            key={i}
            ref={el => { panelRefs.current[i] = el }}
            className={`ag-panel${isActive ? ' ag-panel--active' : ''}`}
            style={{ borderRadius: `${radius}px` }}
            href={item.link || undefined}
            onClick={e => handleClick(i, e)}
            onMouseEnter={() => handleEnter(i)}
            onFocus={() => { if (active >= 0) setActive(i); }}
            onKeyDown={e => handleKeyDown(i, e)}
            role="listitem"
            tabIndex={0}
            aria-current={isActive ? 'true' : undefined}
            aria-label={item.label}
          >
            <span className="ag-panel__frame">
              <span className="ag-panel__media" ref={el => { mediaRefs.current[i] = el }}>
                {(!item.srcSet || imageBox) && <img
                  src={item.image}
                  srcSet={item.srcSet}
                  sizes={item.srcSet && imageBox ? `${Math.ceil(Math.max(imageBox.width, imageBox.height / (item.ratio || 1)))}px` : undefined}
                  alt={item.alt || item.label || ''}
                  decoding="async"
                  draggable="false"
                />}
              </span>
              <span className="ag-panel__overlay" aria-hidden="true" />
            </span>
            {showLabels && (
              <span className="ag-panel__label" aria-hidden="true">
                <span className="ag-panel__text">
                  {item.label}
                </span>
                {item.description && isActive && (
                  <span className="ag-panel__description">{item.description}</span>
                )}
              </span>
            )}
          </Tag>
        );
      })}
    </div>)}</Localized>
  );
};

export default AccordionGallery;
