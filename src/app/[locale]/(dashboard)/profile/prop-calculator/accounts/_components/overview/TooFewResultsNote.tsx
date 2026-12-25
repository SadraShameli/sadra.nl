import { useIsPagePending } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';

export function TooFewResultsNote({ note }: { readonly note: string }) {
    return (
        <p className="text-xs text-muted-foreground">
            {useIsPagePending() ? <SkeletonText className="w-72" /> : note}
        </p>
    );
}
