import { type SVGProps } from 'react';

export default function GoogleIcon(properties: SVGProps<SVGSVGElement>) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" {...properties}>
            <path
                d="M12 5c1.617 0 3.067.555 4.207 1.643l3.087-3.087C17.453 1.795 14.969.8 12 .8 7.392.8 3.397 3.46 1.387 7.34l3.595 2.787C5.94 7.255 8.74 5 12 5z"
                fill="currentColor"
            />
            <path
                d="M23.2 12.27c0-.815-.073-1.6-.21-2.354H12v4.452h6.29c-.27 1.45-1.09 2.68-2.32 3.5l3.59 2.78c2.1-1.94 3.31-4.79 3.31-8.378z"
                fill="currentColor"
            />
            <path
                d="M4.98 14.13a7.21 7.21 0 0 1-.38-2.13c0-.74.13-1.46.36-2.13L1.39 7.08A11.95 11.95 0 0 0 0 12c0 1.94.47 3.77 1.39 5.42l3.59-2.79z"
                fill="currentColor"
            />
            <path
                d="M12 23.2c3.24 0 5.96-1.07 7.95-2.91l-3.59-2.78c-1 .67-2.28 1.06-4.36 1.06-3.26 0-6.06-2.25-7.06-5.42L1.39 16.94C3.4 20.74 7.39 23.2 12 23.2z"
                fill="currentColor"
            />
        </svg>
    );
}
