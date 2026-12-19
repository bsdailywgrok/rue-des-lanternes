// Live Three.js r160 Atmospheric & Lighting Layer (Lumen City + Reach 42 Pipeline)
window.STAGE3D = (function () {
  const SCENE_W = 1200;
  const SCENE_H = 1600;

  let canvas = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let bgMesh = null;
  let bgMat = null;
  let texLoader = null;
  let texCache = {};

  let lanternSprites = [];
  let sunbeamMesh = null;
  let motesPoints = null;
  let steamPoints = null;
  let rainLines = null;

  let currentLoc = null;
  let targetMix = 0.48;
  let currentMix = 0.48;
  let rainEnabled = false;
  let pointerX = 0, pointerY = 0;
  let smoothX = 0, smoothY = 0;
  let clockStart = performance.now();
  let running = false;
  let onParallax = null;

  function makeGlowTex(innerCol, midCol) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, innerCol);
    g.addColorStop(0.28, midCol);
    g.addColorStop(0.65, "rgba(255, 165, 65, 0.14)");
    g.addColorStop(1.0, "rgba(255, 140, 40, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  function makeSoftDotTex() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0.0, "rgba(255, 245, 215, 0.95)");
    g.addColorStop(0.45, "rgba(255, 210, 120, 0.42)");
    g.addColorStop(1.0, "rgba(255, 180, 90, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  function makeBeamTex() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, "rgba(255, 232, 175, 0.28)");
    g.addColorStop(0.45, "rgba(255, 216, 148, 0.12)");
    g.addColorStop(1.0, "rgba(255, 200, 120, 0.0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(85, 0);
    ctx.lineTo(175, 0);
    ctx.lineTo(256, 512);
    ctx.lineTo(0, 512);
    ctx.closePath();
    ctx.fill();
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  function loadTex(url) {
    if (texCache[url]) return texCache[url];
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    texCache[url] = t;
    return t;
  }

  // Convert 1200x1600 SVG coords to Three.js plane coords (width=1200, height=1600 centered at 0,0)
  function toWorld(px, py, z) {
    return new THREE.Vector3(px - SCENE_W / 2, SCENE_H / 2 - py, z);
  }

  function updateCameraCover(w, h) {
    if (!camera || !renderer) return;
    const viewAspect = w / Math.max(1, h);
    const sceneAspect = SCENE_W / SCENE_H; // 0.75
    let visW, visH;
    if (viewAspect > sceneAspect) {
      // Wide (desktop): fit width 1200, crop top/bottom symmetrically
      visW = SCENE_W;
      visH = SCENE_W / viewAspect;
    } else {
      // Tall (portrait phone): fit height 1600, crop left/right symmetrically
      visH = SCENE_H;
      visW = SCENE_H * viewAspect;
    }
    camera.left = -visW / 2;
    camera.right = visW / 2;
    camera.top = visH / 2;
    camera.bottom = -visH / 2;
    camera.updateProjectionMatrix();
  }

  function init(canvasEl, parallaxCb) {
    canvas = canvasEl;
    onParallax = parallaxCb || null;
    if (typeof THREE === "undefined" || !canvas) return false;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch (_) {
      return false;
    }

    const isMobile = window.innerWidth <= 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x11131e, 1);

    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-600, 600, 800, -800, -200, 200);
    camera.position.z = 100;

    texLoader = new THREE.TextureLoader();

    // Backdrop Plane with Day/Evening Crossfade + Golden Hour Color Grading Shader
    const bgGeo = new THREE.PlaneGeometry(SCENE_W, SCENE_H);
    bgMat = new THREE.ShaderMaterial({
      uniforms: {
        tDay: { value: null },
        tEve: { value: null },
        uMix: { value: currentMix },
        uGolden: { value: 0.5 },
        uTime: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDay;
        uniform sampler2D tEve;
        uniform float uMix;
        uniform float uGolden;
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec4 cDay = texture2D(tDay, vUv);
          vec4 cEve = texture2D(tEve, vUv);
          vec3 col = mix(cDay.rgb, cEve.rgb, uMix);
          // Warm golden hour kiss when uMix ~ 0.48
          float goldAmt = sin(uMix * 3.14159265) * 0.22;
          col *= mix(vec3(1.0), vec3(1.12, 0.99, 0.84), goldAmt);
          // Subtle cinema vignette
          vec2 d = vUv - vec2(0.5);
          float vig = 1.0 - dot(d, d) * 0.42;
          col *= clamp(vig, 0.68, 1.04);
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.position.z = -10;
    scene.add(bgMesh);

    // Volumetric Sunbeam Shaft
    const beamGeo = new THREE.PlaneGeometry(520, 920);
    const beamMat = new THREE.MeshBasicMaterial({
      map: makeBeamTex(),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    sunbeamMesh = new THREE.Mesh(beamGeo, beamMat);
    sunbeamMesh.rotation.z = -0.34;
    sunbeamMesh.position.set(-140, 80, 5);
    scene.add(sunbeamMesh);

    // Drifting Dust / Firefly Motes (64 particles)
    const moteCount = 64;
    const motePos = new Float32Array(moteCount * 3);
    const moteSeed = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 1120;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 1450;
      motePos[i * 3 + 2] = 12 + Math.random() * 10;
      moteSeed[i] = Math.random() * 100;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    moteGeo.userData = { seed: moteSeed, base: motePos.slice() };
    const moteMat = new THREE.PointsMaterial({
      map: makeSoftDotTex(),
      size: 16,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xffdf9a
    });
    motesPoints = new THREE.Points(moteGeo, moteMat);
    scene.add(motesPoints);

    // Rising Steam Particles (26 particles)
    const steamCount = 26;
    const steamPos = new Float32Array(steamCount * 3);
    const steamAge = new Float32Array(steamCount);
    for (let i = 0; i < steamCount; i++) {
      steamAge[i] = Math.random();
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
    steamGeo.userData = { age: steamAge };
    const steamMat = new THREE.PointsMaterial({
      map: makeSoftDotTex(),
      size: 38,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xfff4e6
    });
    steamPoints = new THREE.Points(steamGeo, steamMat);
    scene.add(steamPoints);

    // Subtle Diagonal Rain Streaks (140 streaks, toggled on Café / Parc)
    const rainCount = 140;
    const rainPos = new Float32Array(rainCount * 6);
    const rainSpeed = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      const rx = (Math.random() - 0.5) * 1300;
      const ry = (Math.random() - 0.5) * 1700;
      rainPos[i * 6] = rx;
      rainPos[i * 6 + 1] = ry;
      rainPos[i * 6 + 2] = 20;
      rainPos[i * 6 + 3] = rx - 10;
      rainPos[i * 6 + 4] = ry - 48;
      rainPos[i * 6 + 5] = 20;
      rainSpeed[i] = 14 + Math.random() * 12;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    rainGeo.userData = { speed: rainSpeed };
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xaad0f5,
      transparent: true,
      opacity: 0.26,
      depthWrite: false
    });
    rainLines = new THREE.LineSegments(rainGeo, rainMat);
    rainLines.visible = false;
    scene.add(rainLines);

    // ResizeObserver for crisp full-bleed sizing
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      updateCameraCover(w, h);
    };
    handleResize();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(handleResize).observe(document.body);
    }
    window.addEventListener("resize", handleResize);

    // Gentle pointer parallax
    window.addEventListener("pointermove", (e) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    }, { passive: true });

    running = true;
    requestAnimationFrame(tick);
    return true;
  }

  function setLocation(loc) {
    currentLoc = loc;
    if (!bgMat) return;
    bgMat.uniforms.tDay.value = loadTex(`assets/scenes/${loc.id}_day.webp`);
    bgMat.uniforms.tEve.value = loadTex(`assets/scenes/${loc.id}_evening.webp`);

    // Rebuild lantern glow sprites at exact 3D anchor coordinates
    lanternSprites.forEach(s => scene.remove(s));
    lanternSprites = [];
    const glowTex = makeGlowTex("rgba(255, 245, 200, 0.95)", "rgba(255, 198, 92, 0.55)");
    const anchors = (loc.anchors && loc.anchors.lanterns) || [];
    anchors.forEach(([px, py], idx) => {
      const sm = new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sp = new THREE.Sprite(sm);
      sp.position.copy(toWorld(px, py, 8));
      sp.scale.set(240, 240, 1);
      sp.userData = { phase: idx * 2.17 };
      scene.add(sp);
      lanternSprites.push(sp);
    });

    // Sunbeam anchor
    if (sunbeamMesh && loc.anchors && loc.anchors.sunbeam) {
      const [sx, sy] = loc.anchors.sunbeam;
      sunbeamMesh.position.copy(toWorld(sx + 60, sy + 180, 5));
    }

    // Rain visibility
    if (rainLines) {
      rainLines.visible = !!(rainEnabled && loc.hasRain);
    }
  }

  function setTime(mixVal) {
    targetMix = Math.max(0, Math.min(1, mixVal));
  }

  function setRain(on) {
    rainEnabled = !!on;
    if (rainLines && currentLoc) {
      rainLines.visible = !!(rainEnabled && currentLoc.hasRain);
    }
  }

  function tick(now) {
    if (!running) return;
    requestAnimationFrame(tick);
    const t = (now - clockStart) * 0.001;

    // Smooth day/evening crossfade
    currentMix += (targetMix - currentMix) * 0.06;
    if (bgMat) {
      bgMat.uniforms.uMix.value = currentMix;
      bgMat.uniforms.uTime.value = t;
    }

    // Smooth pointer parallax (kept subtle so objects stay locked)
    smoothX += (pointerX - smoothX) * 0.06;
    smoothY += (pointerY - smoothY) * 0.06;
    if (camera) {
      camera.position.x = smoothX * 14;
      camera.position.y = -smoothY * 10;
    }
    if (onParallax) {
      onParallax(smoothX, smoothY);
    }

    // Lantern flicker (stronger in golden/evening)
    const lanternBoost = 0.25 + currentMix * 0.78;
    for (let i = 0; i < lanternSprites.length; i++) {
      const sp = lanternSprites[i];
      const ph = sp.userData.phase;
      const flick = 0.90 + Math.sin(t * 3.1 + ph) * 0.06 + Math.sin(t * 7.3 + ph * 1.9) * 0.04;
      sp.material.opacity = Math.min(1, lanternBoost * flick);
      const sz = (195 + currentMix * 95) * flick;
      sp.scale.set(sz, sz, 1);
    }

    // Sunbeam fades out in evening
    if (sunbeamMesh) {
      const beamOp = Math.max(0, (1.0 - currentMix * 1.15)) * (0.42 + Math.sin(t * 0.5) * 0.06);
      sunbeamMesh.material.opacity = beamOp;
      sunbeamMesh.visible = beamOp > 0.01;
    }

    // Floating dust / firefly motes
    if (motesPoints) {
      const pos = motesPoints.geometry.attributes.position.array;
      const base = motesPoints.geometry.userData.base;
      const seed = motesPoints.geometry.userData.seed;
      for (let i = 0; i < seed.length; i++) {
        const s = seed[i];
        pos[i * 3] = base[i * 3] + Math.sin(t * 0.45 + s) * 28;
        pos[i * 3 + 1] = base[i * 3 + 1] + Math.cos(t * 0.35 + s * 1.3) * 24 + ((t * 8 + s * 10) % 160) - 80;
      }
      motesPoints.geometry.attributes.position.needsUpdate = true;
      motesPoints.material.color.setHex(currentMix > 0.6 ? 0xffc864 : 0xfff0c8);
      motesPoints.material.opacity = 0.35 + currentMix * 0.45;
    }

    // Rising warm steam above bakery / café hot drinks
    const steamAnchors = (currentLoc && currentLoc.anchors && currentLoc.anchors.steam) || [];
    if (steamPoints) {
      steamPoints.visible = steamAnchors.length > 0;
      if (steamAnchors.length > 0) {
        const pos = steamPoints.geometry.attributes.position.array;
        const age = steamPoints.geometry.userData.age;
        for (let i = 0; i < age.length; i++) {
          age[i] = (age[i] + 0.0055) % 1.0;
          const a = age[i];
          const [ax, ay] = steamAnchors[i % steamAnchors.length];
          const w = toWorld(ax, ay, 14);
          pos[i * 3] = w.x + Math.sin(a * 6.0 + i) * (8 + a * 22);
          pos[i * 3 + 1] = w.y + a * 125;
          pos[i * 3 + 2] = 14;
        }
        steamPoints.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Diagonal Parisian rain
    if (rainLines && rainLines.visible) {
      const pos = rainLines.geometry.attributes.position.array;
      const spd = rainLines.geometry.userData.speed;
      for (let i = 0; i < spd.length; i++) {
        pos[i * 6] -= spd[i] * 0.22;
        pos[i * 6 + 1] -= spd[i];
        pos[i * 6 + 3] -= spd[i] * 0.22;
        pos[i * 6 + 4] -= spd[i];
        if (pos[i * 6 + 1] < -860) {
          const rx = (Math.random() - 0.5) * 1300;
          const ry = 860 + Math.random() * 140;
          pos[i * 6] = rx;
          pos[i * 6 + 1] = ry;
          pos[i * 6 + 3] = rx - 10;
          pos[i * 6 + 4] = ry - 48;
        }
      }
      rainLines.geometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  return { init, setLocation, setTime, setRain };
})();
