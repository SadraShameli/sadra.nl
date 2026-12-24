import { TriangleAlert } from 'lucide-react';
import { type ReactNode } from 'react';

import { Alert, AlertDescription } from '~/components/ui/alert';

export function ObjectCardNotice({
    children,
}: {
    readonly children: ReactNode;
}) {
    return children === null ? null : (
        <Alert className="object-card__notice" variant="destructive">
            <TriangleAlert aria-hidden />
            <AlertDescription>{children}</AlertDescription>
        </Alert>
    );
}
