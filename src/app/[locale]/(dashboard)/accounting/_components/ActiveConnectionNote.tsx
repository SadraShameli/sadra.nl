import { useTranslations } from 'next-intl';

import {
    CredentialRegistry,
    type CredentialRole,
} from '~/lib/accounting/credentials/index';

export function ActiveConnectionNote({
    credential,
    role,
}: {
    credential: undefined | { kind: string; label: string };
    role: CredentialRole;
}) {
    const t = useTranslations('accounting.connections.active');
    const descriptor = credential
        ? CredentialRegistry.instance.get(credential.kind)
        : undefined;
    return credential ? (
        <span className="whitespace-nowrap">
            {t(`set.${role}`, {
                descriptor: descriptor?.label ?? credential.kind,
                label: credential.label,
            })}
        </span>
    ) : (
        <span>{t(`unset.${role}`)}</span>
    );
}
