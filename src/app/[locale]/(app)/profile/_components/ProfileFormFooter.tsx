'use client';

import { useTranslations } from 'next-intl';

import { STICKY_ACTION_BAR_PROPS } from '~/app/[locale]/(app)/_components/ScrollToTop';
import { Button } from '~/components/ui/button';
import { cn } from '~/lib/utilities';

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
    const t = useTranslations('profile.footer');
    const isStuck = isSticky && isDirty;
    return (
        <div
            className={cn(
                'app-profile__form-footer',
                'flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4',
                isStuck &&
                    'sticky bottom-0 z-10 bg-card/95 pb-4 backdrop-blur-sm',
            )}
            {...(isStuck ? STICKY_ACTION_BAR_PROPS : {})}
        >
            {isDirty && (
                <p
                    className="mr-auto text-sm text-ink-muted max-md:sr-only"
                    role="status"
                >
                    {t('unsaved')}
                </p>
            )}
            {isDirty && (
                <Button
                    disabled={isPending}
                    onClick={onCancel}
                    type="button"
                    variant="ghost"
                >
                    {t('cancel')}
                </Button>
            )}
            <Button disabled={isPending || isSaveDisabled} type="submit">
                {t(isPending ? 'saving' : 'save')}
            </Button>
        </div>
    );
}
