import { cacheLife } from 'next/cache';

import { Horizon } from '~/components/atmosphere/Horizon';
import { BlockableLink } from '~/components/NavigationBlocker';
import { SocialIcon } from '~/components/ui/social-icon';
import { serverText } from '~/lib/i18n/serverText';
import { siteContent } from '~/lib/site/content';
import { emphasisHeading } from '~/lib/site/emphasisHeading';
import { HOME_SECTIONS } from '~/lib/site/homeSections';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import { ChapterHeading } from './home/chapter/ChapterHeading';
import { Marquee } from './home/Marquee';
import { HomeSectionLink } from './navigation/HomeSectionLink';

const FINE_PRINT = [
    { href: routes.legal.privacy, labelKey: 'footer.privacy' },
    { href: routes.legal.terms, labelKey: 'footer.terms' },
] as const;

const ROW_LINK_CLASS = 'py-2 focus-camel underline-offset-4 hover:underline';

interface FooterYearProperties {
    readonly year: number;
}

export default async function Footer() {
    const year = await currentYear();
    const { socialLinks } = siteContent;
    const navigation = await serverText('navigation');
    const text = await serverText('site');
    const { t } = text;

    return (
        <footer
            className={cn(
                'app-shell__footer',
                'relative overflow-hidden border-t border-line-faint',
            )}
        >
            <div className="horizon-stage relative isolate overflow-hidden">
                <Horizon />
                <div className="relative mx-auto max-w-site px-6 pt-[calc(var(--horizon-top)+5rem)] lg:pt-[calc(var(--horizon-top)+6rem)]">
                    <div className="flex flex-col items-center gap-7 text-center">
                        <ChapterHeading
                            className="text-[clamp(44px,5vw,64px)]"
                            heading={emphasisHeading(text, 'closing')}
                        />
                        <div className="flex items-center gap-2">
                            <BlockableLink
                                className="mr-2 inline-flex h-11 items-center rounded-full selected-pill px-5 text-sm font-semibold focus-camel md:h-10"
                                href={routes.contact}
                            >
                                {t('footer.contactMe')}
                            </BlockableLink>
                            <nav
                                aria-label={t('footer.elsewhere')}
                                className="flex"
                            >
                                {socialLinks.map((profile) => (
                                    <BlockableLink
                                        aria-label={profile.title}
                                        className="inline-flex size-11 items-center justify-center rounded-full text-ink-muted focus-camel transition-colors hover:text-ink md:size-10 [&_svg]:size-4.5"
                                        href={profile.url}
                                        key={profile.url}
                                        rel="noreferrer"
                                        target="_blank"
                                    >
                                        <SocialIcon
                                            platform={profile.platform}
                                        />
                                    </BlockableLink>
                                ))}
                            </nav>
                        </div>
                    </div>
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 text-sm lg:mt-12">
                        <nav
                            aria-label={t('footer.index')}
                            className="contents"
                        >
                            {HOME_SECTIONS.map((section) => (
                                <HomeSectionLink
                                    className={cn(ROW_LINK_CLASS, 'text-ink')}
                                    key={section.id}
                                    section={section.id}
                                >
                                    {navigation.t(section.labelKey)}
                                </HomeSectionLink>
                            ))}
                        </nav>
                        <nav
                            aria-label={t('footer.finePrint')}
                            className="contents"
                        >
                            {FINE_PRINT.map((link) => (
                                <BlockableLink
                                    className={cn(
                                        ROW_LINK_CLASS,
                                        'text-ink-muted hover:text-ink',
                                    )}
                                    href={link.href}
                                    key={link.href}
                                >
                                    {t(link.labelKey)}
                                </BlockableLink>
                            ))}
                        </nav>
                    </div>
                    <p className="m-0 flex flex-col items-center justify-center gap-x-3 gap-y-1 pt-8 pb-12 text-center text-xs text-ink-muted md:flex-row">
                        <Copyright year={year} />
                        <span aria-hidden className="scale-70 max-md:hidden">
                            ✦
                        </span>
                        <span>{t('footer.madeBy')}</span>
                    </p>
                </div>
            </div>

            <Marquee
                words={[
                    { isHighlighted: true, text: t('footer.marqueeTrader') },
                    { isHighlighted: false, text: t('footer.marqueeEngineer') },
                ]}
            />
        </footer>
    );
}

function Copyright({ year }: FooterYearProperties) {
    return (
        <span>
            © {year} {siteContent.manifest.name}
        </span>
    );
}

async function currentYear(): Promise<number> {
    'use cache';
    cacheLife('days');
    return new Date().getFullYear();
}
