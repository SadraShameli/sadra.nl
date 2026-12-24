import { useTranslations } from 'next-intl';

import { SkeletonText } from '~/components/ui/skeleton';
import {
    CredentialRegistry,
    type CredentialRole,
} from '~/lib/accounting/credentials/index';

export function ActiveConnectionNote({
    credential,
    isLoading,
    role,
}: {
    credential: undefined | { kind: string; label: string };
    isLoading: boolean;
    role: CredentialRole;
}) {
    const t = useTranslations('accounting.connections.active');
    const descriptor = credential
        ? CredentialRegistry.instance.get(credential.kind)
        : undefined;
    return isLoading || credential ? (
        <span className="whitespace-nowrap">
            {t.rich(`set.${role}`, {
                connection: (chunks) =>
                    isLoading ? <SkeletonText className="w-28" /> : chunks,
                descriptor: descriptor?.label ?? credential?.kind ?? '',
                label: credential?.label ?? '',
            })}
        </span>
    ) : (
        <span>{t(`unset.${role}`)}</span>
    );
}
