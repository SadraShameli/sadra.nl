import { describe, expect, it } from 'vitest';

import { CITIES, ROADS } from '~/lib/site/atmosphere/Cities';
import { cityGlow, cityLights } from '~/lib/site/atmosphere/cityLights';

const VALUES_PER_LIGHT = 4;

describe('cityLights', () => {
    it('draws the same night sky every time', () => {
        expect(cityLights()).toEqual(cityLights());
    });

    it('keeps every light between dark and fully lit', () => {
        const lights = cityLights();
        expect(lights.length % VALUES_PER_LIGHT).toBe(0);
        const brightness = lights.filter(
            (_, index) => index % VALUES_PER_LIGHT === 2,
        );
        expect(Math.min(...brightness)).toBeGreaterThan(0);
        expect(Math.max(...brightness)).toBeLessThanOrEqual(1);
    });

    it('gives every city one glow', () => {
        expect(cityGlow()).toHaveLength(
            Object.keys(CITIES).length * VALUES_PER_LIGHT,
        );
    });

    it('connects two different cities by at most one road', () => {
        const roads = ROADS.flatMap(([from, others]) =>
            others.map((to) => (from < to ? `${from} ${to}` : `${to} ${from}`)),
        );
        expect(new Set(roads).size).toBe(roads.length);
        for (const [from, others] of ROADS) expect(others).not.toContain(from);
    });
});
