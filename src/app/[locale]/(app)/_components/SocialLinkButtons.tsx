import { Button } from '~/components/ui/button';
import { SocialIcon } from '~/components/ui/social-icon';
import { siteContent } from '~/lib/site/content';

export function SocialLinkButtons({
    onFollow,
}: {
    readonly onFollow?: () => void;
}) {
    return siteContent.socialLinks.map((profile) => (
        <Button asChild key={profile.url} size="icon-tap" variant="capsule">
            <a
                aria-label={profile.title}
                href={profile.url}
                onClick={onFollow}
                rel="noreferrer"
                target="_blank"
            >
                <SocialIcon platform={profile.platform} />
            </a>
        </Button>
    ));
}
