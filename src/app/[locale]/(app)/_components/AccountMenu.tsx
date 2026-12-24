'use client';

import { UserRound } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useState } from 'react';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { Separator } from '~/components/ui/separator';
import { useSignOut } from '~/lib/auth/useSignOut';
import { LOCALES } from '~/lib/i18n/Locale';
import { localeName } from '~/lib/i18n/localeName';
import { useSwitchLanguage } from '~/lib/i18n/useSwitchLanguage';
import { siteContent } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { ColorMode, parseColorMode } from '~/lib/theme';

import { AccountMenuChoice } from './AccountMenuChoice';
import { AccountMenuRow } from './AccountMenuRow';
import { useIntentPrefetch } from './useIntentPrefetch';

const LINK_CLASS = 'h-11 w-full justify-start px-3.5';

const SESSION_BUTTON_CLASS = 'h-9.5';

export function AccountMenu({ signedIn }: { readonly signedIn: boolean }) {
    const t = useTranslations('navigation.account');
    const locale = useLocale();
    const switchLanguage = useSwitchLanguage();
    const { resolvedTheme, setTheme } = useTheme();
    const { isPending, label: signOutLabel, signOut } = useSignOut();
    const prefetch = useIntentPrefetch();
    const [isOpen, setIsOpen] = useState(false);
    const close = () => setIsOpen(false);
    return (
        <Popover modal onOpenChange={setIsOpen} open={isOpen}>
            <PopoverTrigger asChild>
                <Button
                    aria-label={t('menu')}
                    className="app-shell__account-menu data-[state=open]:bg-surface-high data-[state=open]:text-ink"
                    size="icon-tap"
                    type="button"
                    variant="capsule"
                >
                    <UserRound aria-hidden strokeWidth={1.6} />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                alignOffset={-9}
                aria-label={t('menu')}
                className="max-h-(--radix-popover-content-available-height) w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl glass p-2 md:w-76"
                sideOffset={18}
            >
                <AccountMenuRow label={t('account')}>
                    {signedIn ? (
                        <Button
                            className={SESSION_BUTTON_CLASS}
                            disabled={isPending}
                            onClick={signOut}
                            type="button"
                            variant="outline"
                        >
                            {signOutLabel}
                        </Button>
                    ) : (
                        <Button
                            asChild
                            className={SESSION_BUTTON_CLASS}
                            variant="outline"
                        >
                            <BlockableLink
                                href={routes.auth.login}
                                onClick={close}
                                {...prefetch}
                            >
                                {t('logIn')}
                            </BlockableLink>
                        </Button>
                    )}
                </AccountMenuRow>
                {signedIn ? (
                    <Button asChild className={LINK_CLASS} variant="capsule">
                        <BlockableLink
                            href={routes.profile.index}
                            onClick={close}
                            {...prefetch}
                        >
                            {t('profile')}
                        </BlockableLink>
                    </Button>
                ) : null}
                <AccountMenuChoice
                    label={t('language')}
                    onChoose={(next) => {
                        close();
                        switchLanguage(next);
                    }}
                    options={LOCALES.map((option) => ({
                        label: localeName(option),
                        lang: option,
                        value: option,
                    }))}
                    value={locale}
                />
                <AccountMenuChoice
                    label={t('theme')}
                    onChoose={setTheme}
                    options={[
                        { label: t('night'), value: ColorMode.Dark },
                        { label: t('day'), value: ColorMode.Light },
                    ]}
                    value={parseColorMode(resolvedTheme)}
                />
                <div className="px-3.5 py-1.5">
                    <Separator className="bg-line" />
                </div>
                {siteContent.socialLinks.map((profile) => (
                    <Button
                        asChild
                        className={LINK_CLASS}
                        key={profile.url}
                        variant="capsule"
                    >
                        <a
                            href={profile.url}
                            onClick={close}
                            rel="noreferrer"
                            target="_blank"
                        >
                            {profile.title}
                        </a>
                    </Button>
                ))}
            </PopoverContent>
        </Popover>
    );
}
