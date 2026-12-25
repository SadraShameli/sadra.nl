import { AccountsTableWithValues } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsTable';
import { AccountStrip } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/NowCard';
import {
    type AccountValues,
    useAccountDetailValues,
    useAccountValuesWithEngine,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues';

interface AccountFiguresProperties {
    readonly accountId: string;
    readonly userId: string;
}

export function AccountDetailValuesProbe({
    accountId,
    userId,
}: AccountFiguresProperties) {
    const { values } = useAccountDetailValues({ accountId, userId });
    return <AccountFigures accountId={accountId} values={values} />;
}

export function AccountFiguresWithData({
    accountId,
    userId,
}: AccountFiguresProperties) {
    const { values } = useAccountValuesWithEngine({ accountId, userId });
    return <AccountFigures accountId={accountId} values={values} />;
}

export function AccountsTable({ userId }: { readonly userId?: string }) {
    const { values } = useAccountValuesWithEngine({ userId });
    return <AccountsTableWithValues values={values} />;
}

function AccountFigures({
    accountId,
    values,
}: {
    readonly accountId: string;
    readonly values: AccountValues;
}) {
    const columns = values.columns.get(accountId);
    return (
        <>
            {values.notice !== null && <p>{values.notice}</p>}
            {columns !== undefined && (
                <p>
                    {columns.action.text} {columns.action.reason}
                </p>
            )}
            <AccountStrip columns={columns} last={null} room={null} />
        </>
    );
}
