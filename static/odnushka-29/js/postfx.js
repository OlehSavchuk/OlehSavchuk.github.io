// ODNUSHKA // 29m² — Gritty VHS / CRT Psychological Horror Post-Processing Pipeline

(function () {
  'use strict';

  const VERT = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const FRAG = `
    uniform sampler2D tScene;
    uniform float uTime;
    uniform float uPanic;       // 0..1 when beer/sobriety drops dangerously low
    uniform float uGlitch;      // 0..1 horror static tear burst
    uniform float uHorrorTint;  // 0..1 progressive dread desaturation/chill
    uniform float uBlackout;    // 0..1 sudden blackout flash
    varying vec2 vUv;

    float hash12(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    vec3 acesFilm(vec3 x) {
      const float a = 2.51;
      const float b = 0.03;
      const float c = 2.43;
      const float d = 0.59;
      const float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    void main() {
      vec2 uv = vUv;

      // Horizontal VHS tracking tear during horror glitches
      if (uGlitch > 0.01) {
        float row = floor(uv.y * 42.0);
        float rnd = hash12(vec2(row, floor(uTime * 28.0)));
        if (rnd > 0.72 - uGlitch * 0.45) {
          uv.x += (rnd - 0.5) * 0.09 * uGlitch;
        }
      }

      // Slight woozy sobriety wobble when desperately needing beer
      if (uPanic > 0.15) {
        uv.x += sin(uv.y * 14.0 + uTime * 9.0) * 0.0045 * uPanic;
        uv.y += cos(uv.x * 11.0 + uTime * 7.5) * 0.003 * uPanic;
      }

      vec2 centered = uv - 0.5;
      float dist = length(centered);

      // Chromatic aberration (subtle normally, sharp during panic or horror glitch)
      float ca = (0.0014 + uGlitch * 0.018 + uPanic * 0.008) * dist;
      vec3 col;
      col.r = texture2D(tScene, uv + centered * ca).r;
      col.g = texture2D(tScene, uv).g;
      col.b = texture2D(tScene, uv - centered * ca).b;

      // ACES tone mapping
      col = acesFilm(col * 1.15);

      // Subtle sickly cold horror color grade as acts deepen
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 coldGrade = vec3(luma * 0.88, luma * 0.94, luma * 1.04);
      col = mix(col, coldGrade, uHorrorTint * 0.48);

      // Claustrophobic dark apartment vignette
      float vig = smoothstep(0.95, 0.22 - uPanic * 0.1, dist);
      col *= mix(0.28, 1.0, vig);

      // Throbbing red sobriety-panic edge pulse
      if (uPanic > 0.05) {
        float pulse = 0.65 + 0.35 * sin(uTime * (6.0 + uPanic * 8.0));
        float edge = smoothstep(0.26, 0.74, dist);
        col = mix(col, vec3(0.55, 0.04, 0.05), edge * uPanic * 0.65 * pulse);
      }

      // Analog VHS static burst during horror stings
      if (uGlitch > 0.01) {
        float stat = hash12(uv * 520.0 + uTime * 19.3);
        col = mix(col, vec3(stat), uGlitch * 0.34);
      }

      col *= (1.0 - uBlackout);

      // Convert linear -> sRGB first, then apply delicate post-gamma VHS grain & scanlines
      vec3 srgb = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
      float scan = sin(vUv.y * 540.0) * 0.014;
      float grain = (hash12(vUv * 800.0 + uTime * 13.7) - 0.5) * (0.028 + uHorrorTint * 0.025);
      srgb = clamp(srgb + grain - scan, 0.0, 1.0);

      gl_FragColor = vec4(srgb, 1.0);
    }
  `;

  class HorrorPostFX {
    constructor(renderer) {
      this.renderer = renderer;
      this.rtType = renderer.capabilities.isWebGL2 && THREE.HalfFloatType ? THREE.HalfFloatType : THREE.UnsignedByteType;

      this.quadScene = new THREE.Scene();
      this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          tScene: { value: null },
          uTime: { value: 0 },
          uPanic: { value: 0 },
          uGlitch: { value: 0 },
          uHorrorTint: { value: 0 },
          uBlackout: { value: 0 },
        },
        depthTest: false,
        depthWrite: false,
      });
      this.quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat));
      this._createTarget(window.innerWidth, window.innerHeight);
    }

    _createTarget(w, h) {
      if (this.sceneRT) this.sceneRT.dispose();
      const pr = Math.min(this.renderer.getPixelRatio(), 1.5);
      this.sceneRT = new THREE.WebGLRenderTarget(Math.max(2, Math.floor(w * pr)), Math.max(2, Math.floor(h * pr)), {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: this.rtType,
        depthBuffer: true,
        stencilBuffer: false,
      });
    }

    resize(w, h) {
      this._createTarget(w, h);
    }

    render(scene, camera, vmScene, vmCamera, fx) {
      const r = this.renderer;
      r.toneMapping = THREE.NoToneMapping;
      r.setRenderTarget(this.sceneRT);
      r.autoClear = true;
      r.render(scene, camera);

      if (vmScene && vmCamera) {
        r.autoClear = false;
        r.clearDepth();
        r.render(vmScene, vmCamera);
        r.autoClear = true;
      }

      const u = this.mat.uniforms;
      u.tScene.value = this.sceneRT.texture;
      u.uTime.value = fx.time || 0;
      u.uPanic.value = fx.panic || 0;
      u.uGlitch.value = fx.glitch || 0;
      u.uHorrorTint.value = fx.horrorTint || 0;
      u.uBlackout.value = fx.blackout || 0;

      r.setRenderTarget(null);
      r.render(this.quadScene, this.quadCamera);
    }
  }

  window.ODNUSHKA_POSTFX = { HorrorPostFX };
})();
