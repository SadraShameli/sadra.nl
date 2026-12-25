'use client';

import { useQuery } from '@tanstack/react-query';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { PageHeader } from '~/components/PageHeader';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { AccountEditor } from './AccountForm';

export function AccountEditPage({ id }: { readonly id: string }) {
    const { t } = useText('propAccountDetail');
    const commonText = useText('common');
    const api = useTRPC();
    const label = useQuery(api.propAccounts.account.get.queryOptions({ id }))
        .data?.label;
    const accountRoute = routes.propCalculator.accounts.detail(id);
    return (
        <>
            {label !== undefined && (
                <PageCrumb
                    name={commonText.t('actions.edit')}
                    parent={{ href: accountRoute, name: label }}
                />
            )}
            <PageHeader
                backLink={{
                    href: accountRoute,
                    label: label ?? <SkeletonText className="w-32" />,
                }}
                lead={t('pages.edit.lead')}
                title={
                    label === undefined ? (
                        <SkeletonText className="w-72" />
                    ) : (
                        t('pages.edit.titleNamed', { account: label })
                    )
                }
            />
            <AccountEditor id={id} />
        </>
    );
}
