import { type ReactNode } from 'react';

import { SkeletonText } from '~/components/ui/skeleton';

interface CaptionedFigureProperties {
    caption: ReactNode;
    figure: ReactNode;
}

export function CaptionedFigure({
    caption,
    figure,
}: CaptionedFigureProperties) {
    return (
        <span className="flex flex-col">
            <span>{figure}</span>
            {caption !== null && (
                <span className="text-xs text-muted-foreground">{caption}</span>
            )}
        </span>
    );
}

export function PendingCaptionedFigure() {
    return (
        <CaptionedFigure
            caption={<SkeletonText className="w-12" />}
            figure={<SkeletonText className="w-20" />}
        />
    );
}
