const HEADER = `#version 300 es
precision highp float;
uniform float uTime;
uniform float uScroll;
uniform float uAspect;
uniform float uPixels;
uniform float uTerrain;
uniform vec2 uPointer;
out float vLight;
out float vCore;
`;

export const DUST_VERTEX_SHADER = `${HEADER}
in vec4 aSeed;
void main() {
    vCore = 0.22;
    float depth = aSeed.z;
    float x = fract(aSeed.x + uTime * 0.0022 * depth + uPointer.x * 0.014 * depth);
    float y = fract(aSeed.y + uTime * 0.0011 * depth - uScroll * 0.34 * depth - uPointer.y * 0.014 * depth);
    float twinkle = 0.62 + 0.38 * sin(uTime * (0.5 + depth) + aSeed.w * 6.2831);
    vLight = twinkle * (0.12 + 0.88 * depth * depth);
    gl_Position = vec4(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
    gl_PointSize = uPixels * (0.9 + 2.1 * depth * depth);
}
`;

export const TERRAIN_VERTEX_SHADER = `${HEADER}
in vec2 aSpot;
float height(vec2 spot) {
    float time = uTime * 0.32;
    return 0.42 * sin(spot.x * 0.8 + time + spot.y * 0.55)
        + 0.24 * sin(spot.x * 1.9 - time * 0.8 + spot.y * 0.9)
        + 0.2 * sin(spot.y * 1.35 + time * 1.2 - spot.x * 0.35);
}
void main() {
    vCore = 0.22;
    float depth = mix(1.1, 9.5, aSpot.y * aSpot.y);
    vec2 spot = vec2((aSpot.x - 0.5) * (4.0 + depth * 2.3), depth);
    vec2 pointer = vec2(uPointer.x * depth * 0.62 * uAspect, 3.2 - uPointer.y * 1.6);
    float nudge = exp(-dot(spot - pointer, spot - pointer) * 0.55) * 0.34;
    float level = height(spot);
    float rise = level - height(spot + vec2(0.16, -0.16));
    vec3 point = vec3(spot.x, -1.34 + level * 0.42 + nudge, spot.y);
    gl_Position = vec4(point.x * 1.55 / (uAspect * point.z), point.y * 1.55 / point.z - 0.12, 0.0, 1.0);
    float sides = smoothstep(0.0, 0.16, aSpot.x) * smoothstep(1.0, 0.84, aSpot.x);
    float far = smoothstep(9.5, 5.0, depth);
    vLight = uTerrain * sides * far * clamp(0.3 + rise * 3.4 + nudge * 1.6, 0.05, 1.0);
    gl_PointSize = uPixels * clamp(3.6 / sqrt(point.z), 1.1, 3.0);
}
`;

export const CITY_LIGHT_VERTEX_SHADER = `#version 300 es
precision highp float;
uniform float uTime;
uniform vec2 uView;
uniform float uRadius;
uniform float uPixels;
uniform float uCore;
in vec4 aLight;
out float vLight;
out float vCore;
void main() {
    float turn = aLight.x - 0.157 - sin(uTime * 0.07) * 0.227;
    float tilt = -0.279;
    vec3 ground = vec3(cos(aLight.y) * sin(turn), sin(aLight.y), cos(aLight.y) * cos(turn));
    vec2 seen = vec2(ground.x, ground.y * cos(tilt) - ground.z * sin(tilt));
    float front = ground.y * sin(tilt) + ground.z * cos(tilt);
    vec2 spot = vec2(uView.x * 0.5 + seen.x * uRadius, uRadius - seen.y * uRadius);
    float side = seen.x * uRadius / (uView.x * 0.55);
    float below = spot.y / (uView.x * 0.29);
    float twinkle = 0.86 + 0.14 * sin(uTime * 1.3 + aLight.x * 9000.0);
    vCore = uCore;
    vLight = step(0.0, front) * twinkle * aLight.z * max(0.0, 1.0 - below * 0.55) * max(0.0, 1.0 - side * side);
    gl_Position = vec4(spot.x / uView.x * 2.0 - 1.0, 1.0 - spot.y / uView.y * 2.0, 0.0, 1.0);
    gl_PointSize = uPixels * aLight.w * clamp(uView.x / 1280.0, 0.6, 1.3);
}
`;

export const POINT_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform float uInk;
uniform float uStrength;
in float vLight;
in float vCore;
out vec4 outColor;
void main() {
    float edge = smoothstep(0.5, vCore, length(gl_PointCoord - 0.5));
    float alpha = edge * vLight * uStrength;
    outColor = vec4(vec3(uInk * alpha), alpha);
}
`;
