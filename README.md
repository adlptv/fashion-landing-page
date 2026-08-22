# KALA® — Atelier Landing Page

Landing page fashion edisi terbatas, dibangun dengan **Astro 5 + GSAP 3 (ScrollTrigger) + Lenis** smooth scroll.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:4399
```

## Build produksi

```bash
npm run build    # output ke dist/
npm run preview
```

## Struktur

```
src/
├── layouts/Layout.astro        # shell html, loader, custom cursor
├── components/
│   ├── Nav.astro               # navbar blend-difference, jam JKT, menu mobile
│   ├── Hero.astro              # hero full-viewport + marquee ticker
│   ├── Manifesto.astro         # teks yang menyala saat melewati tengah layar
│   ├── Collection.astro        # panel horizontal di-pin (desktop), swipe (mobile)
│   ├── Lookbook.astro          # grid asimetris dengan parallax per gambar
│   ├── Spotlight.astro         # sorotan produk + spesifikasi
│   └── FooterBlock.astro       # nilai brand, pre-order form, footer
├── scripts/main.ts             # Lenis + semua interaksi GSAP
└── styles/global.css           # token desain (OKLCH), tipografi, primitif
public/images/                  # foto editorial (Unsplash)
```

## Interaksi terpasang

- Loader angka 0→100 lalu slide-up, intro judul hero baris-per-baris
- Lenis smooth scroll tersinkron ke `gsap.ticker`; anchor link lewat `lenis.scrollTo`
- Marquee dengan kecepatan/skew bereaksi terhadap velocity scroll
- Koleksi: pin vertikal → geser horizontal (`ScrollTrigger.matchMedia`, ≥861px saja)
- Parallax multi-kedalaman di hero dan lookbook (`data-parallax`)
- Custom cursor membesar di elemen `[data-cursor]`
- Semua animasi hormati `prefers-reduced-motion`

## Kredit foto

Semua foto dari Unsplash (lisensi Unsplash). Ganti dengan foto produk asli sebelum rilis.
