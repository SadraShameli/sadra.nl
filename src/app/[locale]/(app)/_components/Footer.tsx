import { ArrowUpRight } from 'lucide-react';
import { cacheLife } from 'next/cache';

import { BlockableLink } from '~/components/NavigationBlocker';
import { SocialIcon } from '~/components/ui/social-icon';
import { serverText } from '~/lib/i18n/serverText';
import { siteContent, siteTools } from '~/lib/site/content';
import { emphasisHeading } from '~/lib/site/emphasisHeading';
import { FOOTER_SECTION_NUMBER, HOME_SECTIONS } from '~/lib/site/homeSections';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import { ChapterHeading } from './home/chapter/ChapterHeading';
import { Marquee } from './home/Marquee';
import { NumberedEyebrow } from './home/NumberedEyebrow';
import { HomeSectionLink } from './navigation/HomeSectionLink';

const FINE_PRINT = [
    { href: routes.legal.privacy, labelKey: 'footer.privacy' },
    { href: routes.legal.terms, labelKey: 'footer.terms' },
    { href: routes.contact, labelKey: 'footer.contact' },
] as const;

const INDEX_LINK_CLASS =
    'flex items-baseline gap-3 text-ink-soft transition-[color,padding] duration-250 hover:pl-2 hover:text-camel focus-camel motion-reduce:transition-none';

const PHONE_FULL_WIDTH_COLUMN_CLASS = 'col-span-2 md:col-span-1';

interface FooterYearProperties {
    readonly year: number;
}

export default async function Footer() {
    const year = await currentYear();
    const { socialLinks } = siteContent;
    const navigation = await serverText('navigation');
    const text = await serverText('site');
    const { t } = text;
    const instagram = socialLinks.find(
        (profile) => profile.platform === 'instagram',
    );

    return (
        <footer
            className={cn(
                'app-shell__footer',
                'relative overflow-hidden border-t border-line-faint',
            )}
        >
            <div className="mx-auto flex max-w-site flex-col gap-10 px-6 py-24 lg:gap-14 lg:py-32">
                <NumberedEyebrow
                    label={t('footer.eyebrow')}
                    number={FOOTER_SECTION_NUMBER}
                    ruleClassName="max-w-40"
                />
                <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
                    <ChapterHeading
                        heading={emphasisHeading(text, 'closing')}
                    />
                    <div className="flex max-w-115 flex-col gap-8">
                        <p className="m-0 type-body text-ink-muted">
                            {t('footer.body')}
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <BlockableLink
                                className="inline-flex h-14.5 items-center gap-3 rounded-full selected-pill px-7 text-base font-semibold focus-camel"
                                href={routes.contact}
                            >
                                {t('footer.contactMe')}
                                <ArrowUpRight
                                    aria-hidden
                                    className="size-4.5"
                                    strokeWidth={1.8}
                                />
                            </BlockableLink>
                            {instagram === undefined ? null : (
                                <BlockableLink
                                    className="inline-flex h-14.5 items-center gap-3 rounded-full border border-line-strong px-6.5 text-base font-medium text-ink focus-camel transition-colors hover:border-line-hover hover:bg-surface-raised [&_svg]:size-4.5"
                                    href={instagram.url}
                                >
                                    <SocialIcon platform={instagram.platform} />
                                    {t('footer.directMessage')}
                                </BlockableLink>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-site px-6">
                <div className="grid grid-cols-2 gap-x-8 gap-y-12 border-t border-line py-16 md:gap-x-12 lg:grid-cols-4">
                    <nav
                        aria-label={t('footer.index')}
                        className={cn(
                            PHONE_FULL_WIDTH_COLUMN_CLASS,
                            'flex flex-col gap-3',
                        )}
                    >
                        <FooterHeading>{t('footer.index')}</FooterHeading>
                        {HOME_SECTIONS.map((section) => (
                            <HomeSectionLink
                                className={cn(
                                    INDEX_LINK_CLASS,
                                    'type-display-item',
                                )}
                                key={section.id}
                                section={section.id}
                            >
                                {navigation.t(section.labelKey)}
                            </HomeSectionLink>
                        ))}
                    </nav>

                    <nav
                        aria-label={t('footer.tools')}
                        className={cn(
                            PHONE_FULL_WIDTH_COLUMN_CLASS,
                            'flex flex-col gap-3',
                        )}
                    >
                        <FooterHeading>{t('footer.desk')}</FooterHeading>
                        {siteTools.map((tool) => (
                            <BlockableLink
                                className={cn(
                                    INDEX_LINK_CLASS,
                                    'font-serif text-2xl italic',
                                )}
                                href={tool.href}
                                key={tool.ticker}
                            >
                                {navigation.t(tool.shortTitleKey)}
                            </BlockableLink>
                        ))}
                    </nav>

                    <nav
                        aria-label={t('footer.elsewhere')}
                        className="flex flex-col gap-3"
                    >
                        <FooterHeading>{t('footer.elsewhere')}</FooterHeading>
                        {socialLinks.map((profile) => (
                            <BlockableLink
                                className={cn(
                                    INDEX_LINK_CLASS,
                                    'flex-col gap-0.5',
                                )}
                                href={profile.url}
                                key={profile.url}
                                rel="noreferrer"
                                target="_blank"
                            >
                                {profile.title}
                            </BlockableLink>
                        ))}
                    </nav>

                    <div className="flex flex-col gap-8">
                        <nav
                            aria-label={t('footer.finePrint')}
                            className="flex flex-col gap-3"
                        >
                            <FooterHeading>
                                {t('footer.finePrint')}
                            </FooterHeading>
                            {FINE_PRINT.map((link) => (
                                <BlockableLink
                                    className={cn(
                                        INDEX_LINK_CLASS,
                                        'text-base font-light',
                                    )}
                                    href={link.href}
                                    key={link.href}
                                >
                                    {t(link.labelKey)}
                                </BlockableLink>
                            ))}
                        </nav>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line-faint pt-6 pb-10 type-micro text-ink-muted">
                    <Copyright year={year} />
                    <span>{t('footer.madeBy')}</span>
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

function FooterHeading({ children }: { readonly children: string }) {
    return <span className="mb-2 type-micro text-ink-muted">{children}</span>;
}
