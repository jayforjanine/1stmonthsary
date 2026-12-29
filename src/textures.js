(function (global) {
  'use strict';

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function configureTexture(canvas, repeatX, repeatY, isColor) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    tex.anisotropy = 8;
    if (isColor !== false) {
      tex.encoding = THREE.sRGBEncoding;
    }
    tex.needsUpdate = true;
    return tex;
  }

  function createWoodFloorTextures() {
    const size = 1024;
    const colorCanvas = makeCanvas(size, size);
    const roughCanvas = makeCanvas(size, size);
    const bumpCanvas = makeCanvas(size, size);

    const cCtx = colorCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    cCtx.fillStyle = '#9c6640';
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#585858';
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rows = 8;
    const cols = 3;
    const plankH = size / rows;
    const plankW = size / cols;

    for (let row = 0; row < rows; row++) {
      const offset = (row % 2) * (plankW * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * plankW + offset;
        const y = row * plankH;

        const hueShift = ((row * 7 + col * 13) % 11) - 5;
        const r = 166 + hueShift * 2.2;
        const g = 108 + hueShift * 1.5;
        const b = 64 + hueShift * 1.0;

        cCtx.fillStyle = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
        cCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

        const roughVal = 68 + ((row * 19 + col * 23) % 34);
        rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
        rCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

        bCtx.fillStyle = '#8e8e8e';
        bCtx.fillRect(x + 2, y + 2, plankW - 4, plankH - 4);

        // Wood grain streaks
        for (let i = 0; i < 34; i++) {
          const gy = y + 3 + ((i * 17 + row * 9) % (plankH - 6));
          const alpha = 0.05 + ((i * 7) % 10) * 0.008;
          cCtx.strokeStyle = i % 3 === 0 ? `rgba(230, 180, 130, ${alpha})` : `rgba(82, 42, 20, ${alpha})`;
          cCtx.lineWidth = 1 + (i % 2);
          cCtx.beginPath();
          cCtx.moveTo(x + 2, gy);
          cCtx.bezierCurveTo(
            x + plankW * 0.33, gy + Math.sin(i + row) * 3,
            x + plankW * 0.66, gy - Math.cos(i + col) * 3,
            x + plankW - 2, gy
          );
          cCtx.stroke();

          bCtx.strokeStyle = `rgba(115, 115, 115, ${alpha * 1.5})`;
          bCtx.beginPath();
          bCtx.moveTo(x + 2, gy);
          bCtx.lineTo(x + plankW - 2, gy);
          bCtx.stroke();
        }

        // Plank seams
        cCtx.strokeStyle = 'rgba(42, 22, 12, 0.72)';
        cCtx.lineWidth = 2;
        cCtx.strokeRect(x, y, plankW, plankH);

        bCtx.strokeStyle = '#303030';
        bCtx.lineWidth = 2.5;
        bCtx.strokeRect(x, y, plankW, plankH);

        rCtx.strokeStyle = '#d8d8d8';
        rCtx.lineWidth = 2.5;
        rCtx.strokeRect(x, y, plankW, plankH);
      }
    }

    return {
      map: configureTexture(colorCanvas, 4, 4, true),
      roughnessMap: configureTexture(roughCanvas, 4, 4, false),
      bumpMap: configureTexture(bumpCanvas, 4, 4, false)
    };
  }

  function createWallTexture() {
    const w = 512;
    const h = 512;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');

    // Warm sunlit cream plaster upper wall
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#f4e8dc');
    grad.addColorStop(0.68, '#eddccf');
    grad.addColorStop(0.681, '#dec5b0');
    grad.addColorStop(1, '#d3b69e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle plaster texture grain
    for (let i = 0; i < 4000; i++) {
      const x = (i * 73) % w;
      const y = (i * 137) % Math.floor(h * 0.68);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(120,85,70,0.03)';
      ctx.fillRect(x, y, 2, 2);
    }

    // Wainscoting chair rail & panels on lower third
    const railY = Math.floor(h * 0.68);
    ctx.fillStyle = '#c49b7c';
    ctx.fillRect(0, railY - 8, w, 12);
    ctx.fillStyle = '#f8ece2';
    ctx.fillRect(0, railY - 8, w, 3);

    const panels = 4;
    const pw = w / panels;
    for (let p = 0; p < panels; p++) {
      ctx.strokeStyle = 'rgba(130, 88, 64, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(p * pw + 14, railY + 18, pw - 28, h - railY - 40);
      ctx.strokeStyle = 'rgba(255, 248, 240, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p * pw + 17, railY + 21, pw - 34, h - railY - 46);
    }

    // Baseboard
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(0, h - 18, w, 18);

    return configureTexture(canvas, 3, 1, true);
  }

  function createChalkboardTexture(cfg) {
    const w = 1024;
    const h = 512;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');

    // Deep slate green blackboard
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 60, w * 0.5, h * 0.5, 620);
    bg.addColorStop(0, '#274937');
    bg.addColorStop(0.7, '#1b3628');
    bg.addColorStop(1, '#13271d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle chalk dust clouds & eraser smudges
    for (let i = 0; i < 65; i++) {
      const cx = (i * 193) % w;
      const cy = (i * 89) % h;
      const rad = 25 + (i % 5) * 18;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      g.addColorStop(0, 'rgba(240, 248, 242, 0.045)');
      g.addColorStop(1, 'rgba(240, 248, 242, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chalk border flourish
    ctx.strokeStyle = 'rgba(255, 224, 232, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.setLineDash([]);

    // Draw cute chalk hearts on corners
    function drawChalkHeart(cx, cy, s, color) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.strokeStyle = color;
      ctx.fillStyle = color.replace(/[\d.]+\)$/, '0.18)');
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.bezierCurveTo(-18, -4, -22, -24, 0, -12);
      ctx.bezierCurveTo(22, -24, 18, -4, 0, 12);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawChalkHeart(110, 110, 1.3, 'rgba(255, 165, 186, 0.85)');
    drawChalkHeart(w - 110, 110, 1.3, 'rgba(255, 165, 186, 0.85)');
    drawChalkHeart(135, 395, 1.0, 'rgba(255, 220, 160, 0.78)');
    drawChalkHeart(w - 135, 395, 1.0, 'rgba(255, 220, 160, 0.78)');

    // Chalk calligraphy text
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 230, 175, 0.92)';
    ctx.font = '600 28px Georgia, serif';
    ctx.fillText('✨ DECEMBER 30, 2026 ✨', w * 0.5, 92);

    ctx.fillStyle = 'rgba(255, 248, 245, 0.96)';
    ctx.font = 'italic 700 66px Georgia, serif';
    ctx.fillText('Happy 1st Monthsary,', w * 0.5, 185);

    ctx.fillStyle = 'rgba(255, 182, 198, 0.98)';
    ctx.font = 'italic 700 74px Georgia, serif';
    ctx.fillText(cfg.girlfriendName + ' ♥', w * 0.5, 268);

    ctx.fillStyle = 'rgba(235, 250, 240, 0.86)';
    ctx.font = '500 24px Georgia, serif';
    ctx.fillText('lang  •  lab  •  langlang  •  lablab  •  darling  •  honey', w * 0.5, 342);

    ctx.fillStyle = 'rgba(255, 225, 180, 0.85)';
    ctx.font = 'italic 500 24px Georgia, serif';
    ctx.fillText('"Our quiet little classroom, just you and me forever"', w * 0.5, 412);

    // Cute chalk tulip doodle at bottom center
    ctx.strokeStyle = 'rgba(155, 235, 175, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 472);
    ctx.lineTo(w * 0.5, 442);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 155, 180, 0.85)';
    ctx.beginPath();
    ctx.arc(w * 0.5, 438, 9, 0, Math.PI, false);
    ctx.fill();

    return configureTexture(canvas, 1, 1, true);
  }

  function createCorkboardTexture() {
    const w = 1024;
    const h = 512;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#b9895b';
    ctx.fillRect(0, 0, w, h);

    // Cork grain speckles
    for (let i = 0; i < 6500; i++) {
      const x = (i * 97) % w;
      const y = (i * 53) % h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(120, 72, 36, 0.22)' : 'rgba(225, 184, 138, 0.16)';
      ctx.fillRect(x, y, 3, 2);
    }

    // Polaroid cards & sticky notes
    function drawNote(x, y, nw, nh, angle, color, lines) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = 'rgba(40,20,10,0.22)';
      ctx.fillRect(-nw / 2 + 4, -nh / 2 + 6, nw, nh);
      ctx.fillStyle = color;
      ctx.fillRect(-nw / 2, -nh / 2, nw, nh);

      // Pushpin
      ctx.fillStyle = '#d6285a';
      ctx.beginPath();
      ctx.arc(0, -nh / 2 + 12, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#47222d';
      ctx.textAlign = 'center';
      ctx.font = 'italic 600 18px Georgia, serif';
      lines.forEach((line, idx) => {
        ctx.fillText(line, 0, -nh / 2 + 54 + idx * 24);
      });
      ctx.restore();
    }

    drawNote(175, 165, 200, 175, -0.06, '#fff4f6', ['1st Monthsary', 'Dec 30, 2026', 'Janine ♥']);
    drawNote(410, 145, 190, 175, 0.05, '#fff6d6', ['"unta dli ka', 'mag bago"', '→ NEVER! ♥']);
    drawNote(645, 170, 200, 170, -0.04, '#ffe1ea', ['langlangggg', 'lablab', 'darling ♥']);
    drawNote(860, 155, 185, 175, 0.07, '#fff9f2', ['You make me', 'feel loved,', 'valued & seen']);

    drawNote(275, 365, 210, 160, 0.04, '#ffe9d6', ['Only You & Me', 'in our', 'Classroom ✨']);
    drawNote(545, 365, 210, 160, -0.05, '#fff5f8', ['Tulips & Roses', 'for the', 'sweetest girl']);
    drawNote(795, 360, 195, 160, 0.03, '#fff0c9', ['1 Month down,', 'Forever to go', 'my honey ♥']);

    return configureTexture(canvas, 1, 1, true);
  }

  function createLaceRunnerTexture() {
    const w = 512;
    const h = 512;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#faf1ea';
    ctx.fillRect(0, 0, w, h);

    // Subtle linen weave
    ctx.strokeStyle = 'rgba(210, 185, 170, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    // Gold-rose embroidered border along left & right edges
    ctx.fillStyle = 'rgba(218, 155, 145, 0.35)';
    ctx.fillRect(14, 0, 10, h);
    ctx.fillRect(w - 24, 0, 10, h);

    return configureTexture(canvas, 1, 2, true);
  }

  function createEnvelopeTexture(cfg) {
    const w = 512;
    const h = 340;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#fff9f2');
    grad.addColorStop(1, '#f0decb');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle paper grain
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(150,110,90,0.04)';
      ctx.fillRect((i * 59) % w, (i * 83) % h, 2, 2);
    }

    // Gold border trim
    ctx.strokeStyle = 'rgba(195, 145, 95, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.fillStyle = '#5f2538';
    ctx.textAlign = 'center';
    ctx.font = 'italic 700 34px Georgia, serif';
    ctx.fillText('For My Langlang, ' + cfg.girlfriendName + ' ♥', w * 0.5, 155);

    ctx.fillStyle = '#9a5468';
    ctx.font = '600 18px Georgia, serif';
    ctx.fillText('December 30, 2026  •  Open Me', w * 0.5, 205);

    return configureTexture(canvas, 1, 1, true);
  }

  function createSunsetVistaTexture() {
    const w = 1024;
    const h = 512;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');

    // Warm romantic golden-hour twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0.0, '#4c3a6e');
    sky.addColorStop(0.32, '#9e536d');
    sky.addColorStop(0.62, '#ea8c6c');
    sky.addColorStop(0.84, '#ffd08a');
    sky.addColorStop(1.0, '#fff2c9');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Glowing low sun
    const sunGrad = ctx.createRadialGradient(w * 0.5, h * 0.72, 10, w * 0.5, h * 0.72, 240);
    sunGrad.addColorStop(0, 'rgba(255, 252, 235, 1)');
    sunGrad.addColorStop(0.25, 'rgba(255, 224, 150, 0.85)');
    sunGrad.addColorStop(1, 'rgba(255, 160, 110, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    // Soft clouds lit in pink-gold
    for (let i = 0; i < 16; i++) {
      const cx = (i * 117) % w;
      const cy = 90 + (i % 5) * 45;
      const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 120);
      cg.addColorStop(0, 'rgba(255, 212, 195, 0.35)');
      cg.addColorStop(1, 'rgba(255, 212, 195, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 130, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant warm tree silhouettes along horizon
    ctx.fillStyle = '#361e2a';
    ctx.fillRect(0, h * 0.86, w, h * 0.14);
    for (let tx = 0; tx < w; tx += 48) {
      const r = 36 + ((tx * 13) % 28);
      ctx.beginPath();
      ctx.arc(tx, h * 0.86, r, 0, Math.PI * 2);
      ctx.fill();
    }

    return configureTexture(canvas, 1, 1, true);
  }

  function createCharacterFaceTexture(options) {
    const w = 512;
    const h = 512;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');

    const skin = options.skin || '#f6ceb8';
    const blush = options.blush || 'rgba(255, 128, 145, 0.32)';
    const iris = options.iris || '#4a2b1d';
    const lip = options.lip || '#d87686';

    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, w, h);

    // Soft cheek shading & glow
    const faceGlow = ctx.createRadialGradient(256, 260, 40, 256, 260, 240);
    faceGlow.addColorStop(0, 'rgba(255, 245, 238, 0.25)');
    faceGlow.addColorStop(1, 'rgba(180, 110, 88, 0.14)');
    ctx.fillStyle = faceGlow;
    ctx.fillRect(0, 0, w, h);

    // Rosy cheeks
    [182, 330].forEach((cx) => {
      const bg = ctx.createRadialGradient(cx, 290, 4, cx, 290, 34);
      bg.addColorStop(0, blush);
      bg.addColorStop(1, 'rgba(255, 128, 145, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, 290, 34, 0, Math.PI * 2);
      ctx.fill();
    });

    // Expressive eyes (centered around front of Sphere/Lathe UV U=0.5 -> x=256)
    [214, 298].forEach((ex, idx) => {
      // Eye sclera
      ctx.fillStyle = '#fffaf8';
      ctx.beginPath();
      ctx.ellipse(ex, 245, 17, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iris
      ctx.fillStyle = iris;
      ctx.beginPath();
      ctx.arc(ex, 246, 10.5, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = '#140b0a';
      ctx.beginPath();
      ctx.arc(ex, 246, 5.2, 0, Math.PI * 2);
      ctx.fill();

      // Specular catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 3.5, 242, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 3.5, 250, 1.7, 0, Math.PI * 2);
      ctx.fill();

      // Upper lash line
      ctx.strokeStyle = '#241412';
      ctx.lineWidth = options.lashes ? 4.2 : 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, 246, 16, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();

      // Soft eyebrow
      ctx.strokeStyle = '#3a221c';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      const tilt = idx === 0 ? -2 : 2;
      ctx.moveTo(ex - 16, 221 + tilt * 0.3);
      ctx.quadraticCurveTo(ex, 215, ex + 16, 221 - tilt * 0.3);
      ctx.stroke();
    });

    // Subtle nose highlight & shadow
    ctx.strokeStyle = 'rgba(175, 110, 88, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(256, 258);
    ctx.quadraticCurveTo(253, 276, 258, 281);
    ctx.stroke();

    // Warm sweet smile
    ctx.strokeStyle = lip;
    ctx.lineWidth = options.lipWidth || 4.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(234, 307);
    ctx.quadraticCurveTo(256, 323, 278, 307);
    ctx.stroke();

    if (options.lashes) {
      ctx.fillStyle = 'rgba(235, 120, 140, 0.42)';
      ctx.beginPath();
      ctx.ellipse(256, 314, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createClockTexture() {
    const size = 256;
    const canvas = makeCanvas(size, size);
    const ctx = canvas.getContext('2d');
    const c = size / 2;

    ctx.fillStyle = '#fffaf2';
    ctx.beginPath();
    ctx.arc(c, c, c - 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#6c4230';
    ctx.lineWidth = 8;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r1 = c - 26;
      const r2 = c - 14;
      ctx.strokeStyle = '#3b2318';
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
      ctx.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2);
      ctx.stroke();
    }

    ctx.fillStyle = '#c9184a';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DEC 30', c, c + 44);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createClassroomEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x3b2229);

    // Warm sunset window glow panel on left (-X)
    const winPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 6),
      new THREE.MeshBasicMaterial({ color: 0xffc688 })
    );
    winPanel.position.set(-8, 2.5, 0);
    winPanel.rotation.y = Math.PI / 2;
    envScene.add(winPanel);

    // Rose sky bounce above
    const skyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffd7c2 })
    );
    skyPanel.position.set(0, 8, 0);
    skyPanel.rotation.x = Math.PI / 2;
    envScene.add(skyPanel);

    // Warm oak bounce below
    const floorPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.MeshBasicMaterial({ color: 0x8a5838 })
    );
    floorPanel.position.set(0, -6, 0);
    floorPanel.rotation.x = -Math.PI / 2;
    envScene.add(floorPanel);

    // Warm candlelight accent
    const warmOrb = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffb38a })
    );
    warmOrb.position.set(5, 2, -3);
    envScene.add(warmOrb);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
  }

  global.MonthsaryGame = global.MonthsaryGame || {};
  global.MonthsaryGame.Textures = {
    createWoodFloorTextures,
    createWallTexture,
    createChalkboardTexture,
    createCorkboardTexture,
    createLaceRunnerTexture,
    createEnvelopeTexture,
    createSunsetVistaTexture,
    createCharacterFaceTexture,
    createClockTexture,
    createClassroomEnvironment
  };
})(window);
