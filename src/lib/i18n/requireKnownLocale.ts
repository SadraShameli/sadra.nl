import 'server-only';
import { notFound } from 'next/navigation';
import { locale } from 'next/root-params';

import { isLocale } from './Locale';

export async function requireKnownLocale(): Promise<void> {
    if (!isLocale(await locale())) notFound();
}
