'use client';

import { STICKY_ACTION_BAR_PROPS } from '~/app/(app)/_components/ScrollToTop';
import { Button } from '~/components/ui/button';
import { cn } from '~/lib/utilities';

const SAVE_LABEL = 'Save';
const SAVING_LABEL = 'Saving…';

export function ProfileFormFooter({
    isDirty,
    isPending,
    isSaveDisabled = false,
    isSticky = false,
    onCancel,
}: {
    readonly isDirty: boolean;
    readonly isPending: boolean;
    readonly isSaveDisabled?: boolean;
    readonly isSticky?: boolean;
    readonly onCancel: () => void;
}) {
    const isStuck = isSticky && isDirty;
    return (
        <div
            className={cn(
                'app-profile__form-footer',
                'flex flex-wrap items-center justify-end gap-2',
                isStuck &&
                    'sticky bottom-0 z-10 border-t border-line bg-card/95 py-4 backdrop-blur-sm',
            )}
            {...(isStuck ? STICKY_ACTION_BAR_PROPS : {})}
        >
            {isDirty && (
                <p
                    className="m-0 mr-auto type-dashboard-detail text-ink-muted"
                    role="status"
                >
                    Unsaved changes
                </p>
            )}
            {isDirty && (
                <Button
                    disabled={isPending}
                    onClick={onCancel}
                    type="button"
                    variant="ghost"
                >
                    Cancel
                </Button>
            )}
            <Button disabled={isPending || isSaveDisabled} type="submit">
                {isPending ? SAVING_LABEL : SAVE_LABEL}
            </Button>
        </div>
    );
}
