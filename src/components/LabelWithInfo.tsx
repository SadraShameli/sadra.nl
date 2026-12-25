import { type ReactNode } from 'react';

import { FieldLabel } from '~/components/ui/field';
import InfoPopover, { INFO_ROOM_CLASS } from '~/components/ui/info-popover';
import { cn } from '~/lib/utilities';

export function LabelWithInfo({
    htmlFor,
    info,
    isOptional,
    label,
}: {
    readonly htmlFor?: string;
    readonly info?: ReactNode;
    readonly isOptional?: boolean;
    readonly label: string;
}) {
    return (
        <div className="text-sm/snug">
            <FieldLabel
                className={cn('inline', info !== undefined && INFO_ROOM_CLASS)}
                htmlFor={htmlFor}
                isOptional={isOptional}
            >
                {label}
            </FieldLabel>
            {info === undefined ? null : (
                <InfoPopover isAfterText title={label}>
                    {info}
                </InfoPopover>
            )}
        </div>
    );
}
