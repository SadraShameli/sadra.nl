import { Color } from 'three';

import { ColorMode } from '~/lib/theme';

export interface StagePalette {
    readonly camel: Color;
    readonly ground: Color;
    readonly groundAlternate: Color;
    readonly ink: Color;
    readonly inkMuted: Color;
    readonly metalEdge: Color;
    readonly metalHigh: Color;
    readonly mode: ColorMode;
}

export function readStagePalette(root: HTMLElement): StagePalette {
    const styles = getComputedStyle(root);
    const token = (name: string) =>
        new Color(styles.getPropertyValue(name).trim());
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
