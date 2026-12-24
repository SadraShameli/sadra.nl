import { Check } from 'lucide-react';

import { PASSWORD_RULES } from '~/lib/schemas/auth';

export function PasswordRules({ password }: { readonly password: string }) {
    return (
        <ul aria-label="Password rules" className="app-auth__rules">
            {PASSWORD_RULES.map(({ isMet, label }) => (
                <li data-met={isMet(password)} key={label}>
                    <Check aria-hidden />
                    {label}
                    <span className="sr-only">
                        {isMet(password) ? ' (met)' : ' (not met)'}
                    </span>
                </li>
            ))}
        </ul>
    );
}
