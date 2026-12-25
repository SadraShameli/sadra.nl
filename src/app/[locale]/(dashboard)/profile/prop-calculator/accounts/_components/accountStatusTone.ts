import { StatusBadgeTone } from '~/components/dashboard';
import { AccountStatus } from '~/lib/prop-accounts';

export const ACCOUNT_STATUS_TONE: Readonly<
    Record<AccountStatus, StatusBadgeTone>
> = {
    [AccountStatus.Active]: StatusBadgeTone.Neutral,
    [AccountStatus.Busted]: StatusBadgeTone.Failed,
    [AccountStatus.Closed]: StatusBadgeTone.Quiet,
    [AccountStatus.Concluded]: StatusBadgeTone.Quiet,
    [AccountStatus.Suspended]: StatusBadgeTone.Attention,
};
