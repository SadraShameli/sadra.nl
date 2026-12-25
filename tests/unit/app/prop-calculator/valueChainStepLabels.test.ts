import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { stepAssumptionsHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueChainStepLabels';
import { englishMessages } from '~/lib/i18n/messages/en';
import { ValueChainStepKind } from '~/lib/prop-calculator/advisor/value';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';
import { posixPath } from '../../posixPath';

const VALUE_CHAIN_STEP_LABEL = englishMessages.propEngine.advisor.value.step;

const APP_ROOT = path.resolve(import.meta.dirname, '../../../../src/app');
const VALUE_MESSAGES_FILE = path.resolve(
    import.meta.dirname,
    '../../../../src/lib/i18n/messages/en/propEngine/advisor/value.ts',
);
const LABEL_LEAF =
    '[locale]/(dashboard)/profile/prop-calculator/_components/value/valueChainStepLabels.ts';

function compareText(a: string, b: string): number {
    return a.localeCompare(b);
}

describe('the value chain step labels (PT-37b, F-V18)', () => {
    it('names every chain step kind with its own non-empty label', () => {
        const kinds: readonly string[] = Object.values(ValueChainStepKind);
        expect(
            Object.keys(VALUE_CHAIN_STEP_LABEL).toSorted(compareText),
        ).toEqual(kinds.toSorted(compareText));
        expect(new Set(Object.values(VALUE_CHAIN_STEP_LABEL)).size).toBe(
            kinds.length,
        );
        for (const label of Object.values(VALUE_CHAIN_STEP_LABEL)) {
            expect(label.trim().length).toBeGreaterThan(0);
        }
    });

    it('keeps the documented wording of each step', () => {
        expect(VALUE_CHAIN_STEP_LABEL).toEqual({
            [ValueChainStepKind.EvalStart]: 'New eval',
            [ValueChainStepKind.FirstPayoutEligible]: 'First payout ready',
            [ValueChainStepKind.FreshFunded]: 'New funded account',
            [ValueChainStepKind.PostFirstPayout]: 'After the first payout',
        });
    });

    it('spells the step labels out only in the engine messages, never under src/app', () => {
        const offenders = readdirSync(APP_ROOT, {
            recursive: true,
            withFileTypes: true,
        })
            .filter((entry) => entry.isFile() && /\.tsx?$/u.test(entry.name))
            .map((entry) => path.join(entry.parentPath, entry.name))
            .filter((file) =>
                /'(?:Eval start|First payout eligible|Fresh funded|Post first payout)'/u.test(
                    readFileSync(file, 'utf8'),
                ),
            )
            .map((file) => posixPath(path.relative(APP_ROOT, file)));
        expect(offenders).toEqual([]);
        expect(readFileSync(VALUE_MESSAGES_FILE, 'utf8')).toContain(
            "'first-payout-eligible': 'First payout ready'",
        );
    });

    it('builds every step assumptions heading in the label leaf only', () => {
        expect(
            stepAssumptionsHeading(
                TOOL_PAGES_TEXT,
                ENGINE_TEXT,
                ValueChainStepKind.FirstPayoutEligible,
            ),
        ).toBe('How this is calculated: First payout ready');
        const builders = readdirSync(APP_ROOT, {
            recursive: true,
            withFileTypes: true,
        })
            .filter((entry) => entry.isFile() && /\.tsx?$/u.test(entry.name))
            .map((entry) => path.join(entry.parentPath, entry.name))
            .filter((file) =>
                /valueChain\.assumptions'|\} assumptions`|\]\}\{' '\}\s*assumptions/u.test(
                    readFileSync(file, 'utf8'),
                ),
            )
            .map((file) => posixPath(path.relative(APP_ROOT, file)));
        expect(builders).toEqual([LABEL_LEAF]);
    });
});
