import { cn } from '~/lib/utilities';

export enum ListLimitOrder {
    First = 'first',
    Newest = 'newest',
}

export function ListLimitNote({
    className,
    count,
    hint,
    limit,
    noun,
    order = ListLimitOrder.Newest,
}: {
    readonly className?: string;
    readonly count: number;
    readonly hint?: string;
    readonly limit: number;
    readonly noun: string;
    readonly order?: ListLimitOrder;
}) {
    if (count < limit) return null;
    return (
        <p className={cn('m-0 text-xs text-muted-foreground', className)}>
            Only the {order} {limit} {noun} are listed.
            {hint !== undefined && ` ${hint}`}
        </p>
    );
}
