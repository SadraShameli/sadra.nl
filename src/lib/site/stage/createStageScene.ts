import { type Stage, type StageOptions } from './StageOptions';
import { StageKind, type StageRecipe } from './StageRecipe';
import { type StageScene } from './StageScene';

export async function createStageScene(
    recipe: StageRecipe,
    options: StageOptions,
): Promise<Stage> {
    const scene = await buildScene(recipe, options);
    await scene.prepare();
    return scene;
}

async function buildScene(
    recipe: StageRecipe,
    options: StageOptions,
): Promise<StageScene> {
    switch (recipe.kind) {
        case StageKind.Drive: {
            const { DriveScene } = await import('./DriveScene');
            return new DriveScene(options, recipe.content);
        }
        case StageKind.Headphone: {
            const { HeadphoneScene } = await import('./HeadphoneScene');
            return new HeadphoneScene(options);
        }
        case StageKind.Sensor: {
            const { SensorScene } = await import('./SensorScene');
            return new SensorScene(options, recipe.content);
        }
        case StageKind.Watch: {
            const { WatchScene } = await import('./WatchScene');
            return new WatchScene(options, recipe.content);
        }
    }
}
