import { describe, expect, it } from 'vitest';

import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale, LOCALES } from '~/lib/i18n/Locale';

describe('errorText', () => {
    it('is written in the language of the reader, not of the thrower', () => {
        const text = errorText('validation.atLeast', { min: 1500 });
        expect(errorTextIn(Locale.English)(text)).toBe('Enter 1,500 or more');
        expect(errorTextIn(Locale.Dutch)(text)).toBe('Vul 1.500 of meer in');
    });

    it('leaves plain text alone', () => {
        expect(errorTextIn(Locale.Dutch)('Network down')).toBe('Network down');
    });

    it('translates an error text inside a longer sentence and keeps the rest', () => {
        const least = errorText('validation.atLeast', { min: 1500 });
        const text = `Risk ($): ${least}; Stop: ${least}.`;
        expect(errorTextIn(Locale.English)(text)).toBe(
            'Risk ($): Enter 1,500 or more; Stop: Enter 1,500 or more.',
        );
        expect(errorTextIn(Locale.Dutch)(text)).toBe(
            'Risk ($): Vul 1.500 of meer in; Stop: Vul 1.500 of meer in.',
        );
    });

    it('writes a dollar value without cents only when it is a whole amount', () => {
        const text = errorText('propEngine.snapshot.liveStart', {
            entered: 1234.5,
            plan: 'Plan',
            start: 2000,
        });
        expect(errorTextIn(Locale.English)(text)).toBe(
            'A live account after Plan starts at $2,000, not at $1,234.50.',
        );
        expect(errorTextIn(Locale.Dutch)(text)).toMatch(
            /\$\u{A0}2\.000\b.*\$\u{A0}1\.234,50/u,
        );
    });

    it.each([
        'Label "error-text:oops" is taken',
        'error-text:',
        'error-text:["nope",{}]',
        'error-text:{"validation.atLeast":1}',
        'error-text:["validation.atLeast"',
    ])('shows text that only looks encoded as it was written: %s', (text) => {
        for (const locale of LOCALES) {
            expect(errorTextIn(locale)(text)).toBe(text);
        }
    });

    it('translates the error texts inside a list with a separator', () => {
        const text = errorText('propAccounts.planOptInNotOffered', {
            optIn: errorTextList(
                [errorText('propAccounts.lifecycle.not-active'), 'Topstep'],
                '; ',
            ),
            problem: 'row 2',
        });
        expect(errorTextIn(Locale.English)(text)).toBe(
            'row 2: This account is not active; Topstep',
        );
        expect(errorTextIn(Locale.Dutch)(text)).toBe(
            'row 2: Dit account is niet actief; Topstep',
        );
    });

    it('joins a list without a separator as the reader would write it', () => {
        const text = errorText('propAccounts.planOptInNotOffered', {
            optIn: errorTextList([
                errorText('propAccounts.stage.eval'),
                errorText('propAccounts.stage.funded'),
                errorText('propAccounts.stage.live'),
            ]),
            problem: 'row 2',
        });
        expect(errorTextIn(Locale.English)(text)).toBe(
            'row 2: Eval, Funded and Live',
        );
        expect(errorTextIn(Locale.Dutch)(text)).toBe(
            'row 2: Eval, Funded en Live',
        );
    });

    it('writes the exact numbers of a rulebook error in the notation of the reader', () => {
        const text = errorText('propEngine.rulebook.expectancyCeiling', {
            strong: 0.35,
            typical: 1234.5,
        });
        expect(errorTextIn(Locale.English)(text)).toContain('(1234.5R)');
        expect(errorTextIn(Locale.Dutch)(text)).toContain('(1234,5R)');
        expect(errorTextIn(Locale.Dutch)(text)).toContain('(0,35R)');
    });

    it('translates error texts nested more than one level deep', () => {
        const optIn = errorText(
            'propAccounts.planOptIn.one-time-early-withdrawal',
        );
        const problem = errorText('propAccounts.unresolvedPlan.unknown-firm', {
            firm: 'nope',
        });
        const refusal = errorText('propAccounts.planOptInNotOffered', {
            optIn: errorTextList([optIn]),
            problem: errorTextList([problem]),
        });
        const text = errorText('propAccounts.planOptInNotOffered', {
            optIn: errorTextList([refusal]),
            problem: 'row 2',
        });
        expect(errorTextIn(Locale.English)(text)).toBe(
            'row 2: The firm “nope” is not known: one early withdrawal',
        );
        expect(errorTextIn(Locale.Dutch)(text)).toBe(
            'row 2: De firm “nope” is niet bekend: één vroege opname',
        );
    });

    it('writes dates and plan names in the notation of the reader', () => {
        const stored = errorText('propAccounts.snapshot.alreadyStored', {
            account: 'Apex 1',
            asOf: '2026-12-24',
        });
        const refused = errorText('propTools.copyGroup.planNotFound', {
            firm: 'Topstep',
            plan: '$50K · Standard',
        });
        expect(errorTextIn(Locale.English)(stored)).toContain('24 Dec 2026');
        expect(errorTextIn(Locale.Dutch)(stored)).toContain('24 dec 2026');
        expect(errorTextIn(Locale.English)(refused)).toContain('“$50K ·');
        expect(errorTextIn(Locale.Dutch)(refused)).toContain('“$\u{A0}50K ·');
    });

    it('leaves a plain value that looks like an error text alone', () => {
        const label = errorText('propAccounts.lifecycle.not-active');
        const text = errorText('propAccounts.round.closed', { round: label });
        expect(errorTextIn(Locale.English)(text)).toBe(
            `Round “${label}” is closed. Open a new round or choose another one`,
        );
    });
});
