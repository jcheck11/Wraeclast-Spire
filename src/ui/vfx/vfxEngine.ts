// 256-particle recycled-pool Canvas VFX engine with floating combat text.

import type { DamageType } from '../../engine/types';

interface Particle {
  active: boolean;
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number;
  size: number; color: string;
  kind: 'spark' | 'ice' | 'ember' | 'bubble' | 'shard' | 'ring';
  gravity: number;
}

interface FloatText {
  active: boolean;
  x: number; y: number;
  text: string;
  color: string;
  life: number;
  crit: boolean;
}

const POOL_SIZE = 256;

export class VfxEngine {
  private particles: Particle[] = [];
  private texts: FloatText[] = [];
  private shakeUntil = 0;

  constructor() {
    for (let i = 0; i < POOL_SIZE; i++) {
      this.particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 2, color: '#fff', kind: 'spark', gravity: 0 });
    }
    for (let i = 0; i < 32; i++) {
      this.texts.push({ active: false, x: 0, y: 0, text: '', color: '#fff', life: 0, crit: false });
    }
  }

  private spawn(): Particle | null {
    for (const p of this.particles) {
      if (!p.active) return p;
    }
    return null;
  }

  slash(x: number, y: number): void {
    const p = this.spawn();
    if (!p) return;
    Object.assign(p, { active: true, x, y, vx: 3, vy: -1, life: 180, maxLife: 180, size: 3, color: '#e8d8b0', kind: 'spark', gravity: 0 });
  }

  slam(x: number, y: number): void {
    for (let i = 0; i < 12; i++) {
      const p = this.spawn();
      if (!p) return;
      const a = (i / 12) * Math.PI * 2;
      Object.assign(p, { active: true, x, y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 2 - 2, life: 400, maxLife: 400, size: 4, color: '#a89070', kind: 'shard', gravity: 0.3 });
    }
    this.shakeUntil = Date.now() + 100;
  }

  hitByType(x: number, y: number, type: DamageType): void {
    const colors: Record<DamageType, [string, string, string]> = {
      Physical: ['#e8d8b0', '#a89070', '#fff2a6'],
      Fire: ['#fff2a6', '#ff6b1a', '#4a140c'],
      Cold: ['#bfeaff', '#6fc4e8', '#2a6a8a'],
      Lightning: ['#eef2ff', '#8ab0ff', '#4a5aff'],
      Chaos: ['#c08ae8', '#6ee87a', '#3a1455'],
    };
    const [c1, c2, c3] = colors[type];
    const count = type === 'Cold' ? 14 : 10;
    for (let i = 0; i < count; i++) {
      const p = this.spawn();
      if (!p) return;
      const a = (i / count) * Math.PI * 2;
      const speed = type === 'Cold' ? 3.5 : 2.5;
      Object.assign(p, {
        active: true, x, y,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 1,
        life: 300, maxLife: 300, size: 3,
        color: [c1, c2, c3][i % 3],
        kind: type === 'Cold' ? 'ice' : type === 'Fire' ? 'ember' : type === 'Chaos' ? 'bubble' : 'spark',
        gravity: type === 'Fire' ? -0.05 : 0.12,
      });
    }
  }

  doomVortex(x: number, y: number): void {
    for (let i = 0; i < 16; i++) {
      const p = this.spawn();
      if (!p) return;
      const a = (i / 16) * Math.PI * 2;
      Object.assign(p, { active: true, x: x + Math.cos(a) * 40, y: y + Math.sin(a) * 40, vx: -Math.cos(a) * 2, vy: -Math.sin(a) * 2, life: 350, maxLife: 350, size: 3, color: '#b06ae8', kind: 'ring', gravity: 0 });
    }
  }

  floatText(x: number, y: number, text: string, crit: boolean): void {
    const t = this.texts.find((tx) => !tx.active);
    if (!t) return;
    Object.assign(t, { active: true, x, y, text, crit, life: 700, color: crit ? '#ffd54a' : '#f0e8d0' });
  }

  cameraShake(): number {
    const remaining = this.shakeUntil - Date.now();
    if (remaining <= 0) return 0;
    return Math.sin(remaining / 20) * 4 * (remaining / 100);
  }

  step(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.x += p.vx * dt / 16;
      p.y += p.vy * dt / 16;
      p.vy += p.gravity * dt / 16;
    }
    for (const t of this.texts) {
      if (!t.active) continue;
      t.life -= dt;
      t.y -= dt * 0.04;
      if (t.life <= 0) t.active = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'ice') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - p.size);
        ctx.lineTo(p.x + p.size, p.y + p.size);
        ctx.lineTo(p.x - p.size, p.y + p.size);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + (1 - alpha) * 8, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.font = '14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      if (!t.active) continue;
      ctx.globalAlpha = Math.min(1, t.life / 300);
      if (t.crit) {
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ffd54a';
        ctx.fillText(`${t.text}!`, t.x, t.y);
      } else {
        ctx.font = '14px "JetBrains Mono", monospace';
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
      }
    }
    ctx.globalAlpha = 1;
  }

  reset(): void {
    for (const p of this.particles) p.active = false;
    for (const t of this.texts) t.active = false;
  }
}
