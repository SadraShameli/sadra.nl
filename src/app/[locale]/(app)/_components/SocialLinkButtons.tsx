import { Button } from '~/components/ui/button';
import { SocialIcon } from '~/components/ui/social-icon';
import { type SocialProfile } from '~/lib/site/content';

export function SocialLinkButtons({
    className,
    onFollow,
    profiles,
}: {
    readonly className?: string;
    readonly onFollow?: () => void;
    readonly profiles: readonly SocialProfile[];
}) {
    return profiles.map((profile) => (
        <Button
            asChild
            className={className}
            key={profile.url}
            size="icon-tap"
            variant="capsule"
        >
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
