import { ScopedMessages } from '~/components/ScopedMessages';

export default function ResumeLayout({
    children,
}: LayoutProps<'/[locale]/profile/resume'>) {
    return <ScopedMessages namespaces={['resume']}>{children}</ScopedMessages>;
}
