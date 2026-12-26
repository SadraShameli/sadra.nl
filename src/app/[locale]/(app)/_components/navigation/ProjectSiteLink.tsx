import { ArrowUpRight } from 'lucide-react';

import { BlockableLink } from '~/components/NavigationBlocker';
import { displayUrl } from '~/lib/displayUrl';
import { type ExternalUrl } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

export function ProjectSiteLink({
    className,
    url,
}: {
    readonly className?: string;
    readonly url: ExternalUrl;
}) {
    return (
        <BlockableLink
            className={cn(
                'inline-flex items-center gap-1 rounded-sm text-ink underline decoration-line-hover underline-offset-4 focus-camel hover:decoration-ink',
                className,
            )}
            href={url}
            rel="noreferrer"
            target="_blank"
        >
            {displayUrl(url)}
            <ArrowUpRight aria-hidden className="size-[1em] shrink-0" />
        </BlockableLink>
    );
}
