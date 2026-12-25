'use client';

import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { useText } from '~/lib/i18n/useText';

export function SaveFailureNotice({
    message,
}: {
    readonly message: null | string;
}) {
    const { t } = useText('propAccountDetail');
    return message === null ? null : (
        <div ref={scrollIntoSight}>
            <QueryErrorNotice message={message} title={t('state.notSaved')} />
        </div>
    );
}

function scrollIntoSight(notice: HTMLDivElement | null): void {
    notice?.scrollIntoView({ block: 'center' });
}
