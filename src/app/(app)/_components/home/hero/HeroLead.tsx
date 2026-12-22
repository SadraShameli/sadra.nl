import { ArrowDown, ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { Magnetic } from '~/app/(app)/_components/home/chapter/Magnetic';
import { Button } from '~/components/ui/button';
import { homepageContent } from '~/lib/site/content';
import { homeSectionHref, HomeSectionId } from '~/lib/site/homeSections';
import { routes } from '~/lib/site/routes';

export function HeroLead() {
    const { lead, portfolioLabel, toolsLabel } = homepageContent.hero;
    return (
        <div className="hero-lead flex max-w-90 flex-col gap-6 max-md:gap-4 wide-stage:max-w-[min(22.5rem,42vw)]">
            <p className="m-0 type-body text-ink-soft max-md:text-base/snug">
                {lead}
            </p>
            <div className="flex flex-wrap gap-3">
                <Magnetic>
                    <Button asChild>
                        <Link href={homeSectionHref(HomeSectionId.Tools)}>
                            {toolsLabel}
                            <ArrowDown aria-hidden data-icon="inline-end" />
                        </Link>
                    </Button>
                </Magnetic>
                <Magnetic>
                    <Button asChild variant="outline">
                        <Link href={routes.portfolio}>
                            {portfolioLabel}
                            <ArrowRight aria-hidden data-icon="inline-end" />
                        </Link>
                    </Button>
                </Magnetic>
            </div>
        </div>
    );
}
