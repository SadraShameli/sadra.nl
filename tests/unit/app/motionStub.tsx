import { type ReactNode } from 'react';

interface StubProperties {
    readonly children?: ReactNode;
    readonly className?: string;
}

export const motionStub = {
    AnimatePresence: ({ children }: StubProperties) => children,
    motion: {
        div: ({ children, className }: StubProperties) => (
            <div className={className}>{children}</div>
        ),
        span: ({ children, className }: StubProperties) => (
            <span className={className}>{children}</span>
        ),
    },
};
