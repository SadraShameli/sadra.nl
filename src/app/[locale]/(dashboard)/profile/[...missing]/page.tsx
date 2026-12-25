import { type Instant } from 'next';
import { notFound } from 'next/navigation';

export { notFoundMetadata as generateMetadata } from '~/lib/site/notFoundMetadata';

export const instant: Instant = false;

export default function MissingDashboardPage(): never {
    notFound();
}
