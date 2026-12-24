'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';

import { Button } from '~/components/ui/button';
import { oppositeColorMode, parseColorMode } from '~/lib/theme';

export function ColorModeToggle({
    className,
}: {
    readonly className?: string;
}) {
    const t = useTranslations('common.colorMode');
    const { resolvedTheme, setTheme } = useTheme();
    return (
        <Button
            aria-label={t('toggle')}
            className={className}
            onClick={() => {
                setTheme(oppositeColorMode(parseColorMode(resolvedTheme)));
            }}
            size="icon-tap"
            type="button"
            variant="capsule"
        >
            <Sun aria-hidden className="hidden dark:block" strokeWidth={1.6} />
            <Moon aria-hidden className="dark:hidden" strokeWidth={1.6} />
        </Button>
    );
}
