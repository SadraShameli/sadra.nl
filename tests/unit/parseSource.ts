import { type SourceFile } from 'typescript/ast';
import { API } from 'typescript/sync';
import { afterAll } from 'vitest';

const compiler = new API();

afterAll(() => compiler.close());

export function parseSource(file: string, text: string): SourceFile {
    using parsed = compiler.createSourceFile(file, text);
    return parsed.sourceFile;
}
