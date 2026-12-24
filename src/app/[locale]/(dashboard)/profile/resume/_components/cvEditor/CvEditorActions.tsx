'use client';

import { FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import { RESUME_NAME } from '~/lib/schemas/resume';
import { routes, withQuery } from '~/lib/site/routes';

export function CvEditorActions({
    cvId,
    isPending,
}: {
    readonly cvId: null | string;
    readonly isPending: boolean;
}) {
    const t = useTranslations('resume.editor');
    return (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
            {cvId !== null && (
                <Button asChild type="button" variant="ghost">
                    <a
                        href={withQuery(routes.resume.pdf(RESUME_NAME), {
                            cv: cvId,
                        })}
                        rel="noopener noreferrer"
                        target="_blank"
                    >
                        <FileText />
                        {t('viewSavedPdf')}
                    </a>
                </Button>
            )}
            <div className="ms-auto flex items-center gap-2">
                <Button asChild type="button" variant="outline">
                    <BlockableLink href={routes.resume.index}>
                        {t('back')}
                    </BlockableLink>
                </Button>
                <Button disabled={isPending} type="submit">
                    {t(isPending ? 'saving' : 'save')}
                </Button>
            </div>
        </div>
    );
}
