import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useForm } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FormDialog } from '~/components/FormDialog';
import { Dialog, DialogTrigger } from '~/components/ui/dialog';

import { dialogButton, isDialogOpen, typeInto } from './formDialog';

function Editor({ isSaving }: { readonly isSaving: boolean }) {
    const [isOpen, setIsOpen] = useState(false);
    const form = useForm({ defaultValues: { name: 'Old' } });
    return (
        <Dialog onOpenChange={setIsOpen} open={isOpen}>
            <DialogTrigger>Edit</DialogTrigger>
            <FormDialog
                form={form}
                onCancel={() => setIsOpen(false)}
                onSubmit={vi.fn()}
                pending={isSaving}
                submitLabel="Save"
                title="Rename"
            >
                <input {...form.register('name')} id="name" />
            </FormDialog>
        </Dialog>
    );
}

const WAYS_OUT: readonly [string, () => Promise<void>][] = [
    [
        'Escape',
        () =>
            settle(() => {
                document.activeElement?.dispatchEvent(
                    new KeyboardEvent('keydown', {
                        bubbles: true,
                        cancelable: true,
                        key: 'Escape',
                    }),
                );
            }),
    ],
    [
        'a click outside',
        () =>
            settle(() => {
                const overlay = document.querySelector<HTMLElement>(
                    '[data-slot="dialog-overlay"]',
                );
                overlay?.dispatchEvent(
                    new PointerEvent('pointerdown', {
                        bubbles: true,
                        button: 0,
                        pointerType: 'mouse',
                    }),
                );
                if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                }
                overlay?.click();
            }),
    ],
    [
        'the close button',
        () =>
            settle(() => {
                dialogButton('Close').click();
            }),
    ],
    [
        'Cancel',
        () =>
            settle(() => {
                dialogButton('Cancel').click();
            }),
    ],
];

function answer(label: string): Promise<void> {
    return settle(() => {
        [
            ...document.querySelectorAll<HTMLButtonElement>(
                '[role="alertdialog"] button',
            ),
        ]
            .find((button) => button.textContent === label)
            ?.click();
    });
}

function nameField(): HTMLInputElement {
    const field = document.querySelector<HTMLInputElement>('#name');
    if (field === null) throw new Error('no name field');
    return field;
}

function question(): string | undefined {
    return document.querySelector('[role="alertdialog"]')?.textContent;
}

async function settle(action: () => void): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        action();
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
}

describe('closing a form dialog', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function open(isSaving = false) {
        act(() => {
            root.render(<Editor isSaving={isSaving} />);
        });
        const trigger = container.querySelector('button');
        trigger?.focus();
        await settle(() => trigger?.click());
        nameField().focus();
    }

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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    describe.each(WAYS_OUT)('with %s', (_name, leave) => {
        it('closes at once without changes', async () => {
            await open();
            await leave();
            expect(question()).toBeUndefined();
            expect(isDialogOpen()).toBe(false);
        });

        it('asks first when there are changes, and keeps them', async () => {
            await open();
            typeInto(nameField(), 'New');
            await leave();
            expect(question()).toContain('Discard your changes?');
            await answer('Keep editing');
            expect(question()).toBeUndefined();
            expect(isDialogOpen()).toBe(true);
            expect(nameField().value).toBe('New');
            await vi.waitFor(() => {
                expect(document.activeElement).toBe(nameField());
            });
        });

        it('drops the changes when told to and gives focus back', async () => {
            await open();
            typeInto(nameField(), 'New');
            await leave();
            await answer('Discard');
            expect(isDialogOpen()).toBe(false);
            await vi.waitFor(() => {
                expect(document.activeElement).toBe(
                    container.querySelector('button'),
                );
            });
            await settle(() => container.querySelector('button')?.click());
            expect(nameField().value).toBe('Old');
        });

        it('stays open while saving', async () => {
            await open(true);
            typeInto(nameField(), 'New');
            await leave();
            expect(question()).toBeUndefined();
            expect(isDialogOpen()).toBe(true);
        });
    });
});
