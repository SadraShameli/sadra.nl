import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
    importSpecifiersOf,
    resolveLocalSpecifier,
} from '../../importSpecifiers';
import { posixPath } from '../../posixPath';

const SOURCE_ROOT = path.join(process.cwd(), 'src');
const CATALOGS = 'lib/i18n/messages/index.ts';
const CLIENT_HOOKS = 'lib/i18n/useText.ts';
const REACT_TRANSLATIONS = 'next-intl';
const ACTION_DIRECTIVE = /^\s*['"]use server['"]/u;
const CLIENT_DIRECTIVE = /^\s*['"]use client['"]/u;
const SERVER_ENTRY =
    /^app\/.*\/(?:default|layout|not-found|page|route|sitemap)\.tsx?$/u;

const importsOf = new Map<string, readonly string[]>();
const actionFiles = new Set<string>();
const clientFiles = new Set<string>();

function isClient(file: string): boolean {
    return clientFiles.has(file);
}

function sourcePath(file: string): string {
    return posixPath(path.relative(SOURCE_ROOT, file));
}

function valueImportsOf(file: string): readonly string[] {
    return importsOf.get(file) ?? [];
}

const sourceNames = globSync('**/*.{ts,tsx}', { cwd: SOURCE_ROOT });

for (const name of sourceNames) {
    const file = path.join(SOURCE_ROOT, name);
    const source = readFileSync(file, 'utf8');
    if (CLIENT_DIRECTIVE.test(source)) clientFiles.add(file);
    if (ACTION_DIRECTIVE.test(source)) actionFiles.add(file);
    importsOf.set(
        file,
        importSpecifiersOf(file, source)
            .filter(({ isTypeOnly }) => !isTypeOnly)
            .flatMap(({ specifier }) => {
                const target = resolveLocalSpecifier(
                    file,
                    specifier,
                    SOURCE_ROOT,
                );
                return target === null ? [] : [target];
            }),
    );
}

function chainsTo(
    target: string,
    entries: Iterable<string>,
    isBoundary: (file: string) => boolean,
): string[] {
    const cameFrom = new Map<string, null | string>();
    const queue = [...entries];
    for (const entry of queue) cameFrom.set(entry, null);
    const chains: string[] = [];
    for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
        if (isBoundary(file)) continue;
        for (const next of valueImportsOf(file)) {
            if (next === target) {
                const chain = [target];
                for (
                    let step: null | string = file;
                    step !== null;
                    step = cameFrom.get(step) ?? null
                ) {
                    chain.push(step);
                }
                chains.push(
                    chain
                        .toReversed()
                        .map((step) => sourcePath(step))
                        .join(' > '),
                );
            } else if (!cameFrom.has(next)) {
                cameFrom.set(next, file);
                queue.push(next);
            }
        }
    }
    return chains;
}

describe('the client boundary', () => {
    it('keeps the React half of next-intl out of the command line', () => {
        const commandFiles = importsOf
            .keys()
            .filter((file) => sourcePath(file).startsWith('cli/'))
            .toArray();
        const reached = new Set(commandFiles);
        const queue = [...commandFiles];
        for (
            let file = queue.shift();
            file !== undefined;
            file = queue.shift()
        ) {
            if (isClient(file)) continue;
            for (const next of valueImportsOf(file)) {
                if (reached.has(next)) continue;
                reached.add(next);
                queue.push(next);
            }
        }
        expect(commandFiles.length).toBeGreaterThan(10);
        expect(reached.size).toBeGreaterThan(commandFiles.length);
        expect(
            [...reached]
                .filter((file) => !isClient(file))
                .filter((file) =>
                    importSpecifiersOf(file).some(
                        ({ isTypeOnly, specifier }) =>
                            !isTypeOnly && specifier === REACT_TRANSLATIONS,
                    ),
                )
                .map((file) => sourcePath(file)),
        ).toEqual([]);
    });

    it('keeps the full catalogs of both languages out of every browser bundle', () => {
        expect(
            chainsTo(path.join(SOURCE_ROOT, CATALOGS), clientFiles, (file) =>
                actionFiles.has(file),
            ),
        ).toEqual([]);
    });

    it('never calls a client text hook from a server component', () => {
        const entries = importsOf
            .keys()
            .filter(
                (file) =>
                    SERVER_ENTRY.test(sourcePath(file)) && !isClient(file),
            )
            .toArray();
        expect(entries.length).toBeGreaterThan(50);
        expect(
            chainsTo(path.join(SOURCE_ROOT, CLIENT_HOOKS), entries, isClient),
        ).toEqual([]);
    });
});
