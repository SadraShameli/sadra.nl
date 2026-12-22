import { type StageFontFace } from './stageFonts';
import { type StageLook, type StageSize } from './StageOptions';
import { type StageRecipe } from './StageRecipe';
import { type StageTokens } from './stageTokens';

export enum StageOrder {
    Beat = 'beat',
    Open = 'open',
    Point = 'point',
    Progress = 'progress',
    Recolor = 'recolor',
    Resize = 'resize',
    Rest = 'rest',
    Start = 'start',
    Stop = 'stop',
}

export enum StageReport {
    Failed = 'failed',
    Lost = 'lost',
    Ready = 'ready',
}

export interface BeatOrder {
    readonly order: StageOrder.Beat;
    readonly time: number;
}

export interface OpenOrder {
    readonly canvas: OffscreenCanvas;
    readonly faces: readonly StageFontFace[];
    readonly isDoubled: boolean;
    readonly look: StageLook;
    readonly order: StageOrder.Open;
    readonly recipe: StageRecipe;
}

export type PlayOrder =
    | {
          readonly order: StageOrder.Point;
          readonly x: number;
          readonly y: number;
      }
    | { readonly order: StageOrder.Progress; readonly progress: number }
    | { readonly order: StageOrder.Recolor; readonly tokens: StageTokens }
    | { readonly order: StageOrder.Resize; readonly size: StageSize }
    | {
          readonly order: StageOrder.Rest | StageOrder.Start | StageOrder.Stop;
      };

export type StageCommand = BeatOrder | OpenOrder | PlayOrder;

export type StageMessage =
    | { readonly reason: string; readonly report: StageReport.Failed }
    | { readonly report: StageReport.Lost | StageReport.Ready };
