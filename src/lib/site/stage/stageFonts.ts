export interface StageFontFace {
    readonly descriptors: Readonly<
        Record<'style' | 'unicodeRange' | 'weight', string>
    >;
    readonly family: string;
    readonly source: string;
}

const FONT_URL = /url\((["']?)([^"')]+)\1\)/g;

export function addStageFonts(
    fonts: Pick<FontFaceSet, 'add'>,
    faces: readonly StageFontFace[],
): void {
    for (const { descriptors, family, source } of faces)
        fonts.add(new FontFace(family, source, descriptors));
}

export async function loadPageFonts(uses: readonly string[]): Promise<void> {
    await Promise.allSettled(uses.map((use) => document.fonts.load(use)));
}

export function readStageFonts(uses: readonly string[]): StageFontFace[] {
    return Array.from(document.styleSheets)
        .filter(isReadable)
        .flatMap((sheet) =>
            Array.from(sheet.cssRules)
                .filter((rule) => rule instanceof CSSFontFaceRule)
                .map(({ style }) => {
                    const value = (name: string) =>
                        style.getPropertyValue(name).trim();
                    return {
                        descriptors: {
                            style: value('font-style') || 'normal',
                            unicodeRange:
                                value('unicode-range') || 'U+0-10FFFF',
                            weight: value('font-weight') || 'normal',
                        },
                        family: value('font-family').replaceAll(/["']/g, ''),
                        source: withAbsoluteUrls(
                            value('src'),
                            sheet.href ?? document.baseURI,
                        ),
                    };
                }),
        )
        .filter(
            ({ family, source }) =>
                source.includes('url(') &&
                uses.some((use) => use.includes(family)),
        );
}

function isReadable({ href }: CSSStyleSheet): boolean {
    return href === null || new URL(href).origin === location.origin;
}

function withAbsoluteUrls(source: string, base: string): string {
    return source.replaceAll(
        FONT_URL,
        (_, _quote: string, url: string) => `url("${new URL(url, base).href}")`,
    );
}
