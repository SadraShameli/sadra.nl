import { ScopedMessages } from '~/components/ScopedMessages';

export default function ProfileLayout({
    children,
}: LayoutProps<'/[locale]/profile'>) {
    return <ScopedMessages namespaces={['profile']}>{children}</ScopedMessages>;
}
