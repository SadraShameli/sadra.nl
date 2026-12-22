import { Color } from 'three';

import { type ColorMode } from '~/lib/theme';

import { type StageTokens } from './stageTokens';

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

export function createStagePalette(tokens: StageTokens): StagePalette {
    return {
        camel: new Color(tokens.camel),
        ground: new Color(tokens.ground),
        groundAlternate: new Color(tokens.groundAlternate),
        ink: new Color(tokens.ink),
        inkMuted: new Color(tokens.inkMuted),
        metalEdge: new Color(tokens.metalEdge),
        metalHigh: new Color(tokens.metalHigh),
        mode: tokens.mode,
    };
}
