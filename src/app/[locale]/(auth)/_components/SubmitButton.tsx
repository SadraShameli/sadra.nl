import { Button } from '~/components/ui/button';
import { Spinner } from '~/components/ui/spinner';

export function SubmitButton({
    isPending,
    label,
    pendingLabel,
}: {
    readonly isPending: boolean;
    readonly label: string;
    readonly pendingLabel: string;
}) {
    return (
        <Button disabled={isPending} type="submit">
            {isPending ? <Spinner aria-hidden /> : null}
            {isPending ? pendingLabel : label}
        </Button>
    );
}
