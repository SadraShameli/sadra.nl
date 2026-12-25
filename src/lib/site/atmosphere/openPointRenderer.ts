import { PointCloudUnavailableError } from './PointCloud';

export function openPointRenderer<Renderer>(
    canvas: HTMLCanvasElement | null,
    create: (canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) => Renderer,
): null | Renderer {
    const gl = canvas?.getContext('webgl2', {
        antialias: false,
        powerPreference: 'low-power',
    });
    if (!canvas || !gl) return null;
    try {
        return create(canvas, gl);
    } catch (error) {
        if (!(error instanceof PointCloudUnavailableError)) throw error;
        console.warn(error.message);
        return null;
    }
}
