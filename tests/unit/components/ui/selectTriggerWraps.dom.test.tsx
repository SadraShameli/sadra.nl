import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';

describe('SelectTrigger', () => {
    afterEach(() => {
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('wraps a long chosen text and grows with it instead of cutting it off', () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        act(() => {
            root.render(
                <Select value="long">
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="long">A long choice</SelectItem>
                    </SelectContent>
                </Select>,
            );
        });
        const classes = [
            ...(container.querySelector('[data-slot="select-trigger"]')
                ?.classList ?? []),
        ];
        expect(classes).toContain('min-h-9');
        expect(classes).not.toContain('h-9');
        expect(classes).not.toContain('whitespace-nowrap');
        expect(classes).not.toContain('[&>span]:truncate');
        act(() => {
            root.unmount();
        });
    });
});
