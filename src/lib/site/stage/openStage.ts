import { canDrawInBackground, openRemoteStage } from './RemoteStage';
import { loadPageFonts } from './stageFonts';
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
        loadPageFonts(recipe.fonts),
    ]);
    return createStageScene(recipe, options);
}
