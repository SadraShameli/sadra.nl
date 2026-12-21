import { describe, expect, it } from 'vitest';

import { displayUrl } from '~/lib/displayUrl';

describe('displayUrl', () => {
    it('shows a bare origin as its host', () => {
        expect(displayUrl('https://sadra.nl')).toBe('sadra.nl');
        expect(displayUrl('https://sadra.nl/')).toBe('sadra.nl');
    });

    it('keeps the path, query and fragment after the host', () => {
        expect(displayUrl('https://linkedin.com/in/sadrashameli')).toBe(
            'linkedin.com/in/sadrashameli',
        );
        expect(displayUrl('https://sadra.nl/#portfolio')).toBe(
            'sadra.nl/#portfolio',
        );
        expect(displayUrl('https://example.com:8080/a?b=1')).toBe(
            'example.com:8080/a?b=1',
        );
    });

    it('rejects a value that is not a URL', () => {
        expect(() => displayUrl('sadra.nl')).toThrow(TypeError);
    });
});
