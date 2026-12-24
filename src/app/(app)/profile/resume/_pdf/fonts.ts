import 'server-only';
import { Font } from '@react-pdf/renderer';
import path from 'node:path';

const GEIST_FACES = [
    { file: 'Geist-Regular.ttf', fontStyle: 'normal', fontWeight: 400 },
    { file: 'Geist-Italic.ttf', fontStyle: 'italic', fontWeight: 400 },
    { file: 'Geist-Medium.ttf', fontStyle: 'normal', fontWeight: 500 },
    { file: 'Geist-MediumItalic.ttf', fontStyle: 'italic', fontWeight: 500 },
    { file: 'Geist-SemiBold.ttf', fontStyle: 'normal', fontWeight: 600 },
    { file: 'Geist-SemiBoldItalic.ttf', fontStyle: 'italic', fontWeight: 600 },
    { file: 'Geist-Bold.ttf', fontStyle: 'normal', fontWeight: 700 },
    { file: 'Geist-BoldItalic.ttf', fontStyle: 'italic', fontWeight: 700 },
] as const;

type GeistFace = (typeof GEIST_FACES)[number];

export function geistFacePaths(): string[] {
    return GEIST_FACES.map(geistFacePath);
}

function createFontRegistrar(): () => void {
    let isRegistered = false;

    return function registerFonts(): void {
        if (isRegistered) return;
        isRegistered = true;

        Font.register({
            family: 'Geist',
            fonts: GEIST_FACES.map((face) => ({
                fontStyle: face.fontStyle,
                fontWeight: face.fontWeight,
                src: geistFacePath(face),
            })),
        });

        Font.registerHyphenationCallback((word) => [word]);
    };
}

function geistFacePath({ file }: GeistFace): string {
    return path.join(
        process.cwd(),
        'node_modules/geist/dist/fonts/geist-sans',
        file,
    );
}

export const registerFonts = createFontRegistrar();
