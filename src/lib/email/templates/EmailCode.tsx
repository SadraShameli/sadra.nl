import { Section, Text } from 'react-email';

import { emailCodeLifetimeText } from '~/lib/auth/EmailLink';
import { type TextContext } from '~/lib/i18n/Translator';

export function EmailCode({
    code,
    prompt,
    text,
}: {
    readonly code: string;
    readonly prompt: string;
    readonly text: TextContext<'email'>;
}) {
    const { format, t } = text;
    return (
        <Section className="mt-8 rounded-xl border border-solid border-line bg-ground px-6 py-5 text-center">
            <Text className="m-0 text-sm/6 text-ink-soft">{prompt}</Text>
            <Text className="my-2 font-mono text-3xl font-semibold tracking-[0.2em] text-ink">
                {code}
            </Text>
            <Text className="m-0 text-xs text-ink-muted">
                {t('layout.codeExpiry', {
                    lifetime: emailCodeLifetimeText(format),
                })}
            </Text>
        </Section>
    );
}
