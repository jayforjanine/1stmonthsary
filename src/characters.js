(function (global) {
  'use strict';

  function createLimbPair(radiusTop, radiusBot, upperLen, lowerLen, skinMat, sleeveMat, shoeMat) {
    const root = new THREE.Group();

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(radiusTop, upperLen, 6, 12),
      sleeveMat || skinMat
    );
    upper.position.y = -upperLen * 0.5 - radiusTop * 0.3;
    upper.castShadow = true;
    root.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -upperLen - radiusTop * 0.5;
    root.add(elbow);

    const lower = new THREE.Mesh(
      new THREE.CapsuleGeometry(radiusBot, lowerLen, 6, 12),
      skinMat
    );
    lower.position.y = -lowerLen * 0.5 - radiusBot * 0.25;
    lower.castShadow = true;
    elbow.add(lower);

    const endProp = new THREE.Mesh(
      shoeMat ? new THREE.BoxGeometry(radiusBot * 2.2, radiusBot * 1.4, radiusBot * 3.8) : new THREE.SphereGeometry(radiusBot * 1.05, 10, 10),
      shoeMat || skinMat
    );
    if (shoeMat) {
      endProp.position.set(0, -lowerLen - radiusBot * 0.85, radiusBot * 0.85);
    } else {
      endProp.position.set(0, -lowerLen - radiusBot * 0.55, 0);
      endProp.scale.set(0.9, 1.25, 0.75);
    }
    endProp.castShadow = true;
    elbow.add(endProp);

    return { root, elbow };
  }

  function createHumanCharacter(options, Textures) {
    const isJanine = options.isJanine;
    const root = new THREE.Group();

    const skinMat = new THREE.MeshPhysicalMaterial({
      color: options.skinColor || 0xf6ceb8,
      roughness: 0.52,
      metalness: 0.0,
      clearcoat: 0.08,
      clearcoatRoughness: 0.7
    });

    const hairMat = new THREE.MeshPhysicalMaterial({
      color: options.hairColor || 0x1e1416,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.32,
      clearcoatRoughness: 0.35
    });

    const topMat = new THREE.MeshStandardMaterial({
      color: options.topColor,
      roughness: 0.82
    });
    const bottomMat = new THREE.MeshStandardMaterial({
      color: options.bottomColor,
      roughness: 0.8,
      side: THREE.DoubleSide
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: options.shoeColor || 0x3b2429,
      roughness: 0.42
    });

    // Body rig pivots around hips
    const scaleH = isJanine ? 0.94 : 1.02;
    const bodyGroup = new THREE.Group();
    bodyGroup.scale.setScalar(scaleH);
    root.add(bodyGroup);

    const hipY = 0.86;

    // Legs (with realistic hip & knee pivots)
    const legL = createLimbPair(0.068, 0.052, 0.35, 0.34, isJanine ? skinMat : bottomMat, bottomMat, shoeMat);
    legL.root.position.set(0.095, hipY, 0);
    bodyGroup.add(legL.root);

    const legR = createLimbPair(0.068, 0.052, 0.35, 0.34, isJanine ? skinMat : bottomMat, bottomMat, shoeMat);
    legR.root.position.set(-0.095, hipY, 0);
    bodyGroup.add(legR.root);

    // Torso group (pivots from hips for sway & lean!)
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, hipY, 0);
    bodyGroup.add(torsoPivot);

    // Pelvis / Skirt
    if (isJanine) {
      const skirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.125, 0.255, 0.44, 24, 1, false),
        bottomMat
      );
      skirt.position.y = -0.14;
      skirt.castShadow = true;
      skirt.receiveShadow = true;
      torsoPivot.add(skirt);

      // Subtle delicate waist ribbon
      const waistBelt = new THREE.Mesh(
        new THREE.TorusGeometry(0.126, 0.014, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xe63965, roughness: 0.4 })
      );
      waistBelt.rotation.x = Math.PI / 2;
      waistBelt.position.y = 0.07;
      torsoPivot.add(waistBelt);
    } else {
      const pelvis = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.122, 0.12, 8, 16),
        bottomMat
      );
      pelvis.position.y = -0.02;
      pelvis.scale.set(1.05, 1, 0.78);
      pelvis.castShadow = true;
      torsoPivot.add(pelvis);
    }

    // Upper Torso with rounded natural shoulders
    const chestGeo = new THREE.CylinderGeometry(isJanine ? 0.142 : 0.168, isJanine ? 0.118 : 0.132, 0.4, 20);
    const chest = new THREE.Mesh(chestGeo, topMat);
    chest.position.y = 0.27;
    chest.scale.set(1.06, 1, 0.74);
    chest.castShadow = true;
    torsoPivot.add(chest);

    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(isJanine ? 0.142 : 0.168, 16, 12),
      topMat
    );
    shoulderCap.position.y = 0.44;
    shoulderCap.scale.set(1.04, 0.5, 0.74);
    shoulderCap.castShadow = true;
    torsoPivot.add(shoulderCap);

    if (isJanine) {
      // Soft open cardigan collar lapels
      const collarMat = new THREE.MeshStandardMaterial({ color: 0xf7dde3, roughness: 0.82 });
      [-1, 1].forEach((s) => {
        const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.28, 0.03), collarMat);
        lapel.position.set(s * 0.055, 0.34, 0.095);
        lapel.rotation.z = s * -0.14;
        torsoPivot.add(lapel);
      });
    } else {
      // Shirt collar + miniature layered rose boutonniere pinned over chest pocket
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.088, 0.06, 14),
        new THREE.MeshStandardMaterial({ color: 0xf7efe9, roughness: 0.65 })
      );
      collar.position.set(0, 0.49, 0.01);
      torsoPivot.add(collar);

      const pinGroup = new THREE.Group();
      pinGroup.position.set(0.082, 0.37, 0.122);
      const pinLeaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.012, 0.034, 5),
        new THREE.MeshStandardMaterial({ color: 0x386e41, roughness: 0.6 })
      );
      pinLeaf.rotation.z = 0.55;
      pinLeaf.position.set(-0.008, -0.012, -0.004);
      pinGroup.add(pinLeaf);

      const rosePin = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xc9184a, roughness: 0.4 })
      );
      rosePin.scale.set(1, 0.9, 0.7);
      pinGroup.add(rosePin);
      torsoPivot.add(pinGroup);
    }

    // Neck & Head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.05, 0.11, 12), skinMat);
    neck.position.y = 0.53;
    torsoPivot.add(neck);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.655, 0.01);
    torsoPivot.add(headPivot);

    const faceTex = Textures.createCharacterFaceTexture({
      skin: isJanine ? '#f7d3bf' : '#ecc1a9',
      lashes: isJanine,
      lip: isJanine ? '#e06c84' : '#be7c72',
      lipWidth: isJanine ? 4.2 : 3.2
    });

    const headMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.125, 28, 22),
      new THREE.MeshPhysicalMaterial({
        map: faceTex,
        roughness: 0.5,
        clearcoat: 0.06
      })
    );
    headMesh.scale.set(0.95, 1.04, 0.96);
    headMesh.rotation.y = -Math.PI / 2; // Align u=0.5 face directly onto +Z!
    headMesh.castShadow = true;
    headPivot.add(headMesh);

    // Subtle 3D nose
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.032, 8), skinMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, -0.01, 0.122);
    headPivot.add(nose);

    // Hair Sculpt (tilted BACKWARD with +rotation.x so eyes & face shine clearly!)
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.132, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCap.position.set(0, 0.018, -0.014);
    hairCap.rotation.x = 0.28; // Tilts cap backward off forehead so eyes are never covered!
    hairCap.castShadow = true;
    headPivot.add(hairCap);

    // Back hair coverage shell
    const hairBackCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.131, 18, 16, Math.PI * 0.55, Math.PI * 0.9, 0.2, Math.PI * 0.68),
      hairMat
    );
    hairBackCrown.rotation.y = Math.PI / 2; // Center arc on -Z back of head
    headPivot.add(hairBackCrown);

    if (isJanine) {
      // Soft parted forehead bangs & flowing side locks framing her cheeks
      [-1, 1].forEach((s) => {
        const foreLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.068, 5, 8), hairMat);
        foreLock.position.set(s * 0.058, 0.088, 0.085);
        foreLock.rotation.z = s * 0.65;
        foreLock.rotation.x = 0.22;
        headPivot.add(foreLock);

        const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.16, 6, 10), hairMat);
        bang.position.set(s * 0.105, -0.04, 0.035);
        bang.rotation.z = s * 0.12;
        bang.rotation.x = -0.08;
        headPivot.add(bang);
      });

      // Flowing silky back hair cape with softer tapered silhouette
      const backHair = new THREE.Mesh(
        new THREE.CylinderGeometry(0.122, 0.155, 0.42, 18, 1, false, Math.PI * 0.5, Math.PI),
        hairMat
      );
      backHair.position.set(0, -0.17, -0.025);
      backHair.rotation.x = 0.09;
      backHair.castShadow = true;
      headPivot.add(backHair);

      // Cute Satin Blush Hair Bow
      const bowGroup = new THREE.Group();
      bowGroup.position.set(0.095, 0.095, -0.04);
      bowGroup.rotation.set(0.2, 0.5, -0.45);
      const bowMat = new THREE.MeshStandardMaterial({ color: 0xff758f, roughness: 0.38 });
      [-1, 1].forEach((s) => {
        const loop = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.055, 6), bowMat);
        loop.rotation.z = s * (Math.PI / 2);
        loop.position.x = s * 0.024;
        bowGroup.add(loop);
      });
      headPivot.add(bowGroup);
    } else {
      // Natural swept side-parted hair strands above forehead (never blocking eyes!)
      [-0.05, 0.0, 0.052].forEach((hx, idx) => {
        const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.075, 6, 8), hairMat);
        strand.position.set(hx, 0.108, 0.068 - Math.abs(hx) * 0.25);
        strand.rotation.x = 1.05;
        strand.rotation.z = -0.35 + idx * 0.12;
        strand.castShadow = true;
        headPivot.add(strand);
      });
      // Soft side temple hair
      [-1, 1].forEach((s) => {
        const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.055, 5, 8), hairMat);
        side.position.set(s * 0.112, 0.015, 0.015);
        headPivot.add(side);
      });
    }

    // Arms (Shoulder -> Elbow -> Hand)
    const armOffset = isJanine ? 0.158 : 0.184;
    const armL = createLimbPair(0.042, 0.034, 0.23, 0.22, skinMat, topMat, null);
    armL.root.position.set(armOffset, 0.45, 0);
    torsoPivot.add(armL.root);

    const armR = createLimbPair(0.042, 0.034, 0.23, 0.22, skinMat, topMat, null);
    armR.root.position.set(-armOffset, 0.45, 0);
    torsoPivot.add(armR.root);

    return {
      root,
      bodyGroup,
      torsoPivot,
      headPivot,
      armL,
      armR,
      legL,
      legR
    };
  }

  function buildCharacters(scene, cfg, Textures) {
    // Boyfriend ("Me") waiting warmly by the flower-filled centerpiece table
    const boyfriend = createHumanCharacter(
      {
        isJanine: false,
        skinColor: 0xecc1a9,
        hairColor: 0x1a1314,
        topColor: 0xf4e8df,    // warm ivory linen button-up shirt (prevents white highlight clipping)
        bottomColor: 0x2f2833, // tailored dark slate slacks
        shoeColor: 0x2b1914
      },
      Textures
    );
    boyfriend.root.position.set(1.18, 0, -0.15);
    boyfriend.root.rotation.y = -0.55;
    boyfriend.root.traverse((c) => {
      if (c.isMesh) {
        c.userData = { interactId: 'boyfriend', label: 'Talk or Dance With ' + cfg.yourName + ' 💬💃' };
      }
    });
    scene.add(boyfriend.root);

    // Girlfriend ("Janine") standing at the sunlit entrance looking toward the table & you
    const janine = createHumanCharacter(
      {
        isJanine: true,
        skinColor: 0xf7d3bf,
        hairColor: 0x1e1316,
        topColor: 0xf7dce4,    // soft blush-ivory cardigan
        bottomColor: 0xe97896, // flowing romantic rose pleated dress
        shoeColor: 0x5c2b38
      },
      Textures
    );
    janine.root.position.set(0, 0, 2.65);
    janine.root.rotation.y = Math.PI; // Facing -Z (into the classroom toward table & boyfriend!)
    scene.add(janine.root);

    // Floating 3D Heart Burst Emitter for Affection / Dance / Compliments
    const heartParticles = [];
    const miniHeartGeo = global.MonthsaryGame.Decorations.createHeartGeometry(0.11);
    const miniHeartMat = new THREE.MeshBasicMaterial({ color: 0xff4d79, transparent: true, opacity: 0.9 });

    function spawnHeartBurst(origin, count) {
      for (let i = 0; i < (count || 8); i++) {
        const m = new THREE.Mesh(miniHeartGeo, miniHeartMat.clone());
        m.position.set(
          origin.x + (Math.random() - 0.5) * 0.6,
          origin.y + 1.3 + Math.random() * 0.4,
          origin.z + (Math.random() - 0.5) * 0.6
        );
        m.scale.setScalar(0.45 + Math.random() * 0.55);
        scene.add(m);
        heartParticles.push({
          mesh: m,
          vy: 0.45 + Math.random() * 0.4,
          vx: (Math.random() - 0.5) * 0.25,
          vz: (Math.random() - 0.5) * 0.25,
          life: 1.8 + Math.random() * 0.7,
          maxLife: 2.3
        });
      }
    }

    function updateParticles(dt) {
      for (let i = heartParticles.length - 1; i >= 0; i--) {
        const p = heartParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          scene.remove(p.mesh);
          p.mesh.material.dispose();
          heartParticles.splice(i, 1);
          continue;
        }
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.y += dt * 2.2;
        p.mesh.material.opacity = Math.min(1, p.life / (p.maxLife * 0.55));
      }
    }

    // Smoothly interpolate character limbs
    function resetLimbsSmooth(char, dt, speed) {
      const k = Math.min(1, dt * (speed || 8));
      const lerp = THREE.MathUtils.lerp;
      char.torsoPivot.rotation.x = lerp(char.torsoPivot.rotation.x, 0, k);
      char.torsoPivot.rotation.z = lerp(char.torsoPivot.rotation.z, 0, k);
      char.headPivot.rotation.x = lerp(char.headPivot.rotation.x, 0, k);
      char.headPivot.rotation.y = lerp(char.headPivot.rotation.y, 0, k);
      char.headPivot.rotation.z = lerp(char.headPivot.rotation.z, 0, k);
      char.armL.root.rotation.x = lerp(char.armL.root.rotation.x, 0, k);
      char.armL.root.rotation.z = lerp(char.armL.root.rotation.z, 0.08, k);
      char.armL.elbow.rotation.x = lerp(char.armL.elbow.rotation.x, -0.1, k);
      char.armR.root.rotation.x = lerp(char.armR.root.rotation.x, 0, k);
      char.armR.root.rotation.z = lerp(char.armR.root.rotation.z, -0.08, k);
      char.armR.elbow.rotation.x = lerp(char.armR.elbow.rotation.x, -0.1, k);
      char.legL.root.rotation.x = lerp(char.legL.root.rotation.x, 0, k);
      char.legL.elbow.rotation.x = lerp(char.legL.elbow.rotation.x, 0, k);
      char.legR.root.rotation.x = lerp(char.legR.root.rotation.x, 0, k);
      char.legR.elbow.rotation.x = lerp(char.legR.elbow.rotation.x, 0, k);
      char.bodyGroup.position.y = lerp(char.bodyGroup.position.y, 0, k);
    }

    function animateWalk(char, time, speedFactor) {
      const s = time * 8.5 * (speedFactor || 1);
      const stride = Math.sin(s) * 0.48;
      char.legL.root.rotation.x = stride;
      char.legR.root.rotation.x = -stride;
      char.legL.elbow.rotation.x = Math.max(0, -stride * 0.55);
      char.legR.elbow.rotation.x = Math.max(0, stride * 0.55);

      char.armL.root.rotation.x = -stride * 0.65;
      char.armR.root.rotation.x = stride * 0.65;
      char.armL.root.rotation.z = 0.09;
      char.armR.root.rotation.z = -0.09;
      char.armL.elbow.rotation.x = -0.22;
      char.armR.elbow.rotation.x = -0.22;

      char.bodyGroup.position.y = Math.abs(Math.cos(s)) * 0.025;
      char.torsoPivot.rotation.z = Math.sin(s) * 0.03;
    }

    function animateSlowDancePose(boyfriendChar, janineChar, time, dt, specialMove) {
      const k = Math.min(1, dt * 6.5);
      const lerp = THREE.MathUtils.lerp;
      const sway = Math.sin(time * 1.45);
      const bob = Math.abs(Math.sin(time * 1.45)) * 0.018;

      // Boyfriend: right arm around waist, left arm extended holding Janine's right hand
      boyfriendChar.bodyGroup.position.y = lerp(boyfriendChar.bodyGroup.position.y, bob, k);
      boyfriendChar.torsoPivot.rotation.z = lerp(boyfriendChar.torsoPivot.rotation.z, sway * 0.045, k);
      boyfriendChar.torsoPivot.rotation.x = lerp(boyfriendChar.torsoPivot.rotation.x, 0.05, k);
      boyfriendChar.headPivot.rotation.z = lerp(boyfriendChar.headPivot.rotation.z, -0.08, k);
      boyfriendChar.headPivot.rotation.x = lerp(boyfriendChar.headPivot.rotation.x, 0.1, k);

      boyfriendChar.armR.root.rotation.x = lerp(boyfriendChar.armR.root.rotation.x, -1.05, k);
      boyfriendChar.armR.root.rotation.z = lerp(boyfriendChar.armR.root.rotation.z, 0.24, k);
      boyfriendChar.armR.elbow.rotation.x = lerp(boyfriendChar.armR.elbow.rotation.x, -0.78, k);

      const raiseForTwirl = specialMove === 'twirl';
      boyfriendChar.armL.root.rotation.x = lerp(boyfriendChar.armL.root.rotation.x, raiseForTwirl ? -2.2 : -1.02, k);
      boyfriendChar.armL.root.rotation.z = lerp(boyfriendChar.armL.root.rotation.z, raiseForTwirl ? 0.22 : 0.42, k);
      boyfriendChar.armL.elbow.rotation.x = lerp(boyfriendChar.armL.elbow.rotation.x, raiseForTwirl ? -0.3 : -0.68, k);

      boyfriendChar.legL.root.rotation.x = lerp(boyfriendChar.legL.root.rotation.x, sway * 0.12, k);
      boyfriendChar.legR.root.rotation.x = lerp(boyfriendChar.legR.root.rotation.x, -sway * 0.12, k);

      // Janine: left arm gently on his shoulder, right arm clasped in his left hand
      janineChar.bodyGroup.position.y = lerp(janineChar.bodyGroup.position.y, bob, k);
      janineChar.torsoPivot.rotation.z = lerp(janineChar.torsoPivot.rotation.z, -sway * 0.045, k);
      janineChar.torsoPivot.rotation.x = lerp(janineChar.torsoPivot.rotation.x, 0.04, k);
      janineChar.headPivot.rotation.z = lerp(janineChar.headPivot.rotation.z, 0.09, k);
      janineChar.headPivot.rotation.x = lerp(janineChar.headPivot.rotation.x, -0.08, k);

      if (raiseForTwirl) {
        janineChar.armL.root.rotation.x = lerp(janineChar.armL.root.rotation.x, -0.3, k);
        janineChar.armL.root.rotation.z = lerp(janineChar.armL.root.rotation.z, 0.55, k);
        janineChar.armR.root.rotation.x = lerp(janineChar.armR.root.rotation.x, -2.35, k);
        janineChar.armR.root.rotation.z = lerp(janineChar.armR.root.rotation.z, -0.2, k);
        janineChar.armR.elbow.rotation.x = lerp(janineChar.armR.elbow.rotation.x, -0.2, k);
      } else {
        janineChar.armL.root.rotation.x = lerp(janineChar.armL.root.rotation.x, -1.25, k);
        janineChar.armL.root.rotation.z = lerp(janineChar.armL.root.rotation.z, -0.2, k);
        janineChar.armL.elbow.rotation.x = lerp(janineChar.armL.elbow.rotation.x, -0.78, k);

        janineChar.armR.root.rotation.x = lerp(janineChar.armR.root.rotation.x, -1.02, k);
        janineChar.armR.root.rotation.z = lerp(janineChar.armR.root.rotation.z, -0.42, k);
        janineChar.armR.elbow.rotation.x = lerp(janineChar.armR.elbow.rotation.x, -0.68, k);
      }

      janineChar.legL.root.rotation.x = lerp(janineChar.legL.root.rotation.x, -sway * 0.12, k);
      janineChar.legR.root.rotation.x = lerp(janineChar.legR.root.rotation.x, sway * 0.12, k);
    }

    return {
      boyfriend,
      janine,
      spawnHeartBurst,
      updateParticles,
      resetLimbsSmooth,
      animateWalk,
      animateSlowDancePose
    };
  }

  global.MonthsaryGame = global.MonthsaryGame || {};
  global.MonthsaryGame.Characters = { buildCharacters };
})(window);
