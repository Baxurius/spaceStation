# Virtuelna tura – Istraživačka svemirska stanica (Faza 2)

Ovo je THREE.js projekat (Vite) koji implementira:
- inicijalizaciju scene/kamere i responzivnost,
- ambijentalno + direkciono osvetljenje (Sunce),
- učitavanje tekstura + normal map + sRGB,
- modularno modelovanu stanicu (jedna grupa, bez “lebdećih” delova),
- animacije: spora rotacija stanice + orbitiranje + pokretni paneli + robot ruka,
- OrbitControls + FPV (PointerLock) + kretanje po “tour point” tačkama,
- pozadinu (skydome zvezde + Zemlja),
- klik na module -> prikaz informacija,
- bloom efekat (toggle).

## Pokretanje

1) Instalacija:
```bash
npm install
```

2) Development:
```bash
npm run dev
```

3) Build:
```bash
npm run build
npm run preview
```

## Kontrole
- Orbit: miš (rotacija), scroll (zoom)
- Tour: ◀ ▶ i Auto
- FPV: klik na FPV, zatim klik u canvas da se “zaključa” miš, WASD + Space/Shift, ESC izlaz iz lock-a

## Teksture
Teksture su generisane i nalaze se u `public/textures/`.
