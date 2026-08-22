import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* 1 · LENIS smooth scroll, synced to the GSAP ticker                  */
/* ------------------------------------------------------------------ */
const lenis = new Lenis({
  duration: 1.15,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: !prefersReduced,
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// anchor links route through lenis so easing is consistent
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target as HTMLElement, { offset: 0 });
  });
});

/* ------------------------------------------------------------------ */
/* 2 · LOADER — count up, then reveal the page                         */
/* ------------------------------------------------------------------ */
const loader = document.getElementById('loader');
const loadNum = document.getElementById('loadNum');
const loadBar = document.getElementById('loadBar');

const bootPage = () => {
  document.documentElement.classList.add('is-loaded');
  document.body.removeAttribute('data-loading');
  ScrollTrigger.refresh();
};

if (loader && loadNum && loadBar && !prefersReduced) {
  const state = { n: 0 };
  gsap.to(state, {
    n: 100,
    duration: 1.4,
    ease: 'power2.inOut',
    onUpdate: () => {
      loadNum.textContent = String(Math.round(state.n));
      loadBar.style.width = `${state.n}%`;
    },
    onComplete: () => {
      gsap.to(loader, {
        yPercent: -101,
        duration: 0.9,
        ease: 'power3.inOut',
        delay: 0.15,
        onComplete: () => {
          loader.remove();
          heroIntro();
        },
      });
    },
  });
} else {
  loader?.remove();
  heroIntro();
}

/* ------------------------------------------------------------------ */
/* 3 · HERO intro + parallax                                           */
/* ------------------------------------------------------------------ */
function heroIntro() {
  const lines = document.querySelectorAll('.hero__line > span');
  if (!lines.length) return;

  if (prefersReduced) {
    gsap.set(lines, { yPercent: 0 });
    return;
  }

  gsap.fromTo(
    lines,
    { yPercent: 110 },
    {
      yPercent: 0,
      duration: 1.2,
      ease: 'expo.out',
      stagger: 0.09,
      delay: 0.1,
    },
  );
}

// hero image drifts slower than the scroll
document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
  const depth = parseFloat(el.dataset.parallax ?? '0.12');
  gsap.set(el, { scale: 1 + Math.abs(depth) * 0.6 });
  gsap.to(el, {
    yPercent: depth * 100,
    ease: 'none',
    scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
  });
});

// hero content fades up as it leaves
gsap.to('.hero__content', {
  yPercent: -14,
  opacity: 0.25,
  ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'bottom bottom', end: 'bottom 30%', scrub: true },
});

/* ------------------------------------------------------------------ */
/* 4 · TICKER marquee (velocity nudged by scroll)                      */
/* ------------------------------------------------------------------ */
{
  const track = document.getElementById('tickerTrack');
  if (track) {
    if (prefersReduced) {
      // static strip
    } else {
      const tween = gsap.to(track, { xPercent: -50, ease: 'none', duration: 22, repeat: -1 });
      let lastV = 0;
      lenis.on('scroll', ({ velocity }: { velocity: number }) => {
        // scroll direction/speed skews the marquee, then it settles back
        lastV = velocity;
      });
      gsap.ticker.add(() => {
        const skewTarget = gsap.utils.clamp(-8, 8, lastV * 0.35);
        tween.timeScale(gsap.utils.interpolate(tween.timeScale(), lastV < -1 ? 3 : lastV > 1 ? -1.5 : 1, 0.06));
        gsap.set(track, { skewX: skewTarget });
        lastV *= 0.92;
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* 5 · GENERIC reveals (.rv elements)                                  */
/* ------------------------------------------------------------------ */
document.querySelectorAll('.rv').forEach((el) => {
  ScrollTrigger.create({
    trigger: el,
    start: 'top 88%',
    once: true,
    onEnter: () => el.classList.add('is-inview'),
  });
});

/* ------------------------------------------------------------------ */
/* 6 · MANIFESTO — lines light up while passing through centre         */
/* ------------------------------------------------------------------ */
{
  const lines = document.querySelectorAll('.m-line > span');
  if (lines.length && !prefersReduced) {
    lines.forEach((line) => {
      gsap.fromTo(
        line,
        { opacity: 0.14, yPercent: 18 },
        {
          opacity: 1,
          yPercent: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: line,
            start: 'top 85%',
            end: 'top 45%',
            scrub: true,
          },
        },
      );
    });
  }
}

/* ------------------------------------------------------------------ */
/* 7 · COLLECTION — pinned horizontal scroll (desktop only)            */
/* ------------------------------------------------------------------ */
{
  const track = document.getElementById('colTrack');
  const viewport = track?.parentElement;
  if (track && viewport) {
    ScrollTrigger.matchMedia({
      '(min-width: 861px)': () => {
        const distance = () => track.scrollWidth - window.innerWidth;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: viewport,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        // subtle counter-parallax inside each panel figure
        track.querySelectorAll('.panel__fig img').forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -7 },
            {
              xPercent: 7,
              ease: 'none',
              scrollTrigger: {
                trigger: img,
                containerAnimation: tween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          );
        });
        return () => {
          gsap.set(track, { clearProps: 'x' });
        };
      },
    });
  }
}

/* ------------------------------------------------------------------ */
/* 8 · CUSTOM CURSOR                                                   */
/* ------------------------------------------------------------------ */
{
  const cursor = document.getElementById('cursor');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (cursor && fine) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.32, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.32, ease: 'power3.out' });
    window.addEventListener('pointermove', (e) => xTo(e.clientX), { passive: true });
    window.addEventListener('pointermove', (e) => yTo(e.clientY), { passive: true });

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => cursor.classList.add('is-active'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));
    });
  } else {
    cursor?.remove();
  }
}
