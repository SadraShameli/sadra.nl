import { execFileSync } from 'node:child_process';

export interface EngineRef {
    readonly commit: string;
    readonly hasUncommittedChanges: boolean;
}

export function readEngineRef(): EngineRef {
    return {
        commit: git('rev-parse', 'HEAD'),
        hasUncommittedChanges:
            git('status', '--porcelain', '--', 'src/lib', 'src/cli') !== '',
    };
}

function git(...arguments_: readonly string[]): string {
    return execFileSync('git', [...arguments_], {
        cwd: import.meta.dirname.replace(/\/src\/cli\/.*$/, ''),
        encoding: 'utf8',
    }).trim();
}
