import { Section, Text } from 'react-email';

import { emailCodeLifetimeText } from '~/lib/auth/EmailLink';

export function EmailCode({
    code,
    purpose,
}: {
    readonly code: string;
    readonly purpose: string;
}) {
    return (
        <Section className="mt-8 rounded-xl border border-solid border-line bg-ground px-6 py-5 text-center">
            <Text className="m-0 text-sm/6 text-ink-soft">
                {`Or enter this code to ${purpose}:`}
            </Text>
            <Text className="my-2 font-mono text-3xl font-semibold tracking-[0.2em] text-ink">
                {code}
            </Text>
            <Text className="m-0 text-xs text-ink-muted">
                {`The code expires in ${emailCodeLifetimeText()} and works once. Never share it with anyone.`}
            </Text>
        </Section>
    );
}
