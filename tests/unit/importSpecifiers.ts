import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import * as ts from 'typescript/ast';

import { parseSource } from './parseSource';

export interface ModuleGraph {
    readonly externalSpecifiers: readonly string[];
    readonly files: readonly string[];
}

interface ImportSpecifier {
    readonly clause: string;
    readonly isTypeOnly: boolean;
    readonly specifier: string;
}

const LOCAL_CANDIDATES = ['.ts', '.tsx', '/index.ts', '/index.tsx'];

const SOURCE_ALIAS = '~/';

export function aliasPathOf(
    specifier: string,
    sourceRoot: string,
): null | string {
    return specifier.startsWith(SOURCE_ALIAS)
        ? path.join(sourceRoot, specifier.slice(SOURCE_ALIAS.length))
        : null;
}

export function importSpecifiersOf(
    file: string,
    source = readFileSync(file, 'utf8'),
): ImportSpecifier[] {
    const parsed = parseSource(file, source);
    return parsed.imports
        .filter(ts.isStringLiteralLikeNode)
        .map((reference) => {
            const parent = reference.parent;
            return {
                clause: ts.isImportDeclaration(parent)
                    ? (parent.importClause?.getText(parsed) ?? '')
                    : '',
                isTypeOnly: isTypeOnlyReference(parent),
                specifier: reference.text,
            };
        });
}

export function moduleGraphFrom(
    entry: string,
    sourceRoot: string,
): ModuleGraph {
    const seen = new Set<string>([entry]);
    const external = new Set<string>();
    const queue = [entry];
    for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
        for (const { specifier } of importSpecifiersOf(file)) {
            if (specifier.startsWith('node:')) {
                external.add(specifier);
                continue;
            }
            const resolved = resolveLocalSpecifier(file, specifier, sourceRoot);
            if (resolved === null || seen.has(resolved)) continue;
            seen.add(resolved);
            queue.push(resolved);
        }
    }
    return { externalSpecifiers: [...external], files: [...seen] };
}

export function resolveLocalSpecifier(
    fromFile: string,
    specifier: string,
    sourceRoot: string,
): null | string {
    const aliased = aliasPathOf(specifier, sourceRoot);
    if (aliased !== null) {
        return (
            LOCAL_CANDIDATES.map((suffix) =>
                path.normalize(`${aliased}${suffix}`),
            ).find((option) => existsSync(option)) ?? null
        );
    }
    if (!specifier.startsWith('.')) return null;
    const base = path.resolve(path.dirname(fromFile), specifier);
    return (
        LOCAL_CANDIDATES.map((suffix) =>
            path.normalize(`${base}${suffix}`),
        ).find((option) => existsSync(option)) ?? null
    );
}

function isTypeOnlyReference(parent: ts.Node): boolean {
    if (ts.isImportDeclaration(parent)) {
        const clause = parent.importClause;
        if (!clause) return false;
        if (ts.isTypeOnlyImportDeclaration(clause)) return true;
        if (clause.name) return false;
        const bindings = clause.namedBindings;
        return (
            bindings !== undefined &&
            ts.isNamedImports(bindings) &&
            bindings.elements.length > 0 &&
            bindings.elements.every(ts.isTypeOnlyImportDeclaration)
        );
    }
    if (ts.isExportDeclaration(parent)) {
        const clause = parent.exportClause;
        return (
            parent.isTypeOnly ||
            (clause !== undefined &&
                ts.isNamedExports(clause) &&
                clause.elements.length > 0 &&
                clause.elements.every(ts.isTypeOnlyExportDeclaration))
        );
    }
    if (ts.isExternalModuleReference(parent))
        return ts.isTypeOnlyImportDeclaration(parent.parent);
    return ts.isLiteralTypeNode(parent) && ts.isImportTypeNode(parent.parent);
}
