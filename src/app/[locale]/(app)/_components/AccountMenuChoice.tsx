import { ArrowRight, type LucideIcon } from 'lucide-react';

import {
    DropdownMenuPortal,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from '~/components/ui/dropdown-menu';
import { useDoesMediaMatch } from '~/components/useDoesMediaMatch';

import {
    ACCOUNT_MENU_ICON_CLASS,
    ACCOUNT_MENU_ROW_CLASS,
} from './accountMenuStyle';

const PHONE_QUERY = '(width < 48rem)';
const BESIDE_ROW = { alignOffset: -6, sideOffset: 10 };
const BELOW_ROW = { alignOffset: 48, sideOffset: -160 };

interface AccountMenuChoiceProperties<Value extends string> {
    readonly icon: LucideIcon;
    readonly label: string;
    readonly onChoose: (value: Value) => void;
    readonly options: readonly AccountMenuOption<Value>[];
    readonly shownValue: string;
    readonly staysOpen?: boolean;
    readonly value: Value;
}

interface AccountMenuOption<Value extends string> {
    readonly label: string;
    readonly lang?: string;
    readonly value: Value;
}

export function AccountMenuChoice<Value extends string>({
    icon: Icon,
    label,
    onChoose,
    options,
    shownValue,
    staysOpen = false,
    value,
}: AccountMenuChoiceProperties<Value>) {
    const isPhone = useDoesMediaMatch(PHONE_QUERY);
    return (
        <DropdownMenuSub>
            <DropdownMenuSubTrigger
                className={ACCOUNT_MENU_ROW_CLASS}
                indicator={
                    <ArrowRight
                        aria-hidden
                        className="size-3.5 opacity-60 max-md:rotate-90"
                    />
                }
            >
                <Icon
                    aria-hidden
                    className={ACCOUNT_MENU_ICON_CLASS}
                    strokeWidth={1.6}
                />
                {label}
                <span className="ml-auto text-ink-muted">{shownValue}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
                <DropdownMenuSubContent
                    {...(isPhone ? BELOW_ROW : BESIDE_ROW)}
                    className="w-40 rounded-xl"
                    collisionPadding={16}
                >
                    <DropdownMenuRadioGroup value={value}>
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
                </DropdownMenuSubContent>
            </DropdownMenuPortal>
        </DropdownMenuSub>
    );
}
