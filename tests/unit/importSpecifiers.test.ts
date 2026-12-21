import { describe, expect, it } from 'vitest';

import { importSpecifiersOf } from './importSpecifiers';

describe('TypeScript module references', () => {
    it('ignores import-shaped prose and reads side effects, re-exports and lazy imports', () => {
        const source = [
            'const example = "import fake from \'example\'";',
            'import "setup";',
            'export { run } from "engine";',
            'const load = () => import(`lazy`);',
        ].join('\n');
        expect(
            importSpecifiersOf('sample.ts', source).map(
                (edge) => edge.specifier,
            ),
        ).toEqual(['setup', 'engine', 'lazy']);
    });

    it('distinguishes erased types from runtime edges, including mixed declarations', () => {
        const source = [
            'import type { A } from "a";',
            'import { type B } from "b";',
            'import { type C, run } from "c";',
            'export type * from "d";',
            'export { type E } from "e";',
            'export { type F, run } from "f";',
            'import {} from "g";',
            'type H = import("h").H;',
        ].join('\n');
        const edges = importSpecifiersOf('sample.ts', source);
        expect(
            edges
                .filter((edge) => edge.isTypeOnly)
                .map((edge) => edge.specifier),
        ).toEqual(['a', 'b', 'd', 'e', 'h']);
        expect(
            edges
                .filter((edge) => !edge.isTypeOnly)
                .map((edge) => edge.specifier),
        ).toEqual(['c', 'f', 'g']);
    });
});
