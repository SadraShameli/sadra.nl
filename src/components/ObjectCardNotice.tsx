import { CircleCheck, TriangleAlert } from 'lucide-react';
import { type ReactNode } from 'react';

import { Alert, AlertDescription } from '~/components/ui/alert';

export function ObjectCardNotice({
    children,
    isGood = false,
}: {
    readonly children: ReactNode;
    readonly isGood?: boolean;
}) {
    const Icon = isGood ? CircleCheck : TriangleAlert;
    return children === null ? null : (
        <Alert
            className="object-card__notice"
            variant={isGood ? 'default' : 'destructive'}
        >
            <Icon aria-hidden />
            <AlertDescription>{children}</AlertDescription>
        </Alert>
    );
}
