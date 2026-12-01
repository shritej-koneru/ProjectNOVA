import { describe, it, expect } from 'vitest';
import { setActivePalette, getGradientColor, derivePalette, applyPalette, palettes } from '@/data/scene-palettes';

function parseHsl(s: string): [number, number, number] {
  const m = s.trim().match(/^(-?[\d.]+) ([\d.]+)% ([\d.]+)%$/);
  if (!m) throw new Error('bad HSL string: ' + s);
  return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(Math.min(k(n) - 3, 9 - k(n)), 1));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255)) as [number, number, number];
}

function relLum([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a: [number, number, number], b: [number, number, number]): number {
  const L1 = relLum(a), L2 = relLum(b);
  return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.0501);
}

describe('palette gradient', () => {
  it('matches endpoint stops at t=0 and t=1', () => {
    setActivePalette(0);
    expect(getGradientColor(0)).toBe('222 40% 22%');
    expect(getGradientColor(1)).toBe('172 38% 32%');
  });

  it('lands exactly on stop 2 at t=0.5 (5 stops)', () => {
    setActivePalette(0);
    expect(getGradientColor(0.5)).toBe('200 50% 33%');
  });

  it('clamps out-of-range t safely', () => {
    setActivePalette(0);
    expect(getGradientColor(1.05)).toBe('172 38% 32%');
    expect(getGradientColor(-0.5)).toBe('222 40% 22%');
    expect(getGradientColor(0.3)).not.toMatch(/NaN|undefined/);
  });

  it('descends hue monotonically — no wraparound jump 222→172', () => {
    setActivePalette(0);
    let prev = 222;
    for (let i = 1; i <= 200; i++) {
      const [h] = parseHsl(getGradientColor(i / 200));
      expect(h).toBeLessThanOrEqual(prev);
      prev = h;
    }
  });

  it('interpolates every palette without NaN', () => {
    for (let p = 0; p < palettes.length; p++) {
      setActivePalette(p);
      expect(getGradientColor(0)).toBe(palettes[p].stops[0]);
      expect(getGradientColor(1)).toBe(palettes[p].stops[palettes[p].stops.length - 1]);
      expect(getGradientColor(0.5)).not.toMatch(/NaN/);
    }
  });
});

describe('derivePalette + WCAG contrast', () => {
  it('keeps white-on-primary >= 4.5:1 (AA) at every story scene', () => {
    setActivePalette(0);
    const scenes = 10;
    for (let scene = 0; scene < scenes; scene++) {
      const t = scene / (scenes - 1);
      const p = derivePalette(getGradientColor(t));
      const [h, s, l] = parseHsl(p.primary);
      expect(l, `scene ${scene} primary lightness`).toBe(36);
      const ratio = contrast([255, 255, 255], hslToRgb(h, s, l));
      expect(ratio, `scene ${scene} white-on-primary`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('derives background at 16% and foreground at 86% lightness', () => {
    setActivePalette(0);
    const p = derivePalette(getGradientColor(0.4));
    expect(parseHsl(p.background)[2]).toBe(16);
    expect(parseHsl(p.foreground)[2]).toBe(86);
  });
});

describe('applyPalette', () => {
  it('writes exactly the 7 CSS variables', () => {
    const written: Record<string, string> = {};
    (globalThis as Record<string, unknown>).document = {
      documentElement: {
        style: { setProperty: (k: string, v: string) => { written[k] = v; } },
      },
    };

    applyPalette(derivePalette(getGradientColor(0)));

    expect(Object.keys(written).sort()).toEqual([
      '--accent', '--background', '--foreground', '--muted-foreground', '--primary', '--secondary', '--surface',
    ]);
    expect(written['--background']).toBe(derivePalette('222 40% 22%').background);

    delete (globalThis as Record<string, unknown>).document;
  });
});
