import { siteContent } from './content';

export function tabTitle(page: string): string {
    return `${page} · ${siteContent.metaTitle}`;
}
