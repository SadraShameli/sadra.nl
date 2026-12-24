import { ArrowUpRight } from 'lucide-react';
import { cacheLife } from 'next/cache';

import { BlockableLink } from '~/components/NavigationBlocker';
import { SocialIcon } from '~/components/ui/social-icon';
import { homepageContent, siteContent, siteTools } from '~/lib/site/content';
import { FOOTER_SECTION_NUMBER, HOME_SECTIONS } from '~/lib/site/homeSections';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import { ChapterHeading } from './home/chapter/ChapterHeading';
import { Marquee } from './home/Marquee';
import { NumberedEyebrow } from './home/NumberedEyebrow';
import { HomeSectionLink } from './navigation/HomeSectionLink';

const FINE_PRINT = [
    { href: routes.legal.privacy, label: 'Privacy' },
    { href: routes.legal.terms, label: 'Terms' },
    { href: routes.contact, label: 'Contact' },
] as const;

const INDEX_LINK_CLASS =
    'flex items-baseline gap-3 text-ink-soft transition-[color,padding] duration-250 hover:pl-2 hover:text-camel focus-camel motion-reduce:transition-none';

const PHONE_FULL_WIDTH_COLUMN_CLASS = 'col-span-2 md:col-span-1';

enum FooterNavLabel {
    Elsewhere = 'Elsewhere',
    FinePrint = 'Fine print',
    Index = 'Index',
    Tools = 'Tools',
}

interface FooterYearProperties {
    readonly year: number;
}

export default async function Footer() {
    const year = await currentYear();
    const { socialLinks } = siteContent;
    const {
        body,
        contactLabel,
        directMessageLabel,
        eyebrow,
        heading,
        madeBy,
        marquee,
    } = homepageContent.closing;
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
                    label={eyebrow}
                    number={FOOTER_SECTION_NUMBER}
                    ruleClassName="max-w-40"
                />
                <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
                    <ChapterHeading heading={heading} />
                    <div className="flex max-w-115 flex-col gap-8">
                        <p className="m-0 type-body text-ink-muted">{body}</p>
                        <div className="flex flex-wrap gap-3">
                            <BlockableLink
                                className="inline-flex h-14.5 items-center gap-3 rounded-full selected-pill px-7 text-base font-semibold focus-camel"
                                href={routes.contact}
                            >
                                {contactLabel}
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
                                    {directMessageLabel}
                                </BlockableLink>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-site px-6">
                <div className="grid grid-cols-2 gap-x-8 gap-y-12 border-t border-line py-16 md:gap-x-12 lg:grid-cols-4">
                    <nav
                        aria-label={FooterNavLabel.Index}
                        className={cn(
                            PHONE_FULL_WIDTH_COLUMN_CLASS,
                            'flex flex-col gap-3',
                        )}
                    >
                        <FooterHeading>{FooterNavLabel.Index}</FooterHeading>
                        {HOME_SECTIONS.map((section) => (
                            <HomeSectionLink
                                className={cn(
                                    INDEX_LINK_CLASS,
                                    'type-display-item',
                                )}
                                key={section.id}
                                section={section.id}
                            >
                                {section.indexLabel}
                            </HomeSectionLink>
                        ))}
                    </nav>

                    <nav
                        aria-label={FooterNavLabel.Tools}
                        className={cn(
                            PHONE_FULL_WIDTH_COLUMN_CLASS,
                            'flex flex-col gap-3',
                        )}
                    >
                        <FooterHeading>The desk</FooterHeading>
                        {siteTools.map((tool) => (
                            <BlockableLink
                                className={cn(
                                    INDEX_LINK_CLASS,
                                    'font-serif text-2xl italic',
                                )}
                                href={tool.href}
                                key={tool.ticker}
                            >
                                {tool.shortTitle}
                            </BlockableLink>
                        ))}
                    </nav>

                    <nav
                        aria-label={FooterNavLabel.Elsewhere}
                        className="flex flex-col gap-3"
                    >
                        <FooterHeading>
                            {FooterNavLabel.Elsewhere}
                        </FooterHeading>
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
                            aria-label={FooterNavLabel.FinePrint}
                            className="flex flex-col gap-3"
                        >
                            <FooterHeading>
                                {FooterNavLabel.FinePrint}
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
                                    {link.label}
                                </BlockableLink>
                            ))}
                        </nav>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line-faint pt-6 pb-10 type-micro text-ink-muted">
                    <Copyright year={year} />
                    <span>{madeBy}</span>
                </div>
            </div>

            <Marquee words={marquee} />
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
