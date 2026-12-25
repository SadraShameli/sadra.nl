import { Button } from '~/components/ui/button';
import { Spinner } from '~/components/ui/spinner';

export function SubmitButton({
    isDisabled = false,
    isPending,
    label,
    pendingLabel,
}: {
    readonly isDisabled?: boolean;
    readonly isPending: boolean;
    readonly label: string;
    readonly pendingLabel: string;
}) {
    return (
        <Button disabled={isPending || isDisabled} type="submit">
            {isPending ? <Spinner aria-hidden /> : null}
            {isPending ? pendingLabel : label}
        </Button>
    );
}
