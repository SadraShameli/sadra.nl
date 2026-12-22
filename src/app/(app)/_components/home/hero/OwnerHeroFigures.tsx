import { DEFAULT_HERO_SHOWCASE, HeroShowcase } from '~/lib/site/HeroShowcase';
import { readOwnerHeroShowcase } from '~/server/site/HeroShowcaseReads';

import { HeroFigures } from './HeroFigures';

const DEFAULT_VIEW = HeroShowcase.fromInput(DEFAULT_HERO_SHOWCASE).toView();

export async function OwnerHeroFigures() {
    const figures = await readOwnerHeroShowcase();
    return (
        <HeroFigures
            showcase={
                figures === null
                    ? DEFAULT_VIEW
                    : new HeroShowcase(figures).toView()
            }
        />
    );
}

export function PlaceholderHeroFigures() {
    return <HeroFigures showcase={DEFAULT_VIEW} />;
}
