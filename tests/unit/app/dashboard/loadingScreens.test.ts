import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const DASHBOARD_FOLDER = path.join(
    process.cwd(),
    'src',
    'app',
    '[locale]',
    '(dashboard)',
);

const FALLBACK = /\bfallback=\{\s*(?<start>[^\s>/]+)/g;
const DRAWN_COPY = /\b[A-Z]\w*Skeleton\b/;

const files = globSync('**/{layout,page}.tsx', { cwd: DASHBOARD_FOLDER }).map(
    (file) => ({
        file,
        source: readFileSync(path.join(DASHBOARD_FOLDER, file), 'utf8'),
    }),
);

describe('the loading screens of the dashboard', () => {
    it('finds the pages', () => {
        expect(files.length).toBeGreaterThan(40);
    });

    it('waits with the page itself, never with a blank or a drawn copy', () => {
        const wrong = files.flatMap(({ file, source }) =>
            source
                .matchAll(FALLBACK)
                .map(({ groups }) => groups?.start ?? '')
                .filter((start) => !start.startsWith('<Pending'))
                .map((start) => `${file}: ${start}`)
                .toArray(),
        );
        expect(wrong).toEqual([]);
    });

    it('has no page of grey blocks', () => {
        expect(
            files
                .filter(({ source }) => DRAWN_COPY.test(source))
                .map(({ file }) => file),
        ).toEqual([]);
        expect(globSync('**/loading.tsx', { cwd: DASHBOARD_FOLDER })).toEqual(
            [],
        );
    });
});
