'use client';

import { useTranslations } from 'next-intl';

import { SaveBar } from '~/components/dashboard';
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
    const note = isDirty ? t('unsaved') : null;
    const cancel = isDirty && (
        <Button
            disabled={isPending}
            onClick={onCancel}
            type="button"
            variant="outline"
        >
            {t('cancel')}
        </Button>
    );
    const save = (
        <Button disabled={isPending || isSaveDisabled} type="submit">
            {t(isPending ? 'saving' : 'save')}
        </Button>
    );
    if (isSticky) return <SaveBar cancel={cancel} note={note} save={save} />;
    return (
        <div className="app-profile__form-footer flex flex-wrap items-center justify-end gap-2">
            <p
                className="m-0 mr-auto type-dashboard-detail text-ink-muted"
                role="status"
            >
                {note}
            </p>
            {cancel}
            {save}
        </div>
    );
}
