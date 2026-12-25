import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BustDiagnosisCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/BustDiagnosisCard';
import {
    BustDiagnosisKind,
    bustDiagnosisOf,
    BustEvidenceKind,
} from '~/lib/prop-accounts/conduct';
import {
    accountsMessage,
    BustCause,
    datePart,
    usdCents,
} from '~/lib/prop-accounts/core';

import { englishPart } from '../../../../stubs/accountsText';

const OVERSIZE_VIOLATION = accountsMessage('bustEvidence.violation', {
    date: datePart('2026-09-01'),
    violation: accountsMessage('ruleViolationKind.oversize'),
});

describe('BustDiagnosisCard', () => {
    let container: HTMLDivElement;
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
    });

    it('shows the Structural label and its evidence', () => {
        act(() => {
            root.render(
                <BustDiagnosisCard
                    diagnosis={{
                        evidence: [
                            {
                                detail: OVERSIZE_VIOLATION,
                                kind: BustEvidenceKind.Violation,
                            },
                        ],
                        kind: BustDiagnosisKind.Structural,
                    }}
                />,
            );
        });
        expect(container.textContent).toContain('A rule was broken');
        expect(container.textContent).toContain(
            englishPart(OVERSIZE_VIOLATION),
        );
    });

    it('shows the WithinPlan label with the evidence the diagnosis returns and no empty-evidence line', () => {
        const diagnosis = bustDiagnosisOf({
            bustCause: BustCause.MaxDrawdown,
            decisions: [
                {
                    acceptedRiskCents: usdCents(25_000),
                    actualRiskCents: usdCents(25_000),
                },
                {
                    acceptedRiskCents: usdCents(25_000),
                    actualRiskCents: null,
                },
            ],
            violations: [],
        });
        expect(diagnosis.kind).toBe(BustDiagnosisKind.WithinPlan);
        act(() => {
            root.render(<BustDiagnosisCard diagnosis={diagnosis} />);
        });
        expect(container.textContent).toContain(
            'You followed the plan and still lost',
        );
        expect(container.textContent).toContain(
            'You followed your plan in 2 decisions and lost the account to the drawdown',
        );
        expect(container.textContent).not.toContain(
            'Nothing recorded about this.',
        );
    });

    it('still says no evidence is recorded when a diagnosis has none', () => {
        act(() => {
            root.render(
                <BustDiagnosisCard
                    diagnosis={{
                        evidence: [],
                        kind: BustDiagnosisKind.Unknown,
                    }}
                />,
            );
        });
        expect(container.textContent).toContain('Nothing recorded about this.');
    });

    it('shows the Unknown label when there is not enough evidence to tell', () => {
        act(() => {
            root.render(
                <BustDiagnosisCard
                    diagnosis={{
                        evidence: [],
                        kind: BustDiagnosisKind.Unknown,
                    }}
                />,
            );
        });
        expect(container.textContent).toContain('Not known');
    });

    it('renders two evidence items with identical detail text without a duplicate-key warning', () => {
        const consoleError = vi
            .spyOn(console, 'error')
            .mockReturnValue(undefined);
        act(() => {
            root.render(
                <BustDiagnosisCard
                    diagnosis={{
                        evidence: [
                            {
                                detail: OVERSIZE_VIOLATION,
                                kind: BustEvidenceKind.Violation,
                            },
                            {
                                detail: OVERSIZE_VIOLATION,
                                kind: BustEvidenceKind.Violation,
                            },
                        ],
                        kind: BustDiagnosisKind.Structural,
                    }}
                />,
            );
        });
        expect(container.querySelectorAll('li')).toHaveLength(2);
        expect(
            consoleError.mock.calls.some((call) =>
                String(call[0]).includes(
                    'Encountered two children with the same key',
                ),
            ),
        ).toBe(false);
        consoleError.mockRestore();
    });
});
