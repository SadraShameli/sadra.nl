import { type ColorRepresentation, MeshPhysicalMaterial } from 'three';

export function metal(
    color: ColorRepresentation,
    metalness: number,
    roughness: number,
): MeshPhysicalMaterial {
    return new MeshPhysicalMaterial({ color, metalness, roughness });
}
