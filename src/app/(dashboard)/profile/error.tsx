'use client';

import {
    SectionError,
    type SectionErrorProperties,
    SectionErrorScope,
} from '~/components/SectionError';

export default function ProfileError(properties: SectionErrorProperties) {
    return (
        <SectionError
            {...properties}
            scope={SectionErrorScope.Dashboard}
            section="Your profile"
        />
    );
}
