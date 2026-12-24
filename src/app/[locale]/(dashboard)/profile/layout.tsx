import { type Metadata } from 'next';

export const metadata: Metadata = { robots: { follow: false, index: false } };

export default function ProfileLayout({
    children,
}: LayoutProps<'/[locale]/profile'>) {
    return children;
}
