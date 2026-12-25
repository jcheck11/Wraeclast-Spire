// Particle VFX engine - fixed-size pool of 256 recycled particles

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: 'circle' | 'triangle' | 'line';
  active: boolean;
}

export class VfxEngine {
  private particles: Particle[] = [];
  private poolSize = 256;

  constructor() {
    for (let i = 0; i < this.poolSize; i++) {
      this.particles.push({
        x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 1, color: '#fff', shape: 'circle', active: false,
      });
    }
  }

  private getFreeParticle(): Particle | null {
    return this.particles.find((p) => !p.active) ?? null;
  }

  spawnSlash(x: number, y: number, color: string): void {
    for (let i = 0; i < 8; i++) {
      const p = this.getFreeParticle();
      if (!p) break;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = (Math.random() - 0.5) * 200;
      p.vy = (Math.random() - 0.5) * 200;
      p.life = 0.18;
      p.maxLife = 0.18;
      p.size = 3;
      p.color = color;
      p.shape = 'line';
    }
  }

  spawnImpact(x: number, y: number, color: string): void {
    for (let i = 0; i < 14; i++) {
      const p = this.getFreeParticle();
      if (!p) break;
      const angle = (i / 14) * Math.PI * 2;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * 150;
      p.vy = Math.sin(angle) * 150;
      p.life = 0.5;
      p.maxLife = 0.5;
      p.size = 4;
      p.color = color;
      p.shape = 'triangle';
    }
  }

  spawnEmbers(x: number, y: number): void {
    for (let i = 0; i < 10; i++) {
      const p = this.getFreeParticle();
      if (!p) break;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 30;
      p.y = y;
      p.vx = (Math.random() - 0.5) * 20;
      p.vy = -50 - Math.random() * 50;
      p.life = 1.0;
      p.maxLife = 1.0;
      p.size = 2 + Math.random() * 3;
      p.color = Math.random() > 0.5 ? '#ff6b1a' : '#fff2a6';
      p.shape = 'circle';
    }
  }

  spawnLightning(x1: number, y1: number, x2: number, y2: number): void {
    const segments = 8;
    for (let i = 0; i < segments; i++) {
      const p = this.getFreeParticle();
      if (!p) break;
      const t = i / segments;
      p.active = true;
      p.x = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 20;
      p.y = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 20;
      p.vx = 0;
      p.vy = 0;
      p.life = 0.16;
      p.maxLife = 0.16;
      p.size = 2;
      p.color = '#fff';
      p.shape = 'line';
    }
  }

  update(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 200 * dt; // gravity
    }
  }

  getActiveParticles(): Particle[] {
    return this.particles.filter((p) => p.active);
  }

  clear(): void {
    for (const p of this.particles) p.active = false;
  }
}

export const vfxEngine = new VfxEngine();
