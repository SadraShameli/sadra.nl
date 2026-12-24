import { type SVGProps } from 'react';

export default function LinkedinIcon(properties: SVGProps<SVGSVGElement>) {
    return (
        <svg
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
            viewBox="0 0 24 24"
            {...properties}
        >
            <rect height="18" rx="5" width="18" x="3" y="3" />
            <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" />
        </svg>
    );
}
