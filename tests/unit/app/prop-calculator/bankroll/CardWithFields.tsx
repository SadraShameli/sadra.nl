import { type ComponentType } from 'react';

import {
    type BankrollFields,
    useBankrollFields,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollFields';

export function CardWithFields({
    card: Card,
    query = '',
}: {
    readonly card: ComponentType<{ readonly fields: BankrollFields }>;
    readonly query?: string;
}) {
    return <Card fields={useBankrollFields(query)} />;
}
