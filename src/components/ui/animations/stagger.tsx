'use client';

import { type ReactNode, useEffect, useRef } from 'react';

type StaggerProperties = {
    children?: ReactNode[];
    className?: string;
};

const STAGGER_MS = 100;
const DURATION_MS = 250;

export default function StaggerAnimation({
    children,
    className,
}: StaggerProperties) {
    const reference = useRef<HTMLUListElement>(null);
    useEffect(() => {
        const list = reference.current;
        if (
            !list ||
            list.getBoundingClientRect().top < window.innerHeight ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
            return;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return;
            observer.disconnect();
            for (const [index, item] of Array.from(list.children).entries()) {
                item.animate(
                    [
                        { opacity: 0, transform: 'translateX(-25px)' },
                        { opacity: 1, transform: 'translateX(0)' },
                    ],
                    {
                        delay: index * STAGGER_MS,
                        duration: DURATION_MS,
                        easing: 'ease-out',
                        fill: 'backwards',
                    },
                );
            }
        });
        observer.observe(list);
        return () => observer.disconnect();
    }, []);
    return (
        <ul className={className} ref={reference}>
            {children?.map((child, index) => (
                <li key={index}>{child}</li>
            ))}
        </ul>
    );
}
