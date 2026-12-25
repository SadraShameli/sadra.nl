import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadPageFonts, readStageFonts } from '~/lib/site/stage/stageFonts';

const FACES = `
@font-face { font-family: 'Serif'; src: url('https://site.test/serif.woff2'); }
@font-face { font-family: 'Serif Fallback'; src: local('Arial'); }
`;

afterEach(() => {
    document.head.replaceChildren();
    vi.restoreAllMocks();
    Reflect.deleteProperty(document, 'fonts');
});

describe('the fonts of a 3D stage', () => {
    it('leaves out a fallback that only exists on some computers', () => {
        const style = document.createElement('style');
        style.textContent = FACES;
        document.head.append(style);
        const cssRules = style.sheet?.cssRules ?? [];
        vi.spyOn(document, 'styleSheets', 'get').mockReturnValue([
            { cssRules, href: null },
        ] as never);
        const faces = readStageFonts(["400 64px 'Serif', 'Serif Fallback'"]);
        expect(faces.map(({ family }) => family)).toEqual(['Serif']);
    });

    it('goes on when the computer lacks a font', async () => {
        Object.defineProperty(document, 'fonts', {
            configurable: true,
            value: { load: vi.fn().mockRejectedValue(new Error('no font')) },
        });
        await expect(loadPageFonts(['400 64px Serif'])).resolves.toBe(
            undefined,
        );
    });
});
