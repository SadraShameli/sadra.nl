import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { emptySnapshotFormValues } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/snapshotFieldRules';
import { SnapshotFields } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/SnapshotFields';
import { errorText } from '~/lib/i18n/ErrorText';
import { Locale } from '~/lib/i18n/Locale';
import {
    AccountStage,
    AccountTracking,
    SnapshotField,
    snapshotFieldRules,
} from '~/lib/prop-accounts';
import { ALL_FIRMS } from '~/lib/prop-calculator';

import { withMessages } from '../../../../stubs/withMessages';

const EVAL_PLAN = ALL_FIRMS.flatMap((firm) => firm.plans).find(
    (plan) => !plan.isInstantFunded,
);

describe('SnapshotFields in Dutch', () => {
    let container: HTMLElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it('writes the field labels and every kind of message in Dutch, an error in the place of its hint', () => {
        if (EVAL_PLAN === undefined) throw new Error('no eval plan is modeled');
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <SnapshotFields
                        fieldWarnings={[
                            {
                                field: SnapshotField.TradingDays,
                                message: errorText(
                                    'propAccounts.csv.snapshotStored',
                                ),
                            },
                        ]}
                        formIssues={[
                            errorText('propAccounts.accountField.empty'),
                        ]}
                        formWarnings={[]}
                        issues={[
                            {
                                field: SnapshotField.Balance,
                                message: errorText('propAccounts.entry.money'),
                            },
                        ]}
                        onChange={vi.fn()}
                        rules={snapshotFieldRules(EVAL_PLAN, AccountStage.Eval)}
                        tracking={AccountTracking.Modeled}
                        values={emptySnapshotFormValues('2026-09-23')}
                    />,
                ),
            );
        });
        const { textContent } = container;
        expect(textContent).toContain('Datum');
        expect(textContent).toContain('(optioneel)');
        expect(textContent).not.toContain('Zoals je firm het toont.');
        expect(textContent).toContain(
            'Gebruik een komma voor centen en maximaal 2 decimalen',
        );
        expect(textContent).toContain('mag niet leeg zijn');
        expect(textContent).toContain(
            'er is al een snapshot opgeslagen voor dit account op deze datum',
        );
        expect(textContent).not.toContain('error-text:');
    });
});
