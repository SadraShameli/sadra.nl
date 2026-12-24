import { ScopedMessages } from '~/components/ScopedMessages';

export default function ResumeLayout({
    children,
}: LayoutProps<'/[locale]/resume'>) {
    return <ScopedMessages namespaces={['resume']}>{children}</ScopedMessages>;
}
