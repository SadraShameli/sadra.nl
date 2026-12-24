import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const AUTH_CSS = readFileSync(
    path.join(process.cwd(), 'src', 'styles', 'auth.css'),
    'utf8',
);

function ruleOf(selector: string): string {
    const start = AUTH_CSS.indexOf(`${selector} {`);
    expect(start).toBeGreaterThanOrEqual(0);
    return AUTH_CSS.slice(start, AUTH_CSS.indexOf('}', start));
}

describe('account page background', () => {
    it('leaves the dot grid of the site visible', () => {
        expect(ruleOf('.app-auth')).not.toMatch(/\bbackground/u);
    });

    it('paints its glow below the dot grid', () => {
        expect(ruleOf('.app-auth::before')).toContain('z-index: -11');
    });
});
