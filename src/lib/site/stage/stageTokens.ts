import { ColorMode } from '~/lib/theme';

export interface StageTokens {
    readonly camel: string;
    readonly ground: string;
    readonly groundAlternate: string;
    readonly ink: string;
    readonly inkMuted: string;
    readonly metalEdge: string;
    readonly metalHigh: string;
    readonly mode: ColorMode;
}

export function readStageTokens(root: HTMLElement): StageTokens {
    const styles = getComputedStyle(root);
    const token = (name: string) => styles.getPropertyValue(name).trim();
    return {
        camel: token('--camel'),
        ground: token('--ground'),
        groundAlternate: token('--ground-alt'),
        ink: token('--ink'),
        inkMuted: token('--ink-muted'),
        metalEdge: token('--metal-edge'),
        metalHigh: token('--metal-hi'),
        mode: root.classList.contains(ColorMode.Dark)
            ? ColorMode.Dark
            : ColorMode.Light,
    };
}
