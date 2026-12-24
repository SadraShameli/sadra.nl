'use client';

import { UserRound } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';

import { Button } from '~/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { useSignOut } from '~/lib/auth/useSignOut';
import { LOCALES } from '~/lib/i18n/Locale';
import { localeName } from '~/lib/i18n/localeName';
import { Link } from '~/lib/i18n/navigation';
import { switchLanguage } from '~/lib/i18n/switchLanguage';
import { siteContent } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { ColorMode, parseColorMode } from '~/lib/theme';

import { AccountMenuChoice } from './AccountMenuChoice';
import { AccountMenuRow } from './AccountMenuRow';
import { useIntentPrefetch } from './useIntentPrefetch';

const ITEM_CLASS =
    'min-h-11 rounded-2xl px-3.5 text-sm font-medium text-ink-nav';

const BUTTON_CLASS =
    'h-9.5 rounded-full border border-line-strong bg-surface px-4 text-sm text-ink transition-colors focus:border-line-hover motion-reduce:transition-none';

export function AccountMenu({ signedIn }: { readonly signedIn: boolean }) {
    const t = useTranslations('navigation.account');
    const locale = useLocale();
    const { resolvedTheme, setTheme } = useTheme();
    const { isPending, label: signOutLabel, signOut } = useSignOut();
    const prefetch = useIntentPrefetch();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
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
                className="w-[calc(100vw-2rem)] rounded-3xl glass p-2 md:w-76"
                collisionPadding={16}
                sideOffset={18}
            >
                <AccountMenuRow label={t('account')}>
                    {signedIn ? (
                        <DropdownMenuItem
                            className={BUTTON_CLASS}
                            disabled={isPending}
                            onSelect={signOut}
                        >
                            {signOutLabel}
                        </DropdownMenuItem>
                    ) : (
                        <DropdownMenuItem asChild className={BUTTON_CLASS}>
                            <Link href={routes.auth.login} {...prefetch}>
                                {t('logIn')}
                            </Link>
                        </DropdownMenuItem>
                    )}
                </AccountMenuRow>
                {signedIn ? (
                    <DropdownMenuItem asChild className={ITEM_CLASS}>
                        <Link href={routes.profile.index} {...prefetch}>
                            {t('profile')}
                        </Link>
                    </DropdownMenuItem>
                ) : null}
                <AccountMenuChoice
                    label={t('language')}
                    onChoose={(next) => switchLanguage(locale, next)}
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
                    staysOpen
                    value={parseColorMode(resolvedTheme)}
                />
                <DropdownMenuSeparator className="mx-3.5 my-1.5 bg-line" />
                {siteContent.socialLinks.map((profile) => (
                    <DropdownMenuItem
                        asChild
                        className={ITEM_CLASS}
                        key={profile.url}
                    >
                        <Link
                            href={profile.url}
                            rel="noreferrer"
                            target="_blank"
                        >
                            {profile.title}
                        </Link>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
