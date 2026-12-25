'use client';

import { Check, Circle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { PASSWORD_LENGTH } from '~/lib/auth/passwordLength';
import { isHardToGuess, PASSWORD_RULES } from '~/lib/schemas/auth';

export function PasswordRules({ password }: { readonly password: string }) {
    const t = useTranslations('auth.passwordRules');
    const isGuessProof = useIsHardToGuess(password);
    return (
        <ul aria-label={t('title')} className="app-auth__rules">
            {PASSWORD_RULES.map(({ isMet, name }) => (
                <PasswordRule
                    isMet={isMet(password)}
                    key={name}
                    label={t(name, { min: PASSWORD_LENGTH.min })}
                />
            ))}
            <PasswordRule isMet={isGuessProof} label={t('hardToGuess')} />
        </ul>
    );
}

function PasswordRule({
    isMet,
    label,
}: {
    readonly isMet: boolean;
    readonly label: string;
}) {
    const t = useTranslations('auth.passwordRules');
    const Mark = isMet ? Check : Circle;
    return (
        <li data-met={isMet}>
            <Mark aria-hidden />
            {label}
            <span className="sr-only"> {t(isMet ? 'met' : 'notMet')}</span>
        </li>
    );
}

function useIsHardToGuess(password: string): boolean {
    const [hardPassword, setHardPassword] = useState<null | string>(null);

    useEffect(() => {
        if (password === '') return;
        let isCurrent = true;
        void isHardToGuess(password).then((isHard) => {
            if (isCurrent) setHardPassword(isHard ? password : null);
        });
        return () => {
            isCurrent = false;
        };
    }, [password]);

    return password !== '' && hardPassword === password;
}
