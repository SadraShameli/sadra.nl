import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const SOURCE = fileURLToPath(new URL('../../../src/', import.meta.url));
const CHROME = path.join(SOURCE, 'app', '[locale]', '(app)', '_components');
const PLAIN_LINK =
    /import (?:Link from 'next\/link'|\{[^}]*\bLink\b[^}]*\} from '~\/lib\/i18n\/navigation')/;

it('uses links that respect unsaved changes everywhere in the site chrome', () => {
    const files = [
        path.join(SOURCE, 'components', 'BackLink.tsx'),
        ...['', 'brand', 'navigation'].flatMap((folder) =>
            readdirSync(path.join(CHROME, folder))
                .filter((file) => file.endsWith('.tsx'))
                .map((file) => path.join(CHROME, folder, file)),
        ),
    ];
    const plain = files
        .filter((file) => PLAIN_LINK.test(readFileSync(file, 'utf8')))
        .map((file) => path.basename(file));
    expect(plain).toEqual([]);
});
