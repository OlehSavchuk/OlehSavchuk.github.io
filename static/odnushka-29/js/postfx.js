// ODNUSHKA // 29m² — Multi-Pass Cinematic HDR Bloom + Atmospheric Horror Post-Processing

(function () {
  'use strict';

  const VERT = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const BRIGHT_FRAG = `
    uniform sampler2D tDiffuse;
    uniform float uThreshold;
    varying vec2 vUv;

    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float br = max(c.r, max(c.g, c.b));
      float contrib = smoothstep(uThreshold, uThreshold + 0.55, br);
      gl_FragColor = vec4(c * contrib, 1.0);
    }
  `;

  const BLUR_FRAG = `
    uniform sampler2D tDiffuse;
    uniform vec2 uDirection;
    uniform vec2 uTexelSize;
    varying vec2 vUv;

    void main() {
      vec2 stepUv = uDirection * uTexelSize;
      vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.2270270270;
      sum += texture2D(tDiffuse, vUv + stepUv * 1.3846153846).rgb * 0.3162162162;
      sum += texture2D(tDiffuse, vUv - stepUv * 1.3846153846).rgb * 0.3162162162;
      sum += texture2D(tDiffuse, vUv + stepUv * 3.2307692308).rgb * 0.0702702703;
      sum += texture2D(tDiffuse, vUv - stepUv * 3.2307692308).rgb * 0.0702702703;
      gl_FragColor = vec4(sum, 1.0);
    }
  `;

  const COMPOSITE_FRAG = `
    uniform sampler2D tScene;
    uniform sampler2D tBloom;
    uniform float uTime;
    uniform float uPanic;
    uniform float uGlitch;
    uniform float uHorrorTint;
    uniform float uBlackout;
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

      // VHS tear during horror stings
      if (uGlitch > 0.01) {
        float row = floor(uv.y * 44.0);
        float rnd = hash12(vec2(row, floor(uTime * 28.0)));
        if (rnd > 0.72 - uGlitch * 0.45) {
          uv.x += (rnd - 0.5) * 0.085 * uGlitch;
        }
      }

      // Woozy sobriety distortion when beer drops low
      if (uPanic > 0.15) {
        uv.x += sin(uv.y * 12.0 + uTime * 8.5) * 0.004 * uPanic;
        uv.y += cos(uv.x * 10.0 + uTime * 7.0) * 0.0028 * uPanic;
      }

      vec2 centered = uv - 0.5;
      float dist = length(centered);

      float ca = (0.001 + uGlitch * 0.016 + uPanic * 0.007) * dist;
      vec3 col;
      col.r = texture2D(tScene, uv + centered * ca).r;
      col.g = texture2D(tScene, uv).g;
      col.b = texture2D(tScene, uv - centered * ca).b;

      // Subtle atmospheric HDR bloom halo on CRT glass, tungsten bulb, fridge & stalking eyes
      vec3 bloom = texture2D(tBloom, uv).rgb;
      col += bloom * 0.52;

      col = acesFilm(col * 1.18);

      // Subtle cinematic horror cold shift as acts deepen
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 coldGrade = vec3(luma * 0.88, luma * 0.95, luma * 1.06);
      col = mix(col, coldGrade, uHorrorTint * 0.42);

      // Soft photographic dark vignette
      float vig = smoothstep(0.98, 0.25 - uPanic * 0.08, dist);
      col *= mix(0.36, 1.0, vig);

      // Red sobriety panic pulse along edges
      if (uPanic > 0.05) {
        float pulse = 0.65 + 0.35 * sin(uTime * (6.0 + uPanic * 8.0));
        float edge = smoothstep(0.28, 0.76, dist);
        col = mix(col, vec3(0.52, 0.04, 0.05), edge * uPanic * 0.62 * pulse);
      }

      // Brief static burst during horror stings
      if (uGlitch > 0.01) {
        float stat = hash12(uv * 540.0 + uTime * 19.3);
        col = mix(col, vec3(stat), uGlitch * 0.32);
      }

      col *= (1.0 - uBlackout);

      // Linear -> sRGB first, then delicate clean photographic film grain
      vec3 srgb = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
      float grain = (hash12(vUv * 920.0 + uTime * 13.7) - 0.5) * (0.018 + uHorrorTint * 0.014);
      srgb = clamp(srgb + grain, 0.0, 1.0);

      gl_FragColor = vec4(srgb, 1.0);
    }
  `;

  class HorrorPostFX {
    constructor(renderer) {
      this.renderer = renderer;
      this.rtType = renderer.capabilities.isWebGL2 && THREE.HalfFloatType ? THREE.HalfFloatType : THREE.UnsignedByteType;

      this.quadScene = new THREE.Scene();
      this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.quadMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
      this.quadScene.add(this.quadMesh);

      this.brightMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: BRIGHT_FRAG,
        uniforms: { tDiffuse: { value: null }, uThreshold: { value: 0.75 } },
        depthTest: false,
        depthWrite: false,
      });

      this.blurMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: BLUR_FRAG,
        uniforms: {
          tDiffuse: { value: null },
          uDirection: { value: new THREE.Vector2(1, 0) },
          uTexelSize: { value: new THREE.Vector2(1 / 512, 1 / 512) },
        },
        depthTest: false,
        depthWrite: false,
      });

      this.compMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: COMPOSITE_FRAG,
        uniforms: {
          tScene: { value: null },
          tBloom: { value: null },
          uTime: { value: 0 },
          uPanic: { value: 0 },
          uGlitch: { value: 0 },
          uHorrorTint: { value: 0 },
          uBlackout: { value: 0 },
        },
        depthTest: false,
        depthWrite: false,
      });

      this._createTargets(window.innerWidth, window.innerHeight);
    }

    _makeRT(w, h, depth = false) {
      return new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: this.rtType,
        depthBuffer: depth,
        stencilBuffer: false,
      });
    }

    _createTargets(w, h) {
      ['sceneRT', 'bloomA', 'bloomB'].forEach((k) => {
        if (this[k]) this[k].dispose();
      });
      const pr = Math.min(this.renderer.getPixelRatio(), 1.75);
      const pw = Math.floor(w * pr);
      const ph = Math.floor(h * pr);
      this.sceneRT = this._makeRT(pw, ph, true);
      this.bloomA = this._makeRT(Math.floor(pw / 3), Math.floor(ph / 3), false);
      this.bloomB = this._makeRT(Math.floor(pw / 3), Math.floor(ph / 3), false);
    }

    resize(w, h) {
      this._createTargets(w, h);
    }

    _blur(src, dst, dx, dy) {
      this.blurMat.uniforms.tDiffuse.value = src.texture;
      this.blurMat.uniforms.uDirection.value.set(dx, dy);
      this.blurMat.uniforms.uTexelSize.value.set(1 / src.width, 1 / src.height);
      this.quadMesh.material = this.blurMat;
      this.renderer.setRenderTarget(dst);
      this.renderer.render(this.quadScene, this.quadCamera);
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

      // Bright extraction + 2-iteration separable Gaussian bloom
      this.brightMat.uniforms.tDiffuse.value = this.sceneRT.texture;
      this.quadMesh.material = this.brightMat;
      r.setRenderTarget(this.bloomA);
      r.render(this.quadScene, this.quadCamera);

      this._blur(this.bloomA, this.bloomB, 1.0, 0.0);
      this._blur(this.bloomB, this.bloomA, 0.0, 1.0);
      this._blur(this.bloomA, this.bloomB, 1.5, 0.0);
      this._blur(this.bloomB, this.bloomA, 0.0, 1.5);

      const u = this.compMat.uniforms;
      u.tScene.value = this.sceneRT.texture;
      u.tBloom.value = this.bloomA.texture;
      u.uTime.value = fx.time || 0;
      u.uPanic.value = fx.panic || 0;
      u.uGlitch.value = fx.glitch || 0;
      u.uHorrorTint.value = fx.horrorTint || 0;
      u.uBlackout.value = fx.blackout || 0;

      this.quadMesh.material = this.compMat;
      r.setRenderTarget(null);
      r.render(this.quadScene, this.quadCamera);
    }
  }

  window.ODNUSHKA_POSTFX = { HorrorPostFX };
})();
