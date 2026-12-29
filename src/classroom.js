(function (global) {
  'use strict';

  function buildClassroom(scene, cfg, Textures) {
    const group = new THREE.Group();
    const animated = {
      curtains: [],
      sunbeams: [],
      secondHand: null,
      fairyBulbs: [],
      interactables: []
    };

    const roomW = 10.8;
    const roomD = 9.2;
    const roomH = 4.05;

    // 1. Golden-Hour Realistic Lighting Rig (balanced exposure so whites & flowers stay rich)
    const hemi = new THREE.HemisphereLight(0xffe5d4, 0x8d5b3e, 0.72);
    hemi.position.set(0, roomH, 0);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xffcf99, 1.65);
    sunLight.position.set(-9.5, 5.8, 1.8);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1.0;
    sunLight.shadow.camera.far = 26;
    sunLight.shadow.camera.left = -6.5;
    sunLight.shadow.camera.right = 6.5;
    sunLight.shadow.camera.top = 5.5;
    sunLight.shadow.camera.bottom = -5.5;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    // Soft rose-amber bounce light from opposite side so characters & bouquets stay luminous
    const fillLight = new THREE.DirectionalLight(0xffc9d6, 0.52);
    fillLight.position.set(5.5, 3.8, 4.2);
    scene.add(fillLight);

    // Warm spotlight illuminating the centerpiece flower table & envelope
    const tableSpot = new THREE.SpotLight(0xffe2be, 1.45, 8.5, Math.PI * 0.34, 0.55, 1.3);
    tableSpot.position.set(0, 3.65, -0.45);
    tableSpot.target.position.set(0, 0.8, -0.75);
    scene.add(tableSpot);
    scene.add(tableSpot.target);

    // 2. Hardwood Parquet Floor
    const wood = Textures.createWoodFloorTextures();
    const floorMat = new THREE.MeshStandardMaterial({
      map: wood.map,
      roughnessMap: wood.roughnessMap,
      bumpMap: wood.bumpMap,
      bumpScale: 0.012,
      roughness: 0.38,
      metalness: 0.05,
      envMapIntensity: 0.85
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // 3. Ceiling + Coffered Wood Beams
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0xf2e4da,
      roughness: 0.88,
      metalness: 0.02
    });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilingMat);
    ceiling.position.y = roomH;
    ceiling.rotation.x = Math.PI / 2;
    group.add(ceiling);

    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: 0x6b412a,
      roughness: 0.52,
      metalness: 0.06
    });
    const lightOakMat = new THREE.MeshStandardMaterial({
      color: 0xb98256,
      roughness: 0.48,
      metalness: 0.05
    });

    for (let bz = -3.4; bz <= 3.5; bz += 2.25) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.16, 0.2), darkWoodMat);
      beam.position.set(0, roomH - 0.08, bz);
      beam.castShadow = true;
      group.add(beam);
    }

    // 4. Walls (Front, Back, Right, Left Window Wall)
    const wallTex = Textures.createWallTexture();
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.82,
      metalness: 0.02
    });

    const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
    frontWall.position.set(0, roomH / 2, -roomD / 2);
    frontWall.receiveShadow = true;
    group.add(frontWall);

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
    backWall.position.set(0, roomH / 2, roomD / 2);
    backWall.rotation.y = Math.PI;
    backWall.receiveShadow = true;
    group.add(backWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
    rightWall.position.set(roomW / 2, roomH / 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    group.add(rightWall);

    // 5. Left Wall with 3 Tall Recessed Classroom Windows + Sunset Vista
    const winWallX = -roomW / 2;
    const winZs = [-2.55, 0.0, 2.55];
    const winW = 1.78;
    const winBottom = 0.92;
    const winTop = 3.35;
    const winH = winTop - winBottom;

    // Lower wall & header wall along X = -roomW/2
    const lowerLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, winBottom, roomD), wallMat);
    lowerLeftWall.position.set(winWallX, winBottom / 2, 0);
    lowerLeftWall.receiveShadow = true;
    group.add(lowerLeftWall);

    const upperLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, roomH - winTop, roomD), wallMat);
    upperLeftWall.position.set(winWallX, winTop + (roomH - winTop) / 2, 0);
    group.add(upperLeftWall);

    // Pillars between windows
    const pillarSegments = [
      [-roomD / 2, winZs[0] - winW / 2],
      [winZs[0] + winW / 2, winZs[1] - winW / 2],
      [winZs[1] + winW / 2, winZs[2] - winW / 2],
      [winZs[2] + winW / 2, roomD / 2]
    ];
    pillarSegments.forEach(([z0, z1]) => {
      const len = z1 - z0;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.2, winH, len), wallMat);
      pillar.position.set(winWallX, winBottom + winH / 2, (z0 + z1) / 2);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      group.add(pillar);
    });

    // Outside Golden-Hour Sky Vista Backdrop
    const skyTex = Textures.createSunsetVistaTexture();
    const skyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 8),
      new THREE.MeshBasicMaterial({ map: skyTex })
    );
    skyPlane.position.set(winWallX - 3.6, 2.3, 0);
    skyPlane.rotation.y = Math.PI / 2;
    group.add(skyPlane);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff5ec,
      roughness: 0.08,
      metalness: 0.0,
      transmission: 0.72,
      transparent: true,
      opacity: 0.34,
      reflectivity: 0.85
    });

    const curtainMat = new THREE.MeshStandardMaterial({
      color: 0xfff2ea,
      roughness: 0.88,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    });

    const sunbeamMat = new THREE.MeshBasicMaterial({
      color: 0xffd79f,
      transparent: true,
      opacity: 0.095,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    winZs.forEach((wz, idx) => {
      // Window sill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, winW + 0.16), darkWoodMat);
      sill.position.set(winWallX + 0.08, winBottom, wz);
      sill.castShadow = true;
      sill.receiveShadow = true;
      group.add(sill);

      // Mullion dividers
      const midBarV = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH, 0.045), darkWoodMat);
      midBarV.position.set(winWallX, winBottom + winH / 2, wz);
      midBarV.castShadow = true;
      group.add(midBarV);

      const midBarH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, winW), darkWoodMat);
      midBarH.position.set(winWallX, winBottom + winH * 0.54, wz);
      midBarH.castShadow = true;
      group.add(midBarH);

      // Window Glass
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.04, winH - 0.04), glassMat);
      pane.position.set(winWallX - 0.02, winBottom + winH / 2, wz);
      pane.rotation.y = Math.PI / 2;
      group.add(pane);

      // Brass curtain rod + flowing sheer curtains on sides
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, winW + 0.35, 10),
        new THREE.MeshStandardMaterial({ color: 0xd8a866, metalness: 0.78, roughness: 0.28 })
      );
      rod.rotation.x = Math.PI / 2;
      rod.position.set(winWallX + 0.16, winTop + 0.1, wz);
      group.add(rod);

      [-1, 1].forEach((side) => {
        const curtainGeo = new THREE.PlaneGeometry(0.46, winH + 0.25, 6, 12);
        const curtain = new THREE.Mesh(curtainGeo, curtainMat);
        curtain.position.set(winWallX + 0.18, winBottom + winH / 2 - 0.04, wz + side * (winW * 0.42));
        curtain.rotation.y = Math.PI / 2;
        curtain.userData = { baseZ: curtain.position.z, phase: idx * 1.4 + side };
        group.add(curtain);
        animated.curtains.push(curtain);
      });

      // Volumetric golden sunbeam streaming diagonally into the classroom
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.3), sunbeamMat.clone());
      beam.position.set(winWallX + 2.4, 1.85, wz + 0.15);
      beam.rotation.set(-0.22, 0.12, -0.58);
      beam.userData = { baseOpacity: 0.09, phase: idx * 1.1 };
      group.add(beam);
      animated.sunbeams.push(beam);
    });

    // 6. Front Chalkboard + Chalk Ledge + Bunting Banner + Neon Heart Plaque
    const boardW = 4.7;
    const boardH = 1.72;
    const boardZ = -roomD / 2 + 0.06;
    const boardY = 2.02;

    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(boardW + 0.18, boardH + 0.18, 0.08),
      darkWoodMat
    );
    boardFrame.position.set(0, boardY, boardZ);
    boardFrame.castShadow = true;
    group.add(boardFrame);

    const boardTex = Textures.createChalkboardTexture(cfg);
    const boardSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(boardW, boardH),
      new THREE.MeshStandardMaterial({
        map: boardTex,
        roughness: 0.88,
        metalness: 0.02
      })
    );
    boardSurface.position.set(0, boardY, boardZ + 0.045);
    boardSurface.userData = {
      interactId: 'chalkboard',
      label: 'Admire Chalkboard Message 🖍️'
    };
    group.add(boardSurface);
    animated.interactables.push(boardSurface);

    // Chalk ledge + chalk sticks + eraser
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.16, 0.05, 0.14), darkWoodMat);
    ledge.position.set(0, boardY - boardH / 2 - 0.06, boardZ + 0.08);
    group.add(ledge);

    [0xffffff, 0xffb3c6, 0xffe08a, 0xbde0fe].forEach((col, ci) => {
      const chalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.085, 8),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })
      );
      chalk.rotation.z = Math.PI / 2;
      chalk.rotation.y = (ci - 1.5) * 0.2;
      chalk.position.set(-1.2 + ci * 0.28, boardY - boardH / 2 - 0.025, boardZ + 0.1);
      group.add(chalk);
    });

    const eraser = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.045, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x3b2418, roughness: 0.75 })
    );
    eraser.position.set(0.75, boardY - boardH / 2 - 0.015, boardZ + 0.1);
    group.add(eraser);

    // Bunting Pennant Banner above Chalkboard ("1ST MONTHSARY")
    const bannerColors = [0xff758f, 0xffe0e9, 0xffb3c6, 0xffd180, 0xfb6f92];
    const pennantGeo = new THREE.ConeGeometry(0.13, 0.24, 3);
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const px = -2.4 + t * 4.8;
      const sag = Math.sin(t * Math.PI) * 0.26;
      const pen = new THREE.Mesh(
        pennantGeo,
        new THREE.MeshStandardMaterial({
          color: bannerColors[i % bannerColors.length],
          roughness: 0.65
        })
      );
      pen.rotation.x = Math.PI;
      pen.position.set(px, 3.35 - sag, boardZ + 0.14);
      group.add(pen);
    }

    // Glowing Warm Neon/LED Heart Sign beside Chalkboard
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.56, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x26121b, roughness: 0.4, metalness: 0.2 })
    );
    signBoard.position.set(-3.55, 2.55, boardZ + 0.04);
    group.add(signBoard);

    const neonMat = new THREE.MeshStandardMaterial({
      color: 0xff8fab,
      emissive: 0xff4d79,
      emissiveIntensity: 2.0,
      roughness: 0.25
    });
    const neonRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 12, 28), neonMat);
    neonRing.position.set(-3.55, 2.55, boardZ + 0.075);
    group.add(neonRing);

    const signLight = new THREE.PointLight(0xff7597, 0.9, 3.2);
    signLight.position.set(-3.55, 2.55, boardZ + 0.35);
    group.add(signLight);

    // 7. Teacher's Corner Desk & Bookshelf (front-right corner, keeping center wide open)
    const tDesk = buildWoodenDesk(1.38, 0.68, 0.76, lightOakMat, darkWoodMat);
    tDesk.position.set(3.85, 0, -3.55);
    tDesk.rotation.y = -0.25;
    group.add(tDesk);

    // Books + Mini Calendar "DEC 30" on Teacher's Desk
    [0xc9184a, 0x3b6e5c, 0xd4a373].forEach((bCol, bi) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.042, 0.17),
        new THREE.MeshStandardMaterial({ color: bCol, roughness: 0.6 })
      );
      book.position.set(3.52, 0.78 + bi * 0.042, -3.55);
      book.rotation.y = -0.2 + bi * 0.12;
      book.castShadow = true;
      group.add(book);
    });

    // 8. Right Wall Memory Corkboard + Analog Clock + Classroom Door
    const corkFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 1.56, 3.16),
      darkWoodMat
    );
    corkFrame.position.set(roomW / 2 - 0.04, 1.98, -0.45);
    group.add(corkFrame);

    const corkTex = Textures.createCorkboardTexture();
    const corkSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(3.04, 1.44),
      new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.92 })
    );
    corkSurface.position.set(roomW / 2 - 0.08, 1.98, -0.45);
    corkSurface.rotation.y = -Math.PI / 2;
    corkSurface.userData = {
      interactId: 'corkboard',
      label: 'Read Memory Board Notes 📌'
    };
    group.add(corkSurface);
    animated.interactables.push(corkSurface);

    // Analog Wall Clock
    const clockGroup = new THREE.Group();
    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.04, 28),
      new THREE.MeshStandardMaterial({ map: Textures.createClockTexture(), roughness: 0.45 })
    );
    clockFace.rotation.z = Math.PI / 2;
    clockGroup.add(clockFace);

    const hourHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.11, 0.016),
      new THREE.MeshStandardMaterial({ color: 0x2b1820 })
    );
    hourHand.position.set(-0.025, 0.04, 0);
    clockGroup.add(hourHand);

    const secondHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.17, 0.008),
      new THREE.MeshStandardMaterial({ color: 0xc9184a })
    );
    secondHand.position.set(-0.028, 0.06, 0);
    clockGroup.add(secondHand);
    animated.secondHand = secondHand;

    clockGroup.position.set(roomW / 2 - 0.04, 2.95, 2.35);
    group.add(clockGroup);

    // Classroom Door (back-right wall)
    const doorGroup = new THREE.Group();
    const doorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 2.25, 0.96),
      new THREE.MeshStandardMaterial({ color: 0x7c4a30, roughness: 0.55 })
    );
    doorLeaf.position.y = 1.125;
    doorGroup.add(doorLeaf);

    const doorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 0.65),
      glassMat
    );
    doorGlass.position.set(-0.04, 1.62, 0);
    doorGlass.rotation.y = -Math.PI / 2;
    doorGroup.add(doorGlass);

    const doorKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2b86d, metalness: 0.85, roughness: 0.22 })
    );
    doorKnob.position.set(-0.05, 1.02, -0.35);
    doorGroup.add(doorKnob);

    doorGroup.position.set(roomW / 2 - 0.04, 0, 3.45);
    group.add(doorGroup);

    // 9. Pushed-Aside Student Desks & Chairs (neat perimeter arrangement keeping dance space huge!)
    const deskSlots = [
      { x: -3.75, z: -3.35, rot: 0.14 },
      { x: -3.85, z: 3.35, rot: -0.2 },
      { x: -1.85, z: 3.72, rot: 0.04 },
      { x: 1.95, z: 3.72, rot: -0.06 },
      { x: 3.85, z: 0.95, rot: -Math.PI / 2 + 0.12 },
      { x: 3.85, z: -1.65, rot: -Math.PI / 2 - 0.1 }
    ];

    deskSlots.forEach((slot) => {
      const sDesk = buildStudentDesk(lightOakMat);
      sDesk.position.set(slot.x, 0, slot.z);
      sDesk.rotation.y = slot.rot;
      group.add(sDesk);
    });

    // 10. Catenary Warm Fairy Light Strands Draped Across Classroom Ceiling
    const bulbGeo = new THREE.SphereGeometry(0.028, 8, 8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: 0xffb86c,
      emissiveIntensity: 2.2,
      roughness: 0.2
    });
    const wireMat = new THREE.LineBasicMaterial({ color: 0x5c3c2e, transparent: true, opacity: 0.65 });

    const strands = [
      [new THREE.Vector3(-5.1, 3.55, -3.9), new THREE.Vector3(5.1, 3.55, -2.5), 0.52],
      [new THREE.Vector3(-5.1, 3.55, -1.2), new THREE.Vector3(5.1, 3.55, 0.2), 0.58],
      [new THREE.Vector3(-5.1, 3.55, 1.4), new THREE.Vector3(5.1, 3.55, 2.8), 0.52],
      [new THREE.Vector3(-2.6, 3.45, -4.45), new THREE.Vector3(2.6, 3.45, -4.45), 0.36]
    ];

    strands.forEach(([p0, p1, sag], sIdx) => {
      const pts = [];
      const count = 18;
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const p = new THREE.Vector3().lerpVectors(p0, p1, t);
        p.y -= Math.sin(t * Math.PI) * sag;
        pts.push(p);
        if (i > 0 && i < count && i % 2 === 0) {
          const bulb = new THREE.Mesh(bulbGeo, bulbMat.clone());
          bulb.position.copy(p);
          bulb.position.y -= 0.02;
          bulb.userData = { phase: sIdx * 1.7 + i * 0.6 };
          group.add(bulb);
          animated.fairyBulbs.push(bulb);
        }
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      group.add(new THREE.Line(lineGeo, wireMat));
    });

    scene.add(group);
    return { group, animated };
  }

  function buildWoodenDesk(w, d, h, topMat, legMat) {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), topMat);
    top.position.y = h;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);

    const apron = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, 0.12, d - 0.14), legMat);
    apron.position.y = h - 0.08;
    g.add(apron);

    const legGeo = new THREE.BoxGeometry(0.055, h - 0.04, 0.055);
    [
      [-w / 2 + 0.07, -d / 2 + 0.07],
      [w / 2 - 0.07, -d / 2 + 0.07],
      [-w / 2 + 0.07, d / 2 - 0.07],
      [w / 2 - 0.07, d / 2 - 0.07]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, (h - 0.04) / 2, lz);
      leg.castShadow = true;
      g.add(leg);
    });

    return g;
  }

  function buildStudentDesk(woodMat) {
    const g = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x3b3538, metalness: 0.65, roughness: 0.35 });

    const top = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.036, 0.52), woodMat);
    top.position.y = 0.74;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);

    const legGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.73, 8);
    [
      [-0.3, -0.2],
      [0.3, -0.2],
      [-0.3, 0.2],
      [0.3, 0.2]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, metalMat);
      leg.position.set(lx, 0.365, lz);
      leg.castShadow = true;
      g.add(leg);
    });

    // Tucked Chair
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.4), woodMat);
    chairSeat.position.set(0, 0.44, 0.36);
    chairSeat.castShadow = true;
    g.add(chairSeat);

    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.03), woodMat);
    chairBack.position.set(0, 0.68, 0.55);
    chairBack.castShadow = true;
    g.add(chairBack);

    const cLegGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.44, 8);
    [
      [-0.17, 0.19],
      [0.17, 0.19],
      [-0.17, 0.53],
      [0.17, 0.53]
    ].forEach(([cx, cz]) => {
      const cl = new THREE.Mesh(cLegGeo, metalMat);
      cl.position.set(cx, 0.22, cz);
      cl.castShadow = true;
      g.add(cl);
    });

    return g;
  }

  global.MonthsaryGame = global.MonthsaryGame || {};
  global.MonthsaryGame.Classroom = { buildClassroom };
})(window);
