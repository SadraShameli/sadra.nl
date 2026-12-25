import { ArrowRight, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

import {
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from '~/components/ui/dropdown-menu';
import { useDoesMediaMatch } from '~/components/useDoesMediaMatch';
import { cn } from '~/lib/utilities';

import {
    ACCOUNT_MENU_ICON_CLASS,
    ACCOUNT_MENU_ROW_CLASS,
} from './accountMenuStyle';

const PHONE_QUERY = '(width < 48rem)';

interface AccountMenuChoiceProperties<
    Value extends string,
> extends ChoiceOptionsProperties<Value> {
    readonly icon: LucideIcon;
    readonly label: string;
    readonly shownValue: string;
}

interface AccountMenuOption<Value extends string> {
    readonly label: string;
    readonly lang?: string;
    readonly value: Value;
}

interface ChoiceOptionsProperties<Value extends string> {
    readonly onChoose: (value: Value) => void;
    readonly options: readonly AccountMenuOption<Value>[];
    readonly staysOpen?: boolean;
    readonly value: Value;
}

export function AccountMenuChoice<Value extends string>({
    icon: Icon,
    label,
    shownValue,
    ...choice
}: AccountMenuChoiceProperties<Value>) {
    const isPhone = useDoesMediaMatch(PHONE_QUERY);
    const [isUnfolded, setIsUnfolded] = useState(false);
    const row = (
        <>
            <Icon
                aria-hidden
                className={ACCOUNT_MENU_ICON_CLASS}
                strokeWidth={1.6}
            />
            {label}
            <span className="ml-auto text-ink-muted">{shownValue}</span>
        </>
    );
    if (isPhone)
        return (
            <>
                <DropdownMenuItem
                    aria-expanded={isUnfolded}
                    className={ACCOUNT_MENU_ROW_CLASS}
                    onSelect={(event) => {
                        event.preventDefault();
                        setIsUnfolded(!isUnfolded);
                    }}
                >
                    {row}
                    <ArrowRight
                        aria-hidden
                        className={cn(
                            'size-3.5 opacity-60 transition-transform',
                            isUnfolded ? '-rotate-90' : 'rotate-90',
                        )}
                    />
                </DropdownMenuItem>
                {isUnfolded ? (
                    <ChoiceOptions {...choice} className="pl-7" />
                ) : null}
            </>
        );
    return (
        <DropdownMenuSub>
            <DropdownMenuSubTrigger
                className={ACCOUNT_MENU_ROW_CLASS}
                indicator={
                    <ArrowRight aria-hidden className="size-3.5 opacity-60" />
                }
            >
                {row}
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
                <DropdownMenuSubContent
                    alignOffset={-6}
                    className="w-40 rounded-xl"
                    collisionPadding={16}
                    sideOffset={10}
                >
                    <ChoiceOptions {...choice} />
                </DropdownMenuSubContent>
            </DropdownMenuPortal>
        </DropdownMenuSub>
    );
}

function ChoiceOptions<Value extends string>({
    className,
    onChoose,
    options,
    staysOpen = false,
    value,
}: ChoiceOptionsProperties<Value> & { readonly className?: string }) {
    return (
        <DropdownMenuRadioGroup className={className} value={value}>
            {options.map((option) => (
                <DropdownMenuRadioItem
                    className="min-h-11 rounded-lg md:min-h-9"
                    key={option.value}
                    lang={option.lang}
                    onSelect={(event) => {
                        if (staysOpen) event.preventDefault();
                        onChoose(option.value);
                    }}
                    value={option.value}
                >
                    {option.label}
                </DropdownMenuRadioItem>
            ))}
        </DropdownMenuRadioGroup>
    );
}
