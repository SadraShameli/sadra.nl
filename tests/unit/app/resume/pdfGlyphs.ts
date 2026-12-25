import { create, type Font } from 'fontkit';
import { readFileSync } from 'node:fs';

import { geistFacePaths } from '~/app/(app)/profile/resume/_pdf/fonts';

const NOTDEF_GLYPH_ID = 0;

function openFace(facePath: string): Font {
    const font = create(readFileSync(facePath));
    if ('fonts' in font) {
        throw new Error(`${facePath} is a font collection, not one face`);
    }
    return font;
}

const FACES = geistFacePaths().map(openFace);

export function textsMissingGlyphs(texts: readonly string[]): string[] {
    return FACES.flatMap((face) =>
        texts
            .filter((text) =>
                face
                    .glyphsForString(text)
                    .some((glyph) => glyph.id === NOTDEF_GLYPH_ID),
            )
            .map((text) => `${face.postscriptName}: ${text}`),
    );
}
