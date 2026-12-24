import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { PASSWORD_LENGTH } from '~/lib/auth/passwordLength';
import { PASSWORD_RULES } from '~/lib/schemas/auth';

export function PasswordRules({ password }: { readonly password: string }) {
    const t = useTranslations('auth.passwordRules');
    return (
        <ul aria-label={t('title')} className="app-auth__rules">
            {PASSWORD_RULES.map(({ isMet, name }) => (
                <li data-met={isMet(password)} key={name}>
                    <Check aria-hidden />
                    {t(name, { min: PASSWORD_LENGTH.min })}
                    <span className="sr-only">
                        {' '}
                        {t(isMet(password) ? 'met' : 'notMet')}
                    </span>
                </li>
            ))}
        </ul>
    );
}
