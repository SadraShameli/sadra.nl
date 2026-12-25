import { act, type ComponentProps, type ReactNode } from 'react';

import FirmComparisonTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmComparisonTable';
import PlanComparisonTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PlanComparisonTable';
import {
    ScreenHourInputs,
    useScreenHourFilters,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ScreenHourFilters';
import { type ComparisonRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useComparisonView';
import { SizingObjective } from '~/lib/prop-calculator/advisor';

type Compared<TableProperties> = Omit<TableProperties, 'request'> &
    Partial<
        Pick<
            ComparisonRequest,
            'bankrollCents' | 'isBankrollPending' | 'objective'
        >
    > &
    Pick<ComparisonRequest, 'baseInputs' | 'planOptIns'>;

export function ComparedFirms({
    activeFirmId,
    firms,
    targetAccountSize,
    ...request
}: Compared<ComponentProps<typeof FirmComparisonTable>>) {
    return (
        <WithScreenHours request={request}>
            {(shared) => (
                <FirmComparisonTable
                    activeFirmId={activeFirmId}
                    firms={firms}
                    request={shared}
                    targetAccountSize={targetAccountSize}
                />
            )}
        </WithScreenHours>
    );
}

export function ComparedPlans({
    activePlan,
    firm,
    ...request
}: Compared<ComponentProps<typeof PlanComparisonTable>>) {
    return (
        <WithScreenHours request={request}>
            {(shared) => (
                <PlanComparisonTable
                    activePlan={activePlan}
                    firm={firm}
                    request={shared}
                />
            )}
        </WithScreenHours>
    );
}

export function openMoreChoices(container: HTMLElement): void {
    const trigger = buttonNamed(container, 'More choices');
    if (trigger.getAttribute('aria-expanded') === 'true') return;
    act(() => {
        trigger.click();
    });
}

export function rowNames(container: HTMLElement): string[] {
    return [...container.querySelectorAll(':scope [data-row-open]')].map(
        (name) => name.textContent,
    );
}

export function showColumn(container: HTMLElement, name: string): void {
    if (document.querySelector('[role="menuitemcheckbox"]') === null) {
        act(() => {
            buttonNamed(container, 'Columns').dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
    }
    const item = [
        ...document.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]'),
    ].find((candidate) => candidate.textContent === name);
    if (item === undefined) throw new Error(`no column named ${name}`);
    act(() => {
        item.click();
    });
}

function buttonNamed(container: HTMLElement, name: string): HTMLButtonElement {
    const button = [...container.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === name,
    );
    if (button === undefined) throw new Error(`no button named ${name}`);
    return button;
}

function WithScreenHours({
    children,
    request: {
        bankrollCents = null,
        isBankrollPending = false,
        objective = SizingObjective.MonthlyNet,
        ...shared
    },
}: {
    readonly children: (request: ComparisonRequest) => ReactNode;
    readonly request: Partial<ComparisonRequest> &
        Pick<ComparisonRequest, 'baseInputs' | 'planOptIns'>;
}) {
    const screenHourFilters = useScreenHourFilters();
    return (
        <>
            <ScreenHourInputs {...screenHourFilters} />
            {children({
                ...shared,
                bankrollCents,
                isBankrollPending,
                objective,
                screenHourFilters,
            })}
        </>
    );
}
