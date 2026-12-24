import { Badge } from '~/components/ui/badge';
import { SkeletonText } from '~/components/ui/skeleton';

export function PendingBadge({
    className,
    label,
}: {
    readonly className: string;
    readonly label?: string;
}) {
    return (
        <Badge className="gap-1.5 font-normal">
            {label !== undefined && (
                <span className="text-muted-foreground">{label}</span>
            )}
            <span>
                <SkeletonText className={className} />
            </span>
        </Badge>
    );
}
