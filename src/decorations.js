(function (global) {
  'use strict';

  function createHeartGeometry(scale) {
    const s = scale || 1;
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.36 * s);
    shape.bezierCurveTo(0.06 * s, -0.36 * s, 0.42 * s, -0.06 * s, 0.42 * s, 0.18 * s);
    shape.bezierCurveTo(0.42 * s, 0.38 * s, 0.16 * s, 0.46 * s, 0, 0.25 * s);
    shape.bezierCurveTo(-0.16 * s, 0.46 * s, -0.42 * s, 0.38 * s, -0.42 * s, 0.18 * s);
    shape.bezierCurveTo(-0.42 * s, -0.06 * s, -0.06 * s, -0.36 * s, 0, -0.36 * s);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.1 * s,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.045 * s,
      bevelThickness: 0.055 * s
    });
    geo.center();
    return geo;
  }

  function createTulipMesh(petalColor, stemHeight, tiltX, tiltZ) {
    const tulip = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b7a47, roughness: 0.6 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3c, roughness: 0.55, side: THREE.DoubleSide });
    const petalMat = new THREE.MeshPhysicalMaterial({
      color: petalColor,
      roughness: 0.38,
      clearcoat: 0.22,
      clearcoatRoughness: 0.4,
      side: THREE.DoubleSide
    });

    const h = stemHeight || 0.36;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3((tiltX || 0) * 0.2, h * 0.5, (tiltZ || 0) * 0.2),
      new THREE.Vector3((tiltX || 0) * 0.5, h, (tiltZ || 0) * 0.5)
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.0065, 6, false), stemMat);
    stem.castShadow = true;
    tulip.add(stem);

    // Broad tulip leaves wrapping stem
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.032, 0.11, 0, 0.24);
    leafShape.quadraticCurveTo(-0.032, 0.11, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 6);

    [0.6, -2.4].forEach((ang, idx) => {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(0, 0.03 + idx * 0.04, 0);
      leaf.rotation.y = ang;
      leaf.rotation.x = 0.32;
      tulip.add(leaf);
    });

    // Cup-shaped layered tulip bloom at top of stem
    const head = new THREE.Group();
    head.position.set((tiltX || 0) * 0.5, h, (tiltZ || 0) * 0.5);
    head.rotation.set(tiltZ ? tiltZ * 0.4 : 0, 0, tiltX ? -tiltX * 0.4 : 0);

    const petalGeo = new THREE.SphereGeometry(0.034, 10, 10, 0, Math.PI * 0.85, 0, Math.PI * 0.82);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.scale.set(0.75, 1.38, 0.55);
      p.position.set(Math.cos(a) * 0.013, 0.034, Math.sin(a) * 0.013);
      p.rotation.y = -a + Math.PI * 0.5;
      p.rotation.x = i % 2 === 0 ? 0.16 : 0.26;
      p.castShadow = true;
      head.add(p);
    }

    tulip.add(head);
    return tulip;
  }

  function createRoseMesh(petalColor, stemHeight, tiltX, tiltZ) {
    const rose = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x33693b, roughness: 0.62 });
    const petalMat = new THREE.MeshPhysicalMaterial({
      color: petalColor,
      roughness: 0.46,
      clearcoat: 0.15,
      side: THREE.DoubleSide
    });

    const h = stemHeight || 0.34;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3((tiltX || 0) * 0.25, h * 0.55, (tiltZ || 0) * 0.25),
      new THREE.Vector3((tiltX || 0) * 0.5, h, (tiltZ || 0) * 0.5)
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.006, 6, false), stemMat);
    stem.castShadow = true;
    rose.add(stem);

    // Side rose leaves
    const leafGeo = new THREE.SphereGeometry(0.025, 6, 6);
    leafGeo.scale(1.4, 0.15, 0.75);
    [0.45, 0.62].forEach((tVal, i) => {
      const leaf = new THREE.Mesh(leafGeo, stemMat);
      leaf.position.set((i === 0 ? 0.028 : -0.028) + (tiltX || 0) * 0.2, h * tVal, (tiltZ || 0) * 0.2);
      leaf.rotation.z = i === 0 ? -0.4 : 0.4;
      rose.add(leaf);
    });

    // Multi-layered spiral rose head
    const head = new THREE.Group();
    head.position.set((tiltX || 0) * 0.5, h + 0.015, (tiltZ || 0) * 0.5);

    // Calyx base
    const calyx = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.032, 6), stemMat);
    calyx.rotation.x = Math.PI;
    calyx.position.y = -0.01;
    head.add(calyx);

    // Inner tight bud
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), petalMat);
    bud.scale.set(0.95, 1.25, 0.95);
    bud.position.y = 0.018;
    head.add(bud);

    // Spiral rose petals
    const rPetalGeo = new THREE.CylinderGeometry(0.024, 0.015, 0.036, 8, 1, true, 0, Math.PI * 1.15);
    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? 5 : 7;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + ring * 0.45;
        const p = new THREE.Mesh(rPetalGeo, petalMat);
        const rad = ring === 0 ? 0.013 : 0.024;
        p.position.set(Math.cos(ang) * rad, 0.016 + (1 - ring) * 0.005, Math.sin(ang) * rad);
        p.rotation.y = -ang;
        p.rotation.x = ring === 0 ? 0.22 : 0.44;
        p.scale.setScalar(ring === 0 ? 0.85 : 1.15);
        p.castShadow = true;
        head.add(p);
      }
    }

    rose.add(head);
    return rose;
  }

  function createSunflowerMesh(stemHeight, tiltX, tiltZ) {
    const sf = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b7236, roughness: 0.65 });
    const h = stemHeight || 0.38;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3((tiltX || 0) * 0.25, h * 0.5, (tiltZ || 0) * 0.25),
      new THREE.Vector3((tiltX || 0) * 0.5, h, (tiltZ || 0) * 0.5)
    ]);
    sf.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 7, 0.007, 6, false), stemMat));

    const head = new THREE.Group();
    head.position.set((tiltX || 0) * 0.5, h, (tiltZ || 0) * 0.5);
    head.rotation.x = 0.55;

    const center = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.015, 12),
      new THREE.MeshStandardMaterial({ color: 0x422212, roughness: 0.9 })
    );
    head.add(center);

    const petalMat = new THREE.MeshStandardMaterial({ color: 0xffc633, roughness: 0.5, side: THREE.DoubleSide });
    const pGeo = new THREE.ConeGeometry(0.011, 0.042, 4);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const p = new THREE.Mesh(pGeo, petalMat);
      p.position.set(Math.cos(a) * 0.036, 0, Math.sin(a) * 0.036);
      p.rotation.z = -Math.PI / 2;
      p.rotation.y = -a;
      head.add(p);
    }

    sf.add(head);
    return sf;
  }

  function createBabysBreathSprig(stemHeight, tiltX, tiltZ) {
    const g = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c8b5e, roughness: 0.7 });
    const h = stemHeight || 0.35;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, h, 5), stemMat);
    stem.position.set((tiltX || 0) * 0.25, h / 2, (tiltZ || 0) * 0.25);
    stem.rotation.set(tiltZ || 0, 0, -(tiltX || 0));
    g.add(stem);

    const blossomMat = new THREE.MeshStandardMaterial({
      color: 0xfffafa,
      emissive: 0xffeef2,
      emissiveIntensity: 0.14,
      roughness: 0.45
    });
    const dotGeo = new THREE.SphereGeometry(0.0075, 6, 6);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.1;
      const r = 0.018 + (i % 3) * 0.014;
      const dot = new THREE.Mesh(dotGeo, blossomMat);
      dot.position.set(
        (tiltX || 0) * 0.45 + Math.cos(a) * r,
        h * 0.78 + (i % 4) * 0.025,
        (tiltZ || 0) * 0.45 + Math.sin(a) * r
      );
      g.add(dot);
    }
    return g;
  }

  function buildFullBouquet(style, scale) {
    const g = new THREE.Group();
    const s = scale || 1;

    // Vase / Wrapped Kraft Cone Base
    if (style.wrapped) {
      const wrapMat = new THREE.MeshStandardMaterial({
        color: style.wrapColor || 0xf3d7c3,
        roughness: 0.78,
        side: THREE.DoubleSide
      });
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.055, 0.28, 14, 1, true), wrapMat);
      cone.position.y = 0.17;
      cone.castShadow = true;
      g.add(cone);

      const ribbon = new THREE.Mesh(
        new THREE.TorusGeometry(0.072, 0.013, 8, 18),
        new THREE.MeshStandardMaterial({ color: style.ribbonColor || 0xd6285a, roughness: 0.35 })
      );
      ribbon.rotation.x = Math.PI / 2;
      ribbon.position.y = 0.13;
      g.add(ribbon);
    }

    // Ceramic / Glass Vase (rich warm blush terracotta / sage ceramic so highlights never blow out)
    const vaseMat = new THREE.MeshPhysicalMaterial({
      color: style.vaseColor || 0xe7c6be,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2
    });
    const vaseProfile = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.075, 0),
      new THREE.Vector2(0.105, 0.08),
      new THREE.Vector2(0.082, 0.2),
      new THREE.Vector2(0.095, 0.26),
      new THREE.Vector2(0.085, 0.26)
    ];
    const vase = new THREE.Mesh(new THREE.LatheGeometry(vaseProfile, 18), vaseMat);
    vase.castShadow = true;
    vase.receiveShadow = true;
    g.add(vase);

    // Lush Greenery Base Cushion & Rich Mix of Tulips, Roses, Sunflowers, & Baby's Breath
    const greeneryMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.68, side: THREE.DoubleSide });
    for (let li = 0; li < 10; li++) {
      const a = (li / 10) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 5), greeneryMat);
      leaf.position.set(Math.cos(a) * 0.09, 0.27, Math.sin(a) * 0.09);
      leaf.rotation.z = -Math.cos(a) * 0.68;
      leaf.rotation.x = Math.sin(a) * 0.68;
      g.add(leaf);
    }

    const tulipColors = style.tulipColors || [0xe63965, 0xff8fab, 0xf7b2c4, 0xd96b98];
    const roseColors = style.roseColors || [0xa4133c, 0xc9184a, 0xff4d79, 0xffb3c6];

    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.2;
      const rad = 0.13 + (i % 2) * 0.045;
      const tulip = createTulipMesh(
        tulipColors[i % tulipColors.length],
        0.26 + (i % 3) * 0.035,
        Math.cos(a) * rad,
        Math.sin(a) * rad
      );
      tulip.position.y = 0.16;
      g.add(tulip);
    }

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.55;
      const rad = i === 0 ? 0.02 : 0.09 + (i % 2) * 0.045;
      const rose = createRoseMesh(
        roseColors[i % roseColors.length],
        0.24 + (i % 2) * 0.04,
        Math.cos(a) * rad,
        Math.sin(a) * rad
      );
      rose.position.y = 0.17;
      g.add(rose);
    }

    if (style.includeSunflowers) {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.9;
        const sf = createSunflowerMesh(0.3, Math.cos(a) * 0.15, Math.sin(a) * 0.15);
        sf.position.y = 0.16;
        g.add(sf);
      }
    }

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bb = createBabysBreathSprig(0.28 + (i % 2) * 0.035, Math.cos(a) * 0.19, Math.sin(a) * 0.19);
      bb.position.y = 0.16;
      g.add(bb);
    }

    g.scale.setScalar(s);
    return g;
  }

  function buildCenterpieceAndDecor(scene, cfg, Textures) {
    const group = new THREE.Group();
    const animated = {
      hangingHearts: [],
      flames: [],
      fallingPetals: null,
      dustMotes: null,
      envelopeGroup: null,
      envelopeFlap: null,
      waxSeal: null,
      innerLetter: null,
      envelopeGlowRing: null,
      interactables: []
    };

    const tableCenter = new THREE.Vector3(0, 0, -0.75);
    const tableW = 2.08;
    const tableD = 1.12;
    const tableH = 0.78;

    // 1. Centerpiece Mahogany Table + Cream Lace Table Runner
    const tableGroup = new THREE.Group();
    tableGroup.position.copy(tableCenter);

    const mahoganyMat = new THREE.MeshStandardMaterial({
      color: 0x562f20,
      roughness: 0.36,
      metalness: 0.08
    });

    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.06, tableD), mahoganyMat);
    tableTop.position.y = tableH - 0.03;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);

    const legGeo = new THREE.CylinderGeometry(0.036, 0.025, tableH - 0.05, 12);
    [
      [-tableW / 2 + 0.1, -tableD / 2 + 0.1],
      [tableW / 2 - 0.1, -tableD / 2 + 0.1],
      [-tableW / 2 + 0.1, tableD / 2 - 0.1],
      [tableW / 2 - 0.1, tableD / 2 - 0.1]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, mahoganyMat);
      leg.position.set(lx, (tableH - 0.05) / 2, lz);
      leg.castShadow = true;
      tableGroup.add(leg);
    });

    // Cream Linen & Lace Runner draped over the middle
    const runnerMat = new THREE.MeshStandardMaterial({
      map: Textures.createLaceRunnerTexture(),
      roughness: 0.85,
      side: THREE.DoubleSide
    });
    const runnerTop = new THREE.Mesh(new THREE.BoxGeometry(tableW + 0.04, 0.01, 0.54), runnerMat);
    runnerTop.position.y = tableH + 0.004;
    runnerTop.receiveShadow = true;
    tableGroup.add(runnerTop);

    [-1, 1].forEach((side) => {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.28, 0.54), runnerMat);
      drape.position.set(side * (tableW / 2 + 0.016), tableH - 0.135, 0);
      drape.castShadow = true;
      tableGroup.add(drape);
    });

    // 2. Flower Bouquets on ALL Sides of the Table!
    const bouquetDefs = [
      {
        pos: [-0.72, tableH, 0.02],
        scale: 1.05,
        style: { wrapped: true, wrapColor: 0xf7e3d8, ribbonColor: 0xc9184a, vaseColor: 0xffeef2, includeSunflowers: true },
        id: 'bouquet_left',
        label: 'Inspect Left Tulip & Rose Bouquet 🌷🌹',
        note: 'Pink & Ivory Tulips + Crimson Roses: "For every smile you bring into my life, langlang."'
      },
      {
        pos: [0.72, tableH, 0.02],
        scale: 1.05,
        style: { wrapped: true, wrapColor: 0xfff3eb, ribbonColor: 0xe63965, vaseColor: 0xfff7f4, includeSunflowers: true },
        id: 'bouquet_right',
        label: 'Inspect Right Rose & Sunflower Bouquet 🌹🌻',
        note: 'Roses, Sunflowers & Baby\'s Breath: "Because you brighten my darkest days, honey."'
      },
      {
        pos: [-0.46, tableH, -0.34],
        scale: 0.78,
        style: { wrapped: false, vaseColor: 0xfde2e4, tulipColors: [0xff8fab, 0xfff5f8, 0xf7b2d9], roseColors: [0xff4d79, 0xffccd5] },
        id: 'bouquet_back_l',
        label: 'Smell Pastel Tulips 🌷',
        note: 'Soft Pastel Tulips: "I hope you always feel loved, valued, and seen, darling."'
      },
      {
        pos: [0.46, tableH, -0.34],
        scale: 0.78,
        style: { wrapped: false, vaseColor: 0xfff0f3, tulipColors: [0xffccd5, 0xff758f], roseColors: [0xc9184a, 0xffb3c6] },
        id: 'bouquet_back_r',
        label: 'Smell Blush Roses & Tulips 💐',
        note: 'Blush Roses & Tulips: "Every petal wishes you a Happy 1st Monthsary, lablab!"'
      },
      {
        pos: [-0.52, tableH, 0.34],
        scale: 0.66,
        style: { wrapped: false, vaseColor: 0xffe5ec, tulipColors: [0xff4d6d, 0xfff1f5], roseColors: [0xff758f, 0xffe5ec] },
        id: 'bouquet_front_l',
        label: 'Admire Front Tulips 🌷',
        note: 'Freshly picked blooms just for Janine on Dec 30, 2026.'
      },
      {
        pos: [0.52, tableH, 0.34],
        scale: 0.66,
        style: { wrapped: false, vaseColor: 0xfff5f0, tulipColors: [0xffb3c6, 0xf4a261], roseColors: [0xd90429, 0xffccd5] },
        id: 'bouquet_front_r',
        label: 'Admire Front Roses 🌹',
        note: 'For the girl who unexpectedly became my favorite everything, lang.'
      }
    ];

    bouquetDefs.forEach((b) => {
      const bq = buildFullBouquet(b.style, b.scale);
      bq.position.set(b.pos[0], b.pos[1], b.pos[2]);
      bq.traverse((child) => {
        if (child.isMesh) {
          child.userData = { interactId: b.id, label: b.label, bouquetNote: b.note };
        }
      });
      tableGroup.add(bq);
      animated.interactables.push(bq);
    });

    // Tall Flanking Floor Floral Stands Beside the Table Sides!
    [-1.42, 1.42].forEach((fx, idx) => {
      const stand = new THREE.Group();
      stand.position.set(fx, 0, 0);

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.21, 0.56, 16),
        new THREE.MeshStandardMaterial({ color: 0xdec2b2, roughness: 0.58 })
      );
      pedestal.position.y = 0.28;
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      stand.add(pedestal);

      const bigBq = buildFullBouquet({
        wrapped: true,
        wrapColor: 0xe6c3b3,
        ribbonColor: 0xb51742,
        vaseColor: 0xd9a8a0,
        includeSunflowers: true
      }, 1.25);
      bigBq.position.y = 0.55;
      bigBq.traverse((child) => {
        if (child.isMesh) {
          child.userData = {
            interactId: idx === 0 ? 'floor_bouquet_l' : 'floor_bouquet_r',
            label: 'Admire Grand Side Bouquet 💐',
            bouquetNote: 'Overflowing tulips, roses, sunflowers & baby\'s breath surrounding our table, Janine ❤️'
          };
        }
      });
      stand.add(bigBq);
      tableGroup.add(stand);
      animated.interactables.push(bigBq);
    });

    // 3. Romantic Glass Jar Candles on Table
    const candlePositions = [
      [-0.29, tableH, -0.26],
      [0.29, tableH, -0.26],
      [-0.28, tableH, 0.27]
    ];
    const candleJarMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff4ea,
      roughness: 0.14,
      transmission: 0.72,
      transparent: true,
      opacity: 0.45
    });
    const waxMat = new THREE.MeshStandardMaterial({ color: 0xfff6ed, roughness: 0.65 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd27d });

    candlePositions.forEach(([cx, cy, cz], idx) => {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.09, 14, 1, true), candleJarMat);
      jar.position.set(cx, cy + 0.045, cz);
      tableGroup.add(jar);

      const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.062, 12), waxMat);
      wax.position.set(cx, cy + 0.032, cz);
      tableGroup.add(wax);

      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), flameMat);
      flame.scale.set(0.7, 1.8, 0.7);
      flame.position.set(cx, cy + 0.076, cz);
      flame.userData = { baseY: cy + 0.076, phase: idx * 2.1 };
      tableGroup.add(flame);
      animated.flames.push(flame);
    });

    const candleLight = new THREE.PointLight(0xffb570, 1.45, 3.6);
    candleLight.position.set(0, tableH + 0.25, 0);
    tableGroup.add(candleLight);

    // 4. Keepsake Mini Card ("Her Letter to Me ❤️") on Front-Right of Table
    const keepsakeGroup = new THREE.Group();
    keepsakeGroup.position.set(0.28, tableH + 0.014, 0.26);
    keepsakeGroup.rotation.y = -0.28;
    const keepCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.008, 0.11),
      new THREE.MeshStandardMaterial({ color: 0xffeef2, roughness: 0.55 })
    );
    keepCard.castShadow = true;
    keepCard.userData = { interactId: 'keepsake_letter', label: 'View Your Sweet Letter Keepsake 💌' };
    keepsakeGroup.add(keepCard);

    const ribbonBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.164, 0.011, 0.018),
      new THREE.MeshStandardMaterial({ color: 0xe63965, roughness: 0.4 })
    );
    ribbonBand.userData = { interactId: 'keepsake_letter', label: 'View Your Sweet Letter Keepsake 💌' };
    keepsakeGroup.add(ribbonBand);

    tableGroup.add(keepsakeGroup);
    animated.interactables.push(keepsakeGroup);

    // 5. THE MAIN ENVELOPE IN THE EXACT MIDDLE OF THE TABLE (angled gently so it gleams clearly!)
    const envGroup = new THREE.Group();
    envGroup.position.set(0, tableH + 0.055, 0.04);
    envGroup.rotation.x = 0.34;

    const envTex = Textures.createEnvelopeTexture(cfg);
    const envBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.012, 0.24),
      new THREE.MeshStandardMaterial({ map: envTex, roughness: 0.58 })
    );
    envBase.castShadow = true;
    envBase.userData = { interactId: 'envelope', label: 'Open My 1st Monthsary Letter ✉️' };
    envGroup.add(envBase);

    // Inner letter sheet peeking out when opened
    const innerLetter = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.006, 0.21),
      new THREE.MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.65 })
    );
    innerLetter.position.set(0, 0.004, 0);
    innerLetter.userData = { interactId: 'envelope', label: 'Open My 1st Monthsary Letter ✉️' };
    envGroup.add(innerLetter);
    animated.innerLetter = innerLetter;

    // Hinged Envelope Flap at top edge (z = -0.12)
    const flapPivot = new THREE.Group();
    flapPivot.position.set(0, 0.008, -0.12);

    const flapShape = new THREE.Shape();
    flapShape.moveTo(-0.18, 0);
    flapShape.lineTo(0.18, 0);
    flapShape.lineTo(0, -0.135);
    flapShape.closePath();

    const flapGeo = new THREE.ExtrudeGeometry(flapShape, { depth: 0.004, bevelEnabled: false });
    flapGeo.rotateX(-Math.PI / 2);
    const flapMesh = new THREE.Mesh(
      flapGeo,
      new THREE.MeshStandardMaterial({ color: 0xf7e7d8, roughness: 0.58 })
    );
    flapMesh.castShadow = true;
    flapMesh.userData = { interactId: 'envelope', label: 'Open My 1st Monthsary Letter ✉️' };
    flapPivot.add(flapMesh);
    envGroup.add(flapPivot);
    animated.envelopeFlap = flapPivot;

    // Glossy 3D Crimson Heart Wax Seal on Flap
    const sealGeo = createHeartGeometry(0.082);
    sealGeo.rotateX(-Math.PI / 2);
    const waxSeal = new THREE.Mesh(
      sealGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xb81034,
        roughness: 0.24,
        clearcoat: 0.9,
        clearcoatRoughness: 0.15
      })
    );
    waxSeal.position.set(0, 0.014, 0.125);
    waxSeal.userData = { interactId: 'envelope', label: 'Open My 1st Monthsary Letter ✉️' };
    flapPivot.add(waxSeal);
    animated.waxSeal = waxSeal;

    // Subtle Golden Glow Halo Ring around the Envelope
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.25, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffd180,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide
      })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = 0.003;
    envGroup.add(glowRing);
    animated.envelopeGlowRing = glowRing;

    animated.envelopeGroup = envGroup;
    tableGroup.add(envGroup);
    animated.interactables.push(envGroup);

    group.add(tableGroup);

    // 6. MANY HANGING HEARTS FROM CEILING (SHORT AND TALL STRINGS!)
    const heartGeo = createHeartGeometry(1);
    const heartPalette = [
      0xe63965, // crimson rose
      0xff758f, // warm rose pink
      0xffb3c6, // soft blush
      0xfff0f4, // pearl cream
      0xf4a261, // rose-gold warm
      0xc9184a  // deep ruby
    ];

    const heartMaterials = heartPalette.map((col, idx) =>
      new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: idx === 4 ? 0.22 : 0.32,
        metalness: idx === 4 ? 0.55 : 0.08,
        clearcoat: 0.72,
        clearcoatRoughness: 0.18,
        emissive: col,
        emissiveIntensity: 0.08
      })
    );

    const stringMat = new THREE.MeshBasicMaterial({
      color: 0xf7d794,
      transparent: true,
      opacity: 0.72
    });
    const unitCyl = new THREE.CylinderGeometry(0.0022, 0.0022, 1, 5);
    const ceilingY = 4.05;

    // 72 Hanging Hearts spanning short (0.35-0.95m) and tall/long (1.15-2.45m) drops!
    for (let i = 0; i < 72; i++) {
      // Pseudo-random golden-ratio grid across classroom ceiling
      const rx = ((i * 0.6180339887) % 1) * 9.4 - 4.7;
      const rz = (((i * 0.381966011) + 0.17) % 1) * 7.8 - 3.9;

      // Determine whether this string is short or tall; keep front chalkboard sightline & dance headroom clear
      const nearCenter = Math.hypot(rx, rz - 0.3) < 2.2;
      const inFrontOfBoard = Math.abs(rx) < 2.5 && rz < -1.8;
      const isTall = !nearCenter && !inFrontOfBoard && i % 2 === 0;
      const stringLen = isTall
        ? 1.18 + ((i * 37) % 125) / 100  // 1.18m to 2.43m tall drop!
        : 0.32 + ((i * 29) % 48) / 100;  // 0.32m to 0.80m short drop!

      const pivot = new THREE.Group();
      pivot.position.set(rx, ceilingY, rz);

      const strMesh = new THREE.Mesh(unitCyl, stringMat);
      strMesh.scale.y = stringLen;
      strMesh.position.y = -stringLen / 2;
      pivot.add(strMesh);

      const heartScale = (0.11 + ((i * 19) % 9) * 0.014) * (isTall ? 1.08 : 0.95);
      const heartMesh = new THREE.Mesh(heartGeo, heartMaterials[i % heartMaterials.length]);
      heartMesh.scale.setScalar(heartScale);
      heartMesh.position.y = -stringLen;
      heartMesh.rotation.y = (i * 0.85) % (Math.PI * 2);
      heartMesh.castShadow = true;
      pivot.add(heartMesh);

      pivot.userData = {
        phase: i * 0.73,
        swaySpeed: 0.8 + (i % 5) * 0.16,
        spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.25 + (i % 4) * 0.09),
        heartMesh
      };

      group.add(pivot);
      animated.hangingHearts.push(pivot);
    }

    // 7. Romantic Floor Rose & Tulip Petals (InstancedMesh for crisp 60fps!)
    const petalCount = 220;
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.024, 0.014, 0.028, 0.044, 0, 0.052);
    petalShape.bezierCurveTo(-0.028, 0.044, -0.024, 0.014, 0, 0);
    const floorPetalGeo = new THREE.ShapeGeometry(petalShape, 5);
    floorPetalGeo.rotateX(-Math.PI / 2);

    const floorPetalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.55,
      side: THREE.DoubleSide
    });
    const floorPetals = new THREE.InstancedMesh(floorPetalGeo, floorPetalMat, petalCount);
    const dummy = new THREE.Object3D();
    const pColors = [new THREE.Color(0xd6285a), new THREE.Color(0xff758f), new THREE.Color(0xffb3c6), new THREE.Color(0xffe5ec)];

    for (let i = 0; i < petalCount; i++) {
      // Arrange softly in a romantic ring around the centerpiece table and dance zone
      const a = (i / petalCount) * Math.PI * 2 + ((i * 17) % 10) * 0.06;
      const ringRadius = i < 120 ? 1.55 + ((i * 13) % 100) / 110 : 2.3 + ((i * 23) % 100) / 65;
      dummy.position.set(
        Math.cos(a) * ringRadius * 0.92,
        0.004 + (i % 4) * 0.0005,
        0.15 + Math.sin(a) * ringRadius * 0.85
      );
      dummy.rotation.set(0, (i * 1.9) % (Math.PI * 2), 0);
      dummy.scale.setScalar(0.75 + (i % 5) * 0.14);
      dummy.updateMatrix();
      floorPetals.setMatrixAt(i, dummy.matrix);
      floorPetals.setColorAt(i, pColors[i % pColors.length]);
    }
    floorPetals.instanceMatrix.needsUpdate = true;
    if (floorPetals.instanceColor) floorPetals.instanceColor.needsUpdate = true;
    group.add(floorPetals);

    // 8. Drifting Falling Petals in Golden Sunbeams
    const fallCount = 45;
    const fallMesh = new THREE.InstancedMesh(floorPetalGeo, floorPetalMat, fallCount);
    const fallData = [];
    for (let i = 0; i < fallCount; i++) {
      const d = {
        x: ((i * 0.71) % 1) * 7.6 - 3.8,
        y: 0.4 + ((i * 0.43) % 1) * 3.4,
        z: ((i * 0.57) % 1) * 6.8 - 3.4,
        speed: 0.18 + (i % 5) * 0.04,
        phase: i * 1.1
      };
      fallData.push(d);
      dummy.position.set(d.x, d.y, d.z);
      dummy.updateMatrix();
      fallMesh.setMatrixAt(i, dummy.matrix);
      fallMesh.setColorAt(i, pColors[i % pColors.length]);
    }
    fallMesh.instanceMatrix.needsUpdate = true;
    if (fallMesh.instanceColor) fallMesh.instanceColor.needsUpdate = true;
    fallMesh.userData.fallData = fallData;
    group.add(fallMesh);
    animated.fallingPetals = fallMesh;

    // 9. Warm Sunbeam Dust Motes
    const moteCount = 320;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = ((i * 0.618) % 1) * 9.5 - 4.8;
      motePos[i * 3 + 1] = 0.25 + ((i * 0.382) % 1) * 3.4;
      motePos[i * 3 + 2] = ((i * 0.754) % 1) * 8.2 - 4.1;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xffe4b5,
      size: 0.032,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    group.add(motes);
    animated.dustMotes = motes;

    scene.add(group);
    return { group, animated, tableCenter };
  }

  global.MonthsaryGame = global.MonthsaryGame || {};
  global.MonthsaryGame.Decorations = {
    buildCenterpieceAndDecor,
    createHeartGeometry
  };
})(window);
