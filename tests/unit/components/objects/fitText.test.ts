import { describe, expect, it } from 'vitest';

import { fitText } from '~/components/objects/fitText';

const ROOM = { fontSize: 20, width: 200 };

describe('fitting text on an object', () => {
    it('leaves text that fits alone', () => {
        expect(fitText('Sadra Shameli', ROOM)).toBe('Sadra Shameli');
    });

    it('cuts long text with an ellipsis', () => {
        const fitted = fitText('a'.repeat(80), ROOM);
        expect(fitted).toMatch(/^a+…$/);
        expect(fitted.length).toBeLessThan(20);
    });

    it.each(['m', 'w', 'W', '漢'])('cuts wide glyphs sooner: %s', (glyph) => {
        const wide = fitText(glyph.repeat(80), ROOM).length;
        expect(wide).toBeLessThan(fitText('e'.repeat(80), ROOM).length);
    });

    it('never splits an emoji', () => {
        expect(fitText('👩‍💻'.repeat(40), ROOM)).toMatch(/^(👩‍💻)+…$/u);
    });
});
