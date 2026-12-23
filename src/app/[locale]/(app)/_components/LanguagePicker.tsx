'use client';

import { ChevronDown } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { languageSwitchUrl } from '~/lib/i18n/languageSwitchUrl';
import { LOCALES } from '~/lib/i18n/Locale';
import { localeName } from '~/lib/i18n/localeName';
import { cn } from '~/lib/utilities';

export function LanguagePicker({ className }: { readonly className?: string }) {
    const t = useTranslations('common.languagePicker');
    const locale = useLocale();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    aria-label={t('current', { language: localeName(locale) })}
                    className={cn('group h-11 gap-1 px-2 md:px-3', className)}
                    type="button"
                    variant="capsule"
                >
                    <span className="uppercase">{locale}</span>
                    <ChevronDown
                        aria-hidden
                        className="size-3.5 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                        strokeWidth={1.6}
                    />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={12}>
                <DropdownMenuRadioGroup value={locale}>
                    {LOCALES.map((option) => (
                        <DropdownMenuRadioItem
                            key={option}
                            lang={option}
                            onSelect={() => {
                                if (option === locale) return;
                                window.location.assign(
                                    languageSwitchUrl(window.location, option),
                                );
                            }}
                            value={option}
                        >
                            <span className="w-6 font-medium uppercase">
                                {option}
                            </span>
                            <span className="text-muted-foreground">
                                {localeName(option)}
                            </span>
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
