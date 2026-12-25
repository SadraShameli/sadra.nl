'use client';

import { useTranslations } from 'next-intl';

import { SaveBar } from '~/components/dashboard';
import { useAskBeforeLosingChanges } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';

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
    const askBeforeLosing = useAskBeforeLosingChanges();
    const cancel = isDirty && (
        <Button
            disabled={isPending}
            onClick={() => askBeforeLosing(onCancel)}
            type="button"
            variant="outline"
        >
            {t('cancel')}
        </Button>
    );
    const save = (
        <Button
            disabled={isPending || isSaveDisabled || !isDirty}
            type="submit"
        >
            {t(isPending ? 'saving' : 'save')}
        </Button>
    );
    return (
        <SaveBar
            cancel={cancel}
            isInCard={!isSticky}
            note={isDirty && t('unsaved')}
            save={save}
        />
    );
}
