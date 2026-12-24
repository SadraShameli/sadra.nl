import { act, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    FlatStage,
    type StageProgress,
    useStageProgress,
} from '~/app/[locale]/(app)/_components/home/stage/useStageProgress';

const RESTING_AT = 0.86;

describe('useStageProgress', () => {
    let container: HTMLDivElement;
    let root: Root;
    let latest: null | StageProgress;

    function Track({ flatStage }: { readonly flatStage: FlatStage }) {
        const track = useRef<HTMLDivElement>(null);
        latest = useStageProgress(track, RESTING_AT, 0, flatStage);
        return <div ref={track} />;
    }

    function progressOf(flatStage: FlatStage): number | undefined {
        act(() => {
            root.render(<Track flatStage={flatStage} />);
        });
        return latest?.exact.get();
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('matchMedia', (query: string) => ({
            addEventListener: vi.fn(),
            matches: query.includes('height < 560px'),
            removeEventListener: vi.fn(),
        }));
        latest = null;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it('rests in the open view where the stage has no room to scroll', () => {
        expect(progressOf(FlatStage.Rests)).toBe(RESTING_AT);
    });

    it('keeps following the scroll where the stage stays long', () => {
        expect(progressOf(FlatStage.Scrolls)).toBe(0);
    });
});
