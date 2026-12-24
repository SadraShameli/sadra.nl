import { redirect } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { reportActionFailure } from '~/components/reportActionFailure';

const toasts = vi.hoisted(() => ({ error: vi.fn() }));

vi.mock('sonner', () => ({ toast: toasts }));

function redirectError(): unknown {
    try {
        redirect('/profile/account');
    } catch (error) {
        return error;
    }
}

describe('reportActionFailure', () => {
    beforeEach(() => {
        toasts.error.mockClear();
    });

    it('names a failed action', () => {
        reportActionFailure(new Error('down'), 'The plan could not be saved.');
        expect(toasts.error).toHaveBeenCalledWith(
            'The plan could not be saved.',
        );
    });

    it('lets the redirect of a finished action through', () => {
        const error = redirectError();
        expect(() => reportActionFailure(error, 'Failed.')).toThrow(
            'NEXT_REDIRECT',
        );
        expect(toasts.error).not.toHaveBeenCalled();
    });
});
