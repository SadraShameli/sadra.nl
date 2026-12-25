import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardPage } from '~/components/dashboard';

import {
    cancelDialog,
    dialogButton,
    dialogField,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    clickRowAction,
    confirmRowAction,
    openRowActions,
} from '../../components/rowActionsMenu';

const UNIT_ID = 3;

const harness = vi.hoisted(() => ({
    query: (data: unknown) => () => ({ data, isLoading: false }),
    recorder: (sink: unknown[]) => () => ({
        isPending: false,
        mutate: (input: unknown) => {
            sink.push(input);
        },
        variables: undefined,
    }),
    renamed: [] as unknown[],
    unitsDeleted: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { query, recorder } = harness;

    return trpcDoubleReact({
        procedures: {
            device: { listAdmin: { query: query([]) } },
            location: { listAdmin: { query: query([]) } },
            queryClient: () => ({}),
            sensor: {
                create: { mutation: recorder([]) },
                delete: { mutation: recorder([]) },
                listAdmin: {
                    query: query([
                        {
                            created_at: new Date('2026-09-01T00:00:00Z'),
                            has_data: false,
                            id: 9,
                            name: 'Light',
                            unit: 'lux',
                        },
                    ]),
                },
                listDeviceMappings: { query: query([]) },
                update: { mutation: recorder([]) },
            },
            sensorUnit: {
                create: { mutation: recorder([]) },
                delete: { mutation: recorder(harness.unitsDeleted) },
                list: {
                    query: query([
                        { id: UNIT_ID, value: 'lx' },
                        { id: 4, value: 'lux' },
                    ]),
                },
                update: { mutation: recorder(harness.renamed) },
            },
        },
    });
});

const { SensorsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/SensorsPanel');

function newUnitField(): HTMLInputElement {
    const field = document.querySelector<HTMLInputElement>(
        ':scope [role="dialog"] form input',
    );
    if (field === null) throw new Error('no new unit field');
    return field;
}

function settle(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
}

describe('SensorsPanel unit list', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.renamed.length = 0;
        harness.unitsDeleted.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <DashboardPage description="" title="">
                    <SensorsPanel />
                </DashboardPage>,
            );
        });
        const manageUnits = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === 'Manage units',
        );
        if (manageUnits === undefined) throw new Error('no Manage units');
        act(() => {
            manageUnits.click();
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('renames a unit in a dialog opened from its row menu', async () => {
        chooseRowAction('lx', 'Rename');
        const field = dialogField('Unit');
        expect(field.value).toBe('lx');
        typeInto(field, 'lumen');
        await submitDialog('Save', settle);
        expect(harness.renamed).toEqual([{ id: UNIT_ID, value: 'lumen' }]);
    });

    it('forgets a half typed unit once the dialog is closed', () => {
        typeInto(newUnitField(), 'hPa');
        act(() => dialogButton('Close').click());
        act(() => {
            [...container.querySelectorAll('button')]
                .find((button) => button.textContent === 'Manage units')
                ?.click();
        });
        expect(newUnitField().value).toBe('');
    });

    it('hands focus back to the unit menu when the rename dialog is cancelled', async () => {
        const trigger = openRowActions('lx');
        clickRowAction('Rename');
        cancelDialog();
        await act(settle);
        expect(document.activeElement).toBe(trigger);
    });

    it('deletes a unit only after the delete is confirmed', () => {
        chooseRowAction('lx', 'Delete');
        expect(harness.unitsDeleted).toEqual([]);
        confirmRowAction('Delete');
        expect(harness.unitsDeleted).toEqual([{ id: UNIT_ID }]);
    });

    it('keeps a unit that a sensor still uses and says why', () => {
        chooseRowAction('lux', 'Delete');
        const dialog = document.querySelector('[role="alertdialog"]');
        expect(dialog?.textContent).toContain('1 sensor uses this unit.');
        const confirm = [...(dialog?.querySelectorAll('button') ?? [])].find(
            (candidate) => candidate.textContent === 'Delete',
        );
        expect(confirm?.disabled).toBe(true);
    });
});
