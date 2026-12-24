'use client';

import { useTranslations } from 'next-intl';

import { AccountDetailsForm } from '~/app/[locale]/(dashboard)/profile/_components/AccountDetailsForm';
import { DeleteAccountDialog } from '~/app/[locale]/(dashboard)/profile/_components/DeleteAccountDialog';
import { SessionsList } from '~/app/[locale]/(dashboard)/profile/_components/SessionsList';
import { SettingsSection } from '~/components/dashboard';
import { PanelSubheading } from '~/components/PanelSubheading';

export function AccountScreen({
    currentName,
    email,
    hasPassword,
    userId,
}: {
    readonly currentName: string;
    readonly email: null | string;
    readonly hasPassword: boolean;
    readonly userId: string;
}) {
    const t = useTranslations('profile.account');
    return (
        <>
            <AccountDetailsForm
                currentName={currentName}
                email={email}
                hasPassword={hasPassword}
            />
            <SettingsSection
                description={t('sessionsHint')}
                title={t('sessions')}
            >
                <SessionsList userId={userId} />
            </SettingsSection>
            <SettingsSection title={t('dangerZone')}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <PanelSubheading>{t('deletion.title')}</PanelSubheading>
                        <p className="m-0 type-dashboard-detail text-ink-muted">
                            {t('deletion.description')}
                        </p>
                    </div>
                    <DeleteAccountDialog />
                </div>
            </SettingsSection>
        </>
    );
}
