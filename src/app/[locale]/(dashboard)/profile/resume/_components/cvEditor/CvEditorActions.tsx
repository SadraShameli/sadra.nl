'use client';

import { FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { SaveBar } from '~/components/dashboard';
import { useAskBeforeLosingChanges } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import { RESUME_NAME } from '~/lib/schemas/resume';
import { routes, withQuery } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

export function CvEditorActions({
    cvId,
    isDirty,
    isPending,
    onCancel,
}: {
    readonly cvId: null | string;
    readonly isDirty: boolean;
    readonly isPending: boolean;
    readonly onCancel: () => void;
}) {
    const t = useTranslations('resume.editor');
    const footer = useTranslations('profile.footer');
    const askBeforeLosing = useAskBeforeLosingChanges();
    return (
        <SaveBar
            cancel={
                isDirty && (
                    <Button
                        disabled={isPending}
                        onClick={() => askBeforeLosing(onCancel)}
                        type="button"
                        variant="outline"
                    >
                        {footer('cancel')}
                    </Button>
                )
            }
            note={isDirty ? footer('unsaved') : null}
            save={
                <Button
                    disabled={isPending || (cvId !== null && !isDirty)}
                    type="submit"
                >
                    {t(isPending ? 'saving' : 'save')}
                </Button>
            }
            start={
                cvId !== null && (
                    <Button asChild variant="outline">
                        <a
                            href={withQuery(routes.resume.pdf(RESUME_NAME), {
                                cv: cvId,
                            })}
                            rel="noopener noreferrer"
                            target="_blank"
                        >
                            <FileText />
                            <span className={cn(isDirty && 'max-md:sr-only')}>
                                {t('viewSavedPdf')}
                            </span>
                        </a>
                    </Button>
                )
            }
        />
    );
}
