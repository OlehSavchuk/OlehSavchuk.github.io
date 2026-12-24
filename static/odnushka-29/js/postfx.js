// COUNTY LINE // 1924 — Next-Gen Cinematic Horror Post-Processing:
// Real Hardware DepthTexture 8-Tap SSAO, Dual-Scale HDR Halation Bloom, Filmic Color Grading,
// and Authentic Ionizing Radiation Camera Filter (Gamma Scintillation Sparks, Cosmic Hits & High-ISO Grain)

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
    uniform sampler2D tViewmodel;
    uniform float uHasVM;
    uniform sampler2D tBloom;
    uniform sampler2D tDepth;
    uniform vec2 uResolution;
    uniform float uNear;
    uniform float uFar;
    uniform float uUseSSAO;
    uniform float uTime;
    uniform float uPanic;
    uniform float uGlitch;
    uniform float uHorrorTint;
    uniform float uBlackout;
    uniform float uRadiation;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float linearDepth(vec2 uv) {
      float d = texture2D(tDepth, clamp(uv, 0.001, 0.999)).r;
      float z = d * 2.0 - 1.0;
      return (2.0 * uNear * uFar) / max(0.0001, (uFar + uNear - z * (uFar - uNear)));
    }

    // Real 8-Tap Rotated-Disk Screen-Space Ambient Occlusion (grounds corners, furniture, bricks, pews & graves!)
    float computeSSAO(vec2 uv) {
      if (uUseSSAO < 0.5) return 1.0;
      float rawD = texture2D(tDepth, uv).r;
      if (rawD > 0.9992) return 1.0; // Skip sky / moon
      float centerZ = linearDepth(uv);
      float radiusPx = clamp(24.0 / max(centerZ, 0.8), 4.0, 20.0);
      vec2 texel = radiusPx / uResolution;
      float ang = hash12(floor(uv * uResolution)) * 6.283185;
      float ca = cos(ang), sa = sin(ang);
      mat2 rot = mat2(ca, -sa, sa, ca);

      float occ = 0.0;
      vec2 offs[8];
      offs[0] = vec2( 0.85,  0.15); offs[1] = vec2(-0.85, -0.15);
      offs[2] = vec2( 0.15, -0.85); offs[3] = vec2(-0.15,  0.85);
      offs[4] = vec2( 0.55,  0.55); offs[5] = vec2(-0.55, -0.55);
      offs[6] = vec2( 0.45, -0.45); offs[7] = vec2(-0.45,  0.45);

      for (int i = 0; i < 8; i++) {
        float sZ = linearDepth(uv + (rot * offs[i]) * texel);
        float diff = centerZ - sZ;
        float range = smoothstep(0.95, 0.05, abs(diff));
        occ += smoothstep(0.035, 0.28, diff) * range;
      }
      return clamp(1.0 - (occ / 8.0) * 0.68, 0.34, 1.0);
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
      float rad = clamp(uRadiation, 0.0, 1.0);

      // Subtle CRT / VHS horror glitch tear
      if (uGlitch > 0.01) {
        float row = floor(uv.y * 48.0);
        float rnd = hash12(vec2(row, floor(uTime * 28.0)));
        if (rnd > 0.72 - uGlitch * 0.45) {
          uv.x += (rnd - 0.5) * 0.085 * uGlitch;
        }
      }

      // Subtle rolling ionization interference bar when radiation peaks
      float rollBand = sin(uv.y * 16.0 - uTime * 3.8) * 0.5 + 0.5;
      float rollJitter = smoothstep(0.92, 1.0, rollBand) * rad * 0.0024;
      uv.x += (hash12(vec2(floor(uv.y * 180.0), floor(uTime * 24.0))) - 0.5) * rollJitter;

      // Woozy sobriety distortion when beer drops low
      if (uPanic > 0.15) {
        uv.x += sin(uv.y * 12.0 + uTime * 8.5) * 0.004 * uPanic;
        uv.y += cos(uv.x * 10.0 + uTime * 7.0) * 0.0028 * uPanic;
      }

      vec2 centered = uv - 0.5;
      float dist = length(centered);

      // Optical lens chromatic aberration (amplified subtly by radiation & horror)
      float ca = (0.0014 + uGlitch * 0.016 + uPanic * 0.007 + rad * 0.0026) * dist;
      vec3 col;
      col.r = texture2D(tScene, uv + centered * ca).r;
      col.g = texture2D(tScene, uv).g;
      col.b = texture2D(tScene, uv - centered * ca).b;

      // Apply real Depth SSAO contact shadowing before bloom & tone-mapping!
      float ao = computeSSAO(uv);
      col *= mix(1.0, ao, 0.85);

      // Subtle unsharp micro-clarity boost for crisp normal-mapped textures
      vec2 px = 1.0 / uResolution;
      vec3 blur3 = (
        texture2D(tScene, uv + vec2(px.x, 0.0)).rgb +
        texture2D(tScene, uv - vec2(px.x, 0.0)).rgb +
        texture2D(tScene, uv + vec2(0.0, px.y)).rgb +
        texture2D(tScene, uv - vec2(0.0, px.y)).rgb
      ) * 0.25;
      col += (col - blur3 * ao) * 0.28;

      // Atmospheric HDR halation bloom (candles, moon, CRT, vigil lamps)
      vec3 bloom = texture2D(tBloom, uv).rgb;
      col += bloom * 0.58;

      // Composite isolated first-person viewmodel (Flashlight / Cold Lager) cleanly OVER world SSAO+Bloom!
      if (uHasVM > 0.5) {
        vec4 vm = texture2D(tViewmodel, vUv);
        col = mix(col, vm.rgb, clamp(vm.a, 0.0, 1.0));
      }

      // Filmic ACES tone mapping + shadow/highlight split-toning (cold slate shadows, warm tungsten mids)
      col = acesFilm(col * 1.24);
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 shadowTint = vec3(0.84, 0.92, 1.08);
      vec3 midTint = vec3(1.04, 0.99, 0.92);
      col *= mix(shadowTint, midTint, smoothstep(0.08, 0.58, luma));

      // Cold Pripyat/Midwest horror desaturation shift as chapters deepen
      vec3 coldGrade = vec3(luma * 0.88, luma * 0.96, luma * 1.06);
      col = mix(col, coldGrade, clamp(uHorrorTint * 0.34 + rad * 0.16, 0.0, 0.55));

      // Photographic dark lens vignette
      float vig = smoothstep(1.02, 0.24 - uPanic * 0.08, dist);
      col *= mix(0.32, 1.0, vig);

      // Red sobriety panic pulse along lens perimeter
      if (uPanic > 0.05) {
        float pulse = 0.65 + 0.35 * sin(uTime * (6.0 + uPanic * 8.0));
        float edge = smoothstep(0.28, 0.76, dist);
        col = mix(col, vec3(0.52, 0.04, 0.05), edge * uPanic * 0.62 * pulse);
      }

      if (uGlitch > 0.01) {
        float stat = hash12(uv * 540.0 + uTime * 19.3);
        col = mix(col, vec3(stat), uGlitch * 0.30);
      }

      col *= (1.0 - uBlackout);

      // Linear -> sRGB gamma conversion FIRST, then authentic Ionizing Radiation & Film Sensor Layer!
      vec3 srgb = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

      // 1. High-ISO Photochemical Film Grain (stronger in dark shadows like real 1600-ISO horror film)
      float frameStep = floor(uTime * 24.0);
      vec2 pixCoord = floor(vUv * uResolution * 0.78);
      float fineGrain = (hash12(pixCoord + vec2(frameStep * 17.3, frameStep * 31.7)) - 0.5);
      float darkBoost = mix(1.45, 0.55, smoothstep(0.05, 0.75, luma));
      srgb += fineGrain * (0.032 + rad * 0.062) * darkBoost;

      // 2. IONIZING RADIATION GAMMA-RAY SCINTILLATION SPARKS (Pripyat / Chernobyl camera film hits!)
      vec2 cell = floor(vUv * uResolution * 0.52);
      float h1 = hash12(cell + vec2(frameStep * 53.1, frameStep * 11.9));
      float sparkThresh = 0.9986 - rad * 0.0082; // Sparse eerie specks at idle, intense shower near monsters!
      float spark = smoothstep(sparkThresh, 1.0, h1);
      // Secondary slightly larger gamma clusters + rare diagonal cosmic-ray hit
      vec2 cell2 = floor(vUv * uResolution * 0.30);
      float h2 = hash12(cell2 + vec2(frameStep * 91.7, frameStep * 29.3));
      float bigSpark = smoothstep(0.9993 - rad * 0.0045, 1.0, h2) * 0.85;
      // Rare razor-thin diagonal radiation track on sensor
      vec2 diagCell = floor(vec2(vUv.x * 220.0 + vUv.y * 95.0, vUv.y * 220.0));
      float hStreak = hash12(diagCell + vec2(frameStep * 41.3, 7.1));
      float streak = smoothstep(0.9995 - rad * 0.0022, 1.0, hStreak) * 0.75;

      vec3 radColor = mix(vec3(0.92, 0.96, 1.0), vec3(0.76, 0.98, 0.92), hash12(cell + 4.2));
      srgb += radColor * (spark * 0.95 + bigSpark + streak) * (0.45 + rad * 0.75);

      // Subtle scan-band luminance flutter
      srgb *= 1.0 - smoothstep(0.90, 1.0, rollBand) * rad * 0.045;

      gl_FragColor = vec4(clamp(srgb, 0.0, 1.0), 1.0);
    }
  `;

  class HorrorPostFX {
    constructor(renderer) {
      this.renderer = renderer;
      this.rtType = renderer.capabilities.isWebGL2 && THREE.HalfFloatType ? THREE.HalfFloatType : THREE.UnsignedByteType;
      this.supportsDepthTex = !!(renderer.capabilities.isWebGL2 || renderer.extensions.get('WEBGL_depth_texture'));

      this.quadScene = new THREE.Scene();
      this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.quadMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
      this.quadScene.add(this.quadMesh);

      this.brightMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: BRIGHT_FRAG,
        uniforms: { tDiffuse: { value: null }, uThreshold: { value: 0.72 } },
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
          tViewmodel: { value: null },
          uHasVM: { value: 0.0 },
          tBloom: { value: null },
          tDepth: { value: null },
          uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
          uNear: { value: 0.06 },
          uFar: { value: 130.0 },
          uUseSSAO: { value: this.supportsDepthTex ? 1.0 : 0.0 },
          uTime: { value: 0 },
          uPanic: { value: 0 },
          uGlitch: { value: 0 },
          uHorrorTint: { value: 0 },
          uBlackout: { value: 0 },
          uRadiation: { value: 0.34 },
        },
        depthTest: false,
        depthWrite: false,
      });

      this._createTargets(window.innerWidth, window.innerHeight);
    }

    _makeRT(w, h, depth = false, withDepthTex = false) {
      const rt = new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: this.rtType,
        depthBuffer: depth,
        stencilBuffer: false,
      });
      if (withDepthTex && this.supportsDepthTex) {
        rt.depthTexture = new THREE.DepthTexture(Math.max(2, w), Math.max(2, h));
        rt.depthTexture.type = THREE.UnsignedIntType;
        rt.depthTexture.minFilter = THREE.NearestFilter;
        rt.depthTexture.magFilter = THREE.NearestFilter;
      }
      return rt;
    }

    _createTargets(w, h) {
      ['sceneRT', 'vmRT', 'bloomA', 'bloomB'].forEach((k) => {
        if (this[k]) {
          if (this[k].depthTexture) this[k].depthTexture.dispose();
          this[k].dispose();
        }
      });
      const pr = Math.min(this.renderer.getPixelRatio(), 2.0);
      const pw = Math.floor(w * pr);
      const ph = Math.floor(h * pr);
      this.sceneRT = this._makeRT(pw, ph, true, true);
      this.vmRT = this._makeRT(pw, ph, true, false);
      this.bloomA = this._makeRT(Math.floor(pw / 3), Math.floor(ph / 3), false, false);
      this.bloomB = this._makeRT(Math.floor(pw / 3), Math.floor(ph / 3), false, false);
      this.compMat.uniforms.uResolution.value.set(pw, ph);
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
      r.setClearColor(0x000000, 1);
      r.render(scene, camera);

      const hasVM = !!(vmScene && vmCamera);
      if (hasVM) {
        r.setRenderTarget(this.vmRT);
        r.setClearColor(0x000000, 0);
        r.clear(true, true, false);
        r.render(vmScene, vmCamera);
        r.setClearColor(0x000000, 1);
      }

      // Bright extraction + 2-pass wide photographic halation bloom
      this.brightMat.uniforms.tDiffuse.value = this.sceneRT.texture;
      this.quadMesh.material = this.brightMat;
      r.setRenderTarget(this.bloomA);
      r.render(this.quadScene, this.quadCamera);

      this._blur(this.bloomA, this.bloomB, 1.0, 0.0);
      this._blur(this.bloomB, this.bloomA, 0.0, 1.0);
      this._blur(this.bloomA, this.bloomB, 2.2, 0.0);
      this._blur(this.bloomB, this.bloomA, 0.0, 2.2);

      const u = this.compMat.uniforms;
      u.tScene.value = this.sceneRT.texture;
      u.tViewmodel.value = hasVM ? this.vmRT.texture : this.sceneRT.texture;
      u.uHasVM.value = hasVM ? 1.0 : 0.0;
      u.tBloom.value = this.bloomA.texture;
      u.tDepth.value = this.sceneRT.depthTexture || null;
      u.uNear.value = camera.near || 0.06;
      u.uFar.value = camera.far || 130.0;
      u.uUseSSAO.value = (this.sceneRT.depthTexture && fx.ssaoEnabled !== false) ? 1.0 : 0.0;
      u.uTime.value = fx.time || 0;
      u.uPanic.value = fx.panic || 0;
      u.uGlitch.value = fx.glitch || 0;
      u.uHorrorTint.value = fx.horrorTint || 0;
      u.uBlackout.value = fx.blackout || 0;
      u.uRadiation.value = fx.radiation !== undefined ? fx.radiation : 0.34;

      this.quadMesh.material = this.compMat;
      r.setRenderTarget(null);
      r.render(this.quadScene, this.quadCamera);
    }
  }

  window.ODNUSHKA_POSTFX = { HorrorPostFX };
})();
