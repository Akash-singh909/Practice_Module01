import { useEffect, useRef } from "react";

const vertexShader = `#version 300 es
precision highp float;

void main() {
    vec2 position = vec2(-1.0, -1.0);

    if (gl_VertexID == 1) {
        position = vec2(3.0, -1.0);
    }

    if (gl_VertexID == 2) {
        position = vec2(-1.0, 3.0);
    }

    gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `#version 300 es
precision mediump float;
precision highp int;

out vec4 outColor;

uniform float uTime;
uniform vec2 uResolution;
uniform float uFlakeSize;
uniform float uMinFlakeSize;
uniform float uPixelResolution;
uniform float uSpeed;
uniform float uDepthFade;
uniform float uFarPlane;
uniform vec3 uColor;
uniform float uBrightness;
uniform float uGamma;
uniform float uDensity;
uniform float uVariant;
uniform float uDirection;

// Precomputed constants
#define PI 3.14159265
#define PI_OVER_6 0.5235988
#define PI_OVER_3 1.0471976
#define INV_SQRT3 0.57735027
#define M1 1597334677U
#define M2 3812015801U
#define M3 3299493293U
#define F0 2.3283064e-10

// Optimized hash - inline multiplication
#define hash(n) (n * (n ^ (n >> 15)))
#define coord3(p) (uvec3(p).x * M1 ^ uvec3(p).y * M2 ^ uvec3(p).z * M3)

// Precomputed camera basis vectors (normalized vec3(1,1,1), vec3(1,0,-1))
const vec3 camK = vec3(0.57735027, 0.57735027, 0.57735027);
const vec3 camI = vec3(0.70710678, 0.0, -0.70710678);
const vec3 camJ = vec3(-0.40824829, 0.81649658, -0.40824829);

// Precomputed branch direction
const vec2 b1d = vec2(0.574, 0.819);

vec3 hash3(uint n) {
  uvec3 hashed = hash(n) * uvec3(1U, 511U, 262143U);
  return vec3(hashed) * F0;
}

float snowflakeDist(vec2 p) {
  float r = length(p);
  float a = atan(p.y, p.x);
  a = abs(mod(a + PI_OVER_6, PI_OVER_3) - PI_OVER_6);
  vec2 q = r * vec2(cos(a), sin(a));
  float dMain = max(abs(q.y), max(-q.x, q.x - 1.0));
  float b1t = clamp(dot(q - vec2(0.4, 0.0), b1d), 0.0, 0.4);
  float dB1 = length(q - vec2(0.4, 0.0) - b1t * b1d);
  float b2t = clamp(dot(q - vec2(0.7, 0.0), b1d), 0.0, 0.25);
  float dB2 = length(q - vec2(0.7, 0.0) - b2t * b1d);
  return min(dMain, min(dB1, dB2)) * 10.0;
}

void main() {
  // Precompute reciprocals to avoid division
  float invPixelRes = 1.0 / uPixelResolution;
  float pixelSize = max(1.0, floor(0.5 + uResolution.x * invPixelRes));
  float invPixelSize = 1.0 / pixelSize;
  
  vec2 fragCoord = floor(gl_FragCoord.xy * invPixelSize);
  vec2 res = uResolution * invPixelSize;
  float invResX = 1.0 / res.x;

  vec3 ray = normalize(vec3((fragCoord - res * 0.5) * invResX, 1.0));
  ray = ray.x * camI + ray.y * camJ + ray.z * camK;

  // Precompute time-based values
  float timeSpeed = uTime * uSpeed;
  float windX = cos(uDirection) * 0.4;
  float windY = sin(uDirection) * 0.4;
  vec3 camPos = (windX * camI + windY * camJ + 0.1 * camK) * timeSpeed;
  vec3 pos = camPos;

  // Precompute ray reciprocal for strides
  vec3 absRay = max(abs(ray), vec3(0.001));
  vec3 strides = 1.0 / absRay;
  vec3 raySign = step(ray, vec3(0.0));
  vec3 phase = fract(pos) * strides;
  phase = mix(strides - phase, phase, raySign);

  // Precompute for intersection test
  float rayDotCamK = dot(ray, camK);
  float invRayDotCamK = 1.0 / rayDotCamK;
  float invDepthFade = 1.0 / uDepthFade;
  float halfInvResX = 0.5 * invResX;
  vec3 timeAnim = timeSpeed * 0.1 * vec3(7.0, 8.0, 5.0);

  float t = 0.0;
  for (int i = 0; i < 128; i++) {
    if (t >= uFarPlane) break;
    
    vec3 fpos = floor(pos);
    uint cellCoord = coord3(fpos);
    float cellHash = hash3(cellCoord).x;

    if (cellHash < uDensity) {
      vec3 h = hash3(cellCoord);
      
      // Optimized flake position calculation
      vec3 sinArg1 = fpos.yzx * 0.073;
      vec3 sinArg2 = fpos.zxy * 0.27;
      vec3 flakePos = 0.5 - 0.5 * cos(4.0 * sin(sinArg1) + 4.0 * sin(sinArg2) + 2.0 * h + timeAnim);
      flakePos = flakePos * 0.8 + 0.1 + fpos;

      float toIntersection = dot(flakePos - pos, camK) * invRayDotCamK;
      
      if (toIntersection > 0.0) {
        vec3 testPos = pos + ray * toIntersection - flakePos;
        float testX = dot(testPos, camI);
        float testY = dot(testPos, camJ);
        vec2 testUV = abs(vec2(testX, testY));
        
        float depth = dot(flakePos - camPos, camK);
        float flakeSize = max(uFlakeSize, uMinFlakeSize * depth * halfInvResX);
        
        // Avoid branching with step functions where possible
        float dist;
        if (uVariant < 0.5) {
          dist = max(testUV.x, testUV.y);
        } else if (uVariant < 1.5) {
          dist = length(testUV);
        } else {
          float invFlakeSize = 1.0 / flakeSize;
          dist = snowflakeDist(vec2(testX, testY) * invFlakeSize) * flakeSize;
        }

        if (dist < flakeSize) {
          float flakeSizeRatio = uFlakeSize / flakeSize;
          float intensity = exp2(-(t + toIntersection) * invDepthFade) *
                           min(1.0, flakeSizeRatio * flakeSizeRatio) * uBrightness;
          outColor = vec4(uColor * pow(vec3(intensity), vec3(uGamma)), 1.0);
          return;
        }
      }
    }

    float nextStep = min(min(phase.x, phase.y), phase.z);
    vec3 sel = step(phase, vec3(nextStep));
    phase = phase - nextStep + strides * sel;
    t += nextStep;
    pos = mix(pos + ray * nextStep, floor(pos + ray * nextStep + 0.5), sel);
  }

  outColor = vec4(0.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);

  if (!shader) {
    throw new Error("Unable to create WebGL shader.");
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || "Shader compilation failed.");
  }

  return shader;
}

function colorToLinearRgb(color) {
  const swatch = document.createElement("span");
  swatch.style.color = String(color || "#ffffff");
  document.body.appendChild(swatch);

  const computed = window.getComputedStyle(swatch).color;
  swatch.remove();

  const match = computed.match(/rgba?\(([^)]+)\)/i);
  if (!match) return [1, 1, 1];

  const values = match[1].match(/[\d.]+/g);

  if (!values || values.length < 3) {
    return [1, 1, 1];
  }

  return values.slice(0, 3).map((value) => {
    const srgb = Math.max(0, Math.min(255, Number(value))) / 255;

    return srgb <= 0.04045
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
}

export default function PixelSnow({
  color = "#ffffff",
  flakeSize = 0.01,
  minFlakeSize = 1.25,
  pixelResolution = 200,
  speed = 1.25,
  depthFade = 8,
  farPlane = 20,
  brightness = 1,
  gamma = 0.4545,
  density = 0.3,
  variant = "square",
  direction = 125,
  className = "",
  style = {},
}) {
  const containerRef = useRef(null);
  const applyUniformsRef = useRef(null);

  const configRef = useRef(null);

  configRef.current = {
    color,
    flakeSize,
    minFlakeSize,
    pixelResolution,
    speed,
    depthFade,
    farPlane,
    brightness,
    gamma,
    density,
    variant,
    direction,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement("canvas");

    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";

    canvas.setAttribute("aria-hidden", "true");

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
      depth: false,
      stencil: false,
    });

    if (!gl) {
      console.warn("PixelSnow: WebGL2 is unavailable.");
      return;
    }

    let vertex = null;
    let fragment = null;
    let program = null;
    let vao = null;

    try {
      vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);

      fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);

      program = gl.createProgram();

      if (!program) {
        throw new Error("Unable to create WebGL program.");
      }

      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(
          gl.getProgramInfoLog(program) || "WebGL program linking failed.",
        );
      }

      vao = gl.createVertexArray();

      if (!vao) {
        throw new Error("Unable to create WebGL vertex array.");
      }

      gl.detachShader(program, vertex);
      gl.detachShader(program, fragment);

      gl.deleteShader(vertex);
      gl.deleteShader(fragment);

      vertex = null;
      fragment = null;
    } catch (error) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      if (vao) gl.deleteVertexArray(vao);

      console.error("PixelSnow WebGL2 initialization failed:", error);
      return;
    }

    const uniformNames = [
      "uTime",
      "uResolution",
      "uFlakeSize",
      "uMinFlakeSize",
      "uPixelResolution",
      "uSpeed",
      "uDepthFade",
      "uFarPlane",
      "uColor",
      "uBrightness",
      "uGamma",
      "uDensity",
      "uVariant",
      "uDirection",
    ];

    const locations = {};

    uniformNames.forEach((name) => {
      locations[name] = gl.getUniformLocation(program, name);
    });

    gl.useProgram(program);
    gl.bindVertexArray(vao);

    gl.clearColor(0, 0, 0, 0);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    container.appendChild(canvas);

    const applyUniforms = () => {
      const cfg = configRef.current;

      if (!cfg) return;

      const variantValue =
        cfg.variant === "round" ? 1.0 : cfg.variant === "snowflake" ? 2.0 : 0.0;

      const rgb = colorToLinearRgb(cfg.color);

      gl.useProgram(program);

      gl.uniform1f(locations.uFlakeSize, cfg.flakeSize);
      gl.uniform1f(locations.uMinFlakeSize, cfg.minFlakeSize);
      gl.uniform1f(locations.uPixelResolution, cfg.pixelResolution);
      gl.uniform1f(locations.uSpeed, cfg.speed);
      gl.uniform1f(locations.uDepthFade, cfg.depthFade);
      gl.uniform1f(locations.uFarPlane, cfg.farPlane);

      gl.uniform3f(locations.uColor, rgb[0], rgb[1], rgb[2]);

      gl.uniform1f(locations.uBrightness, cfg.brightness);
      gl.uniform1f(locations.uGamma, cfg.gamma);
      gl.uniform1f(locations.uDensity, cfg.density);
      gl.uniform1f(locations.uVariant, variantValue);

      gl.uniform1f(locations.uDirection, (cfg.direction * Math.PI) / 180);
    };

    applyUniformsRef.current = applyUniforms;
    applyUniforms();

    const resizeCanvas = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);

      gl.useProgram(program);
      gl.uniform2f(locations.uResolution, width, height);
    };

    let active = true;
    let inViewport = false;
    let animationId = 0;

    const startTime = performance.now();

    const renderFrame = (now) => {
      animationId = 0;

      if (!active || !inViewport || document.visibilityState === "hidden") {
        return;
      }

      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform1f(locations.uTime, (now - startTime) * 0.001);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      animationId = requestAnimationFrame(renderFrame);
    };

    const updateAnimation = () => {
      const shouldAnimate =
        active && inViewport && document.visibilityState !== "hidden";

      if (shouldAnimate && animationId === 0) {
        animationId = requestAnimationFrame(renderFrame);
      } else if (!shouldAnimate && animationId !== 0) {
        cancelAnimationFrame(animationId);
        animationId = 0;
      }
    };

    let intersectionObserver = null;
    let resizeObserver = null;

    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          inViewport = entry.isIntersecting;
          updateAnimation();
        },
        {
          threshold: 0,
        },
      );

      intersectionObserver.observe(container);
    } else {
      inViewport = true;
    }

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(container);
    }

    const handleVisibilityChange = () => {
      updateAnimation();
    };

    window.addEventListener("resize", resizeCanvas, {
      passive: true,
    });

    document.addEventListener("visibilitychange", handleVisibilityChange);

    resizeCanvas();
    updateAnimation();

    return () => {
      active = false;

      if (animationId !== 0) {
        cancelAnimationFrame(animationId);
      }

      window.removeEventListener("resize", resizeCanvas);

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }

      gl.bindVertexArray(null);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);

      applyUniformsRef.current = null;
    };
  }, []);

  useEffect(() => {
    applyUniformsRef.current?.();
  }, [
    color,
    flakeSize,
    minFlakeSize,
    pixelResolution,
    speed,
    depthFade,
    farPlane,
    brightness,
    gamma,
    density,
    variant,
    direction,
  ]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 w-full h-full transform-gpu will-change-transform backface-hidden ${className}`}
      style={style}
    />
  );
}
