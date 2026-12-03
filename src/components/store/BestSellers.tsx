'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import { useStore } from './StoreProvider';
import { ProductCard } from './ProductCard';

/** How fast the row glides, in pixels per second. Higher = faster. */
const SPEED = 45;

/** "Most loved" — the cards glide sideways on their own, in an endless loop. */
export function BestSellers() {
  const { products } = useStore();
  const best = products
    .filter((p) => p.badge === 'Bestseller')
    .sort((a, b) => Number(!!b.images.length) - Number(!!a.images.length));
  const reduce = useReducedMotion();

  if (!best.length) return null;
  return (
    <section className="section section-dark" id="bestsellers" aria-labelledby="bsTitle">
      <div className="container mb-[clamp(32px,5vw,56px)]">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow eyebrow-light">Most Loved</p>
            <h2 className="h2" id="bsTitle">The fragrances Ghana<br /><em>keeps coming back for.</em></h2>
          </div>
          <p className="text-[.68rem] uppercase tracking-[.22em] text-ivory/50">{best.length} scents</p>
        </header>
      </div>

      {reduce ? <SwipeRail products={best} /> : <LoopRail products={best} />}

      <div className="container mt-[clamp(40px,6vw,64px)] text-center">
        <Link href="/shop" className="btn btn-ghost-light">View the Full Collection</Link>
      </div>
    </section>
  );
}

type Products = ReturnType<typeof useStore>['products'];

/* ── Endless auto-scrolling row ──────────────────────────────────────── */
function LoopRail({ products }: { products: Products }) {
  const viewport = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLDivElement>(null);
  const loopWidth = useRef(0); // width of one full set of cards
  const x = useMotionValue(0);
  const [paused, setPaused] = useState(false);
  // Starts moving as soon as the row comes into view while scrolling
  const inView = useInView(viewport, { amount: 0.1 });

  useEffect(() => {
    const measure = () => { loopWidth.current = firstSet.current?.offsetWidth ?? 0; };
    measure();
    const ro = new ResizeObserver(measure);
    if (firstSet.current) ro.observe(firstSet.current);
    return () => ro.disconnect();
  }, [products.length]);

  useAnimationFrame((_, delta) => {
    const w = loopWidth.current;
    if (!inView || paused || !w) return;
    let next = x.get() - (SPEED * Math.min(delta, 64)) / 1000; // cap delta so a background tab doesn't jump
    if (next <= -w) next += w; // seamless: the second set is identical, so jump back by one set
    x.set(next);
  });

  const cardWidth = 'clamp(220px, 24vw, 320px)';
  const set = (copy: boolean) => (
    <div
      ref={copy ? undefined : firstSet}
      aria-hidden={copy || undefined}
      inert={copy || undefined}
      className="flex shrink-0 gap-[clamp(16px,2vw,28px)] pr-[clamp(16px,2vw,28px)]"
    >
      {products.map((p, i) => (
        <div key={`${copy ? 'b' : 'a'}-${p.id}`} className="bs-card shrink-0" style={{ width: cardWidth }}>
          <ProductCard product={p} index={i} dark />
        </div>
      ))}
    </div>
  );

  return (
    <div
      ref={viewport}
      className="relative overflow-hidden"
      aria-label="Best sellers — moving row, pauses when you point at it"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {/* soft fade at both edges */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[6vw] bg-linear-to-r from-ink to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[6vw] bg-linear-to-l from-ink to-transparent" />
      <motion.div style={{ x }} className="flex w-max will-change-transform">
        {set(false)}
        {set(true)}
      </motion.div>
    </div>
  );
}

/* ── Reduced motion: a normal swipeable row ──────────────────────────── */
function SwipeRail({ products }: { products: Products }) {
  return (
    <div className="bs-rail" tabIndex={0} aria-label="Best sellers — swipe to see more">
      {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} dark />)}
    </div>
  );
}
