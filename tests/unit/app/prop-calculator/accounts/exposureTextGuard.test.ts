import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';

const LIVE_NOT_MODELED = 'sizing is not modeled yet for live accounts';

const APP_ROOT = path.join(process.cwd(), 'src', 'app');
const SHARED_TEXT = path.join(
    '[locale]',
    '(dashboard)',
    'profile',
    'prop-calculator',
    'accounts',
    '_components',
    'accountStateReasonText.ts',
);

function filesMatching(pattern: RegExp): string[] {
    return sourceFiles(APP_ROOT)
        .filter((file) => pattern.test(readFileSync(file, 'utf8')))
        .map((file) => path.relative(APP_ROOT, file));
}

function sourceFiles(directory: string): string[] {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(directory, entry.name);
        if (entry.isDirectory()) return sourceFiles(full);
        return /\.tsx?$/u.test(entry.name) ? full : [];
    });
}

describe('one exposure reason text for the overview, the copy groups and the accounts pages', () => {
    it('spells the live exposure text only in the shared reason module', () => {
        const { exposureLiveNotModeled } = messagesIn(Locale.English)
            .propAccounts.accountState;
        expect(exposureLiveNotModeled).toBe(LIVE_NOT_MODELED);
        expect(filesMatching(new RegExp(LIVE_NOT_MODELED, 'u'))).toEqual([]);
        expect(filesMatching(/accountState\.exposureLiveNotModeled/u)).toEqual([
            SHARED_TEXT,
        ]);
        expect(
            JSON.stringify(messagesIn(Locale.English)).split(LIVE_NOT_MODELED),
        ).toHaveLength(2);
    });

    it('defines the exposure reason text only in the shared reason module', () => {
        expect(filesMatching(/function exposureUnavailableText\(/u)).toEqual([
            SHARED_TEXT,
        ]);
    });
});
