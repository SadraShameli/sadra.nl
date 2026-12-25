'use client';

import { AtSign, Globe, LogOut, Moon, Sun, UserRound } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { SocialIcon } from '~/components/ui/social-icon';
import { useHoverMenu } from '~/components/useHoverMenu';
import { useSignOut } from '~/lib/auth/useSignOut';
import { LOCALES } from '~/lib/i18n/Locale';
import { localeName } from '~/lib/i18n/localeName';
import { useSwitchLanguage } from '~/lib/i18n/useSwitchLanguage';
import { siteContent } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { ColorMode, parseColorMode } from '~/lib/theme';

import { AccountMenuChoice } from './AccountMenuChoice';
import {
    ACCOUNT_MENU_ICON_CLASS,
    ACCOUNT_MENU_ROW_CLASS,
} from './accountMenuStyle';
import { useIntentPrefetch } from './useIntentPrefetch';

const SEPARATOR_CLASS = 'mx-2.5 my-1.5 bg-line';

export function AccountMenu({ signedIn }: { readonly signedIn: boolean }) {
    const t = useTranslations('navigation.account');
    const locale = useLocale();
    const switchLanguage = useSwitchLanguage();
    const { resolvedTheme, setTheme } = useTheme();
    const { isPending, label: signOutLabel, signOut } = useSignOut();
    const prefetch = useIntentPrefetch();
    const { content, menu, trigger } = useHoverMenu();
    const colorMode = parseColorMode(resolvedTheme);
    const themeLabel: Readonly<Record<ColorMode, string>> = {
        [ColorMode.Dark]: t('dark'),
        [ColorMode.Light]: t('light'),
    };
    return (
        <DropdownMenu {...menu}>
            <DropdownMenuTrigger asChild {...trigger}>
                <Button
                    aria-label={t('menu')}
                    className="app-shell__account-menu data-[state=open]:bg-surface-high data-[state=open]:text-ink"
                    size="icon-tap"
                    type="button"
                    variant="capsule"
                >
                    <UserRound aria-hidden strokeWidth={1.6} />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                alignOffset={-9}
                aria-label={t('menu')}
                className="w-58 rounded-2xl border-line bg-ground p-1.5"
                sideOffset={18}
                {...content}
            >
                <DropdownMenuItem asChild className={ACCOUNT_MENU_ROW_CLASS}>
                    <BlockableLink
                        href={
                            signedIn ? routes.profile.index : routes.auth.login
                        }
                        {...prefetch}
                    >
                        <UserRound
                            aria-hidden
                            className={ACCOUNT_MENU_ICON_CLASS}
                            strokeWidth={1.6}
                        />
                        {t(signedIn ? 'profile' : 'logIn')}
                    </BlockableLink>
                </DropdownMenuItem>
                {signedIn ? (
                    <DropdownMenuItem
                        className={ACCOUNT_MENU_ROW_CLASS}
                        disabled={isPending}
                        onSelect={signOut}
                    >
                        <LogOut
                            aria-hidden
                            className={ACCOUNT_MENU_ICON_CLASS}
                            strokeWidth={1.6}
                        />
                        {signOutLabel}
                    </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator className={SEPARATOR_CLASS} />
                <AccountMenuChoice
                    icon={Globe}
                    label={t('language')}
                    onChoose={switchLanguage}
                    options={LOCALES.map((option) => ({
                        label: localeName(option),
                        lang: option,
                        value: option,
                    }))}
                    shownValue={locale.toUpperCase()}
                    value={locale}
                />
                <AccountMenuChoice
                    icon={colorMode === ColorMode.Dark ? Moon : Sun}
                    label={t('theme')}
                    onChoose={setTheme}
                    options={[ColorMode.Dark, ColorMode.Light].map((mode) => ({
                        label: themeLabel[mode],
                        value: mode,
                    }))}
                    shownValue={themeLabel[colorMode]}
                    staysOpen
                    value={colorMode}
                />
                <DropdownMenuSeparator className={SEPARATOR_CLASS} />
                <DropdownMenuGroup
                    aria-label={t('socials')}
                    className="flex min-h-11 items-center pr-1 pl-2.5 md:min-h-9.5"
                >
                    <span className="mr-auto flex items-center gap-2.5 text-sm font-medium text-ink-nav">
                        <AtSign
                            aria-hidden
                            className="size-4.5"
                            strokeWidth={1.6}
                        />
                        {t('socials')}
                    </span>
                    {siteContent.socialLinks.map((profile) => (
                        <DropdownMenuItem
                            asChild
                            className="size-10 justify-center rounded-full p-0 text-ink-nav md:size-7.5"
                            key={profile.url}
                        >
                            <a
                                aria-label={profile.title}
                                href={profile.url}
                                rel="noreferrer"
                                target="_blank"
                            >
                                <span className="[&_svg]:size-4.5 [&_svg]:text-current!">
                                    <SocialIcon platform={profile.platform} />
                                </span>
                            </a>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
