import { describe, it, expect } from 'vitest';
import { ParticleSystem } from './particles.js';

describe('ParticleSystem pool management', () => {
    it('reuses pooled particles and never duplicates active entries', () => {
        const ps = new ParticleSystem(10);
        ps.emit(0, 0, '#fff', 25, 1, 2, 5);

        expect(ps.activeParticles).toHaveLength(10);
        expect(new Set(ps.activeParticles).size).toBe(10);
        expect(ps.activeParticles.every((p) => p.active)).toBe(true);
    });

    it('returns expired particles to the free list for reuse', () => {
        const ps = new ParticleSystem(4);
        ps.emit(0, 0, '#fff', 4, 1, 2, 2);
        const firstGen = new Set(ps.activeParticles);

        ps.update();
        expect(ps.activeParticles).toHaveLength(4);
        ps.update();
        expect(ps.activeParticles).toHaveLength(0);
        expect(ps._free).toHaveLength(4);

        ps.emit(0, 0, '#fff', 4, 1, 2, 5);
        expect(ps.activeParticles.every((p) => firstGen.has(p))).toBe(true);
        expect(new Set(ps.activeParticles).size).toBe(4);
    });

    it('handles all emit helpers and mixed lifetimes', () => {
        const ps = new ParticleSystem(200);
        ps.emitDash(10, 10, '#00ffcc', 1, 0);
        ps.emitGlitchEffect(10, 10, '#ff00ff', 10);
        ps.emitExplosion(10, 10, '#ffffff', 20);
        ps.emit(10, 10, '#ffffff', 5, 2, 3, 1);

        expect(ps.activeParticles).toHaveLength(60);
        for (let i = 0; i < 35; i++) ps.update();

        expect(ps.activeParticles.every((p) => p.life > 0)).toBe(true);
        expect(ps.activeParticles.length + ps._free.length).toBe(200);
    });
});
