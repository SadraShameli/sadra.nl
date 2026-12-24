import { globSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { ALL_FIRMS, CFD_FIRMS } from '~/lib/prop-calculator';
import { DUTCH_FIRM_NOTES } from '~/lib/prop-calculator/firms/notes/nl';

import {
    importSpecifiersOf,
    resolveLocalSpecifier,
} from '../../importSpecifiers';
import { posixPath } from '../../posixPath';
import { EM_DASH, SPACED_DOUBLE_HYPHEN } from '../../proseDashes';

const SOURCE_ROOT = path.join(process.cwd(), 'src');
const NOTES_FOLDER = 'lib/prop-calculator/firms/notes/nl/';

const FIGURE = /\d(?:[\d.,]*\d)?/gu;
const DOLLARS = /\$\u{A0}?\d(?:[\d.,]*\d)?/gu;
const PERCENTAGE = /\d(?:[\d.,]*\d)?%/gu;
const GROUPED_THOUSANDS = /^\d{1,3}(?:[.,]\d{3})+$/u;
const SEPARATOR = /[.,]/gu;
const SEPARATOR_BEFORE_THOUSANDS = /[.,](?=\d{3}[.,])/gu;
const WORD = /\p{L}+/gu;
const QUOTATION =
    /(?<![\w'+}`)])(?<mark>['"])(?<text>\S(?:.*?\S)??)\k<mark>(?=[\s,.;:)?\]/-]|$)/gu;
const REFERENCES = [
    /`[^`]+`/gu,
    /--[a-z][a-z-]+/gu,
    /[\w-]+(?:\.[\w-]+)*\.(?:co|com|help|md|ts)\b[\w/.-]*/gu,
    /\b\w*[a-z]\w*[A-Z]\w*\b/gu,
    /\b[A-Z\d]+_[A-Z\d_]+\b/gu,
    /\b[A-Z]{1,5}-?\d+\b/gu,
] as const;

const MONTHS: ReadonlyMap<string, number> = new Map(
    [
        ['January', 'Jan', 'januari'],
        ['February', 'Feb', 'februari'],
        ['March', 'Mar', 'maart'],
        ['April', 'Apr', 'april'],
        ['May', 'mei'],
        ['June', 'Jun', 'juni'],
        ['July', 'Jul', 'juli'],
        ['August', 'Aug', 'augustus'],
        ['September', 'Sep', 'september'],
        ['October', 'Oct', 'oktober'],
        ['November', 'Nov', 'november'],
        ['December', 'Dec', 'december'],
    ].flatMap((names, index) =>
        names.map((name): [string, number] => [name, index + 1]),
    ),
);

const COMPARISONS: readonly (readonly [
    string,
    (note: string) => readonly string[],
])[] = [
    ['figures', (note) => numbersIn(note, FIGURE)],
    ['dollar amounts', (note) => numbersIn(note, DOLLARS)],
    ['percentages', (note) => numbersIn(note, PERCENTAGE)],
    ['months', monthsIn],
    ['links, files and identifiers', referencesIn],
];

function mismatches(
    english: readonly string[],
    dutch: readonly string[],
    read: (note: string) => readonly string[],
): { dutch: readonly string[]; english: readonly string[]; index: number }[] {
    return english
        .map((note, index) => ({
            dutch: read(dutch[index] ?? ''),
            english: read(note),
            index,
        }))
        .filter((pair) => pair.dutch.join('|') !== pair.english.join('|'));
}

function monthsIn(note: string): string[] {
    return sorted(
        (note.match(WORD) ?? []).flatMap((word) => {
            const month = MONTHS.get(word);
            return month === undefined ? [] : [String(month)];
        }),
    );
}

function numbersIn(note: string, pattern: RegExp): string[] {
    return sorted(
        (note.match(pattern) ?? []).flatMap((match) =>
            (match.match(FIGURE) ?? []).map((figure) => plainNumber(figure)),
        ),
    );
}

function plainNumber(figure: string): string {
    return GROUPED_THOUSANDS.test(figure)
        ? figure.replaceAll(SEPARATOR, '')
        : figure
              .replaceAll(SEPARATOR_BEFORE_THOUSANDS, '')
              .replaceAll(',', '.');
}

function quotationsIn(note: string): string[] {
    return note
        .matchAll(QUOTATION)
        .map(({ groups }) => groups?.text ?? '')
        .toArray();
}

function referencesIn(note: string): string[] {
    return sorted(
        REFERENCES.flatMap((pattern) => note.match(pattern) ?? []).map((text) =>
            text.replace(/\.+$/u, ''),
        ),
    );
}

function sorted(texts: readonly string[]): string[] {
    return texts.toSorted((a, b) => a.localeCompare(b));
}

describe('the Dutch firm notes', () => {
    it('read the same value from the notation of either language', () => {
        expect(numbersIn('$1,250.50 and 3.5% of $50,000', FIGURE)).toEqual(
            numbersIn('$\u{A0}1.250,50 en 3,5% van $\u{A0}50.000', FIGURE),
        );
        expect(numbersIn('$2,000', DOLLARS)).not.toEqual(
            numbersIn('$\u{A0}20,00', DOLLARS),
        );
        expect(monthsIn('Sep 1, 2026')).toEqual(monthsIn('1 september 2026'));
        expect(quotationsIn("it says 'don't stop' and '5' here")).toEqual([
            "don't stop",
            '5',
        ]);
    });

    describe.each([...ALL_FIRMS, ...CFD_FIRMS])(
        'of $displayName',
        ({ id, notes }) => {
            const dutch = DUTCH_FIRM_NOTES[id];

            it('hold one translation per note', () => {
                expect(notes.length).toBeGreaterThan(0);
                expect(dutch).toHaveLength(notes.length);
                expect(dutch.filter((note) => notes.includes(note))).toEqual(
                    [],
                );
            });

            it.each(COMPARISONS)(
                'state the same %s, note by note',
                (_, read) => {
                    expect(mismatches(notes, dutch, read)).toEqual([]);
                },
            );

            it('quote the sources word for word', () => {
                const missing = notes.flatMap((note, index) =>
                    quotationsIn(note)
                        .filter((quote) => !dutch[index]?.includes(quote))
                        .map((quote) => ({ index, quote })),
                );
                expect(missing).toEqual([]);
            });

            it('use no prose dashes', () => {
                expect(
                    dutch.filter(
                        (note) =>
                            note.includes(EM_DASH) ||
                            note.includes(SPACED_DOUBLE_HYPHEN),
                    ),
                ).toEqual([]);
            });
        },
    );

    it('are reached only through the dynamic import of FirmNotes', () => {
        const importers = globSync('**/*.{ts,tsx}', { cwd: SOURCE_ROOT })
            .map((name) => path.join(SOURCE_ROOT, name))
            .flatMap((file) =>
                importSpecifiersOf(file)
                    .filter(({ specifier }) => {
                        const target = resolveLocalSpecifier(
                            file,
                            specifier,
                            SOURCE_ROOT,
                        );
                        return (
                            target !== null &&
                            sourcePath(target).startsWith(NOTES_FOLDER)
                        );
                    })
                    .map(({ clause }) => ({ clause, file: sourcePath(file) })),
            )
            .filter(({ file }) => !file.startsWith(NOTES_FOLDER));
        expect(importers).toEqual([
            {
                clause: '',
                file: 'app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmNotes.tsx',
            },
        ]);
    });
});

function sourcePath(file: string): string {
    return posixPath(path.relative(SOURCE_ROOT, file));
}
