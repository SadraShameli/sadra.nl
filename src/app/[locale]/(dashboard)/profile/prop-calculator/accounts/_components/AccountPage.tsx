'use client';

import { AdviceOutlook } from './advice/AdviceOutlook';
import { AdviceProvider } from './advice/AdviceProvider';
import { AdviceToday } from './advice/AdviceToday';
import {
    AccountDetailView,
    PendingAccountDetail,
} from './detail/AccountDetailView';

export function AccountPage({
    id,
    userId,
}: {
    readonly id: string;
    readonly userId: string;
}) {
    return (
        <AdviceProvider id={id} userId={userId}>
            <AccountDetailView
                id={id}
                outlook={<AdviceOutlook />}
                today={<AdviceToday />}
                userId={userId}
            />
        </AdviceProvider>
    );
}

export function PendingAccountPage() {
    return (
        <PendingAccountDetail
            outlook={<AdviceOutlook />}
            today={<AdviceToday />}
        />
    );
}
