import { canDrawInBackground, openRemoteStage } from './RemoteStage';
import { type Stage, type StageOptions } from './StageOptions';
import { type StageRecipe } from './StageRecipe';

export async function openStage(
    recipe: StageRecipe,
    options: StageOptions<HTMLCanvasElement>,
    signal: AbortSignal,
): Promise<Stage> {
    if (canDrawInBackground()) return openRemoteStage(recipe, options, signal);
    const [{ createStageScene }] = await Promise.all([
        import('./createStageScene'),
        ...recipe.fonts.map((font) => document.fonts.load(font)),
    ]);
    return createStageScene(recipe, options);
}
