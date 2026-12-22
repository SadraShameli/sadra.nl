'use client';

import { motion, type MotionValue, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import Link from 'next/link';

import { Magnetic } from '~/app/(app)/_components/home/chapter/Magnetic';
import { Button } from '~/components/ui/button';
import { homepageContent } from '~/lib/site/content';
import { homeSectionHref, HomeSectionId } from '~/lib/site/homeSections';

const TEXT_CLASS = 'm-0 type-body text-ink-soft [grid-area:1/1]';

export function HeroLead({
    progress,
}: {
    readonly progress: MotionValue<number>;
}) {
    const { lead, reverse, toolsLabel } = homepageContent.hero;
    const leadOpacity = useTransform(progress, [0.36, 0.48], [1, 0]);
    const leadShift = useTransform(progress, [0.36, 0.48], [0, -16]);
    const reverseOpacity = useTransform(progress, [0.52, 0.64], [0, 1]);
    const reverseShift = useTransform(progress, [0.52, 0.64], [16, 0]);
    return (
        <div className="hero-lead flex max-w-90 flex-col gap-6 max-md:gap-5 wide-stage:max-w-[min(22.5rem,38vw)]">
            <div className="grid">
                <motion.p
                    className={TEXT_CLASS}
                    style={{ opacity: leadOpacity, y: leadShift }}
                >
                    {lead}
                </motion.p>
                <motion.p
                    className={TEXT_CLASS}
                    style={{ opacity: reverseOpacity, y: reverseShift }}
                >
                    {reverse}
                </motion.p>
            </div>
            <Magnetic className="self-start">
                <Button asChild>
                    <Link href={homeSectionHref(HomeSectionId.Tools)}>
                        {toolsLabel}
                        <ArrowDown aria-hidden data-icon="inline-end" />
                    </Link>
                </Button>
            </Magnetic>
        </div>
    );
}
