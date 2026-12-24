import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { CommandDialog } from '~/components/ui/command';
import { Dialog, DialogContent, DialogTitle } from '~/components/ui/dialog';

const PHONE_GUTTER_CLASS = 'w-[calc(100%-2rem)]';

const DIALOGS: readonly {
    readonly content: ReactNode;
    readonly name: string;
}[] = [
    {
        content: (
            <Dialog open>
                <DialogContent aria-describedby={undefined}>
                    <DialogTitle>Plain</DialogTitle>
                </DialogContent>
            </Dialog>
        ),
        name: 'a dialog',
    },
    {
        content: (
            <Dialog open>
                <DialogContent
                    aria-describedby={undefined}
                    className="max-w-3xl sm:max-w-3xl"
                >
                    <DialogTitle>Wide</DialogTitle>
                </DialogContent>
            </Dialog>
        ),
        name: 'a dialog that sets its own maximum width',
    },
    {
        content: <CommandDialog open title="Search" />,
        name: 'a search dialog',
    },
    {
        content: (
            <AlertDialog open>
                <AlertDialogContent aria-describedby={undefined}>
                    <AlertDialogTitle>Delete?</AlertDialogTitle>
                </AlertDialogContent>
            </AlertDialog>
        ),
        name: 'an alert dialog',
    },
];

describe('the phone gutter of the shared dialogs', () => {
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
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

    it.each(DIALOGS)('is part of the width of $name', ({ content }) => {
        act(() => {
            root.render(content);
        });
        const dialog = document.querySelector(
            '[role="dialog"], [role="alertdialog"]',
        );
        expect(dialog?.classList.contains(PHONE_GUTTER_CLASS)).toBe(true);
        expect(dialog?.classList.contains('w-full')).toBe(false);
    });
});
