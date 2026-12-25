import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';

const APP_ROOT = path.resolve(import.meta.dirname, '../../../../src/app');
const RAW_PLAN_LABEL = /\{\s*[\w.?[\]]*\bplan\??\.label\s*\}/u;

it('shows no plan name without the money notation of the reader', () => {
    const raw = globSync('**/*.tsx', { cwd: APP_ROOT }).filter((file) =>
        RAW_PLAN_LABEL.test(readFileSync(path.join(APP_ROOT, file), 'utf8')),
    );

    expect(raw).toEqual([]);
});
