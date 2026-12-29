(function (global) {
  'use strict';

  function initGame() {
    const MG = global.MonthsaryGame;
    const cfg = MG.CONFIG;
    const Textures = MG.Textures;
    const Classroom = MG.Classroom;
    const Decorations = MG.Decorations;
    const Characters = MG.Characters;
    const AudioEngine = MG.Audio.createRomanticAudio();
    const Brain = MG.Dialogue.createDialogueBrain(cfg, MG.pickCallsign);

    // 1. DOM Elements
    const canvas = document.getElementById('scene-canvas');
    const introOverlay = document.getElementById('intro-overlay');
    const enterBtn = document.getElementById('enter-btn');
    const crosshair = document.getElementById('crosshair');
    const interactPrompt = document.getElementById('interact-prompt');
    const interactLabelEl = document.getElementById('interact-label');
    const speechBubble = document.getElementById('speech-bubble');
    const speechSpeakerEl = document.getElementById('speech-speaker');
    const speechTextEl = document.getElementById('speech-text');
    const toastEl = document.getElementById('toast-banner');

    const btnPov = document.getElementById('btn-pov');
    const btnMusic = document.getElementById('btn-music');
    const btnEdit = document.getElementById('btn-edit');

    const dockLetter = document.getElementById('dock-letter');
    const dockTalk = document.getElementById('dock-talk');
    const dockDance = document.getElementById('dock-dance');
    const dockHug = document.getElementById('dock-hug');
    const dockKiss = document.getElementById('dock-kiss');

    const danceBar = document.getElementById('dance-bar');
    const danceTwirlBtn = document.getElementById('dance-twirl');
    const danceCloserBtn = document.getElementById('dance-closer');
    const danceKissBtn = document.getElementById('dance-kiss');
    const danceCamBtn = document.getElementById('dance-cam');
    const danceStopBtn = document.getElementById('dance-stop');

    const chatPanel = document.getElementById('chat-panel');
    const chatHeaderName = document.getElementById('chat-header-name');
    const chatClose = document.getElementById('chat-close');
    if (chatHeaderName) {
      chatHeaderName.textContent = 'Talking With ' + cfg.yourName + ' ♥';
    }
    speechSpeakerEl.textContent = cfg.yourName + ' ♥';
    const chatMessages = document.getElementById('chat-messages');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const suggestionPills = document.querySelectorAll('.suggestion-pill');

    const letterModal = document.getElementById('letter-modal');
    const envelopeWrapper = document.getElementById('envelope-wrapper');
    const envelopeHint = document.getElementById('envelope-hint');
    const letterPaper = document.getElementById('letter-paper');
    const tabHis = document.getElementById('tab-his-letter');
    const tabHers = document.getElementById('tab-her-letter');
    const letterDateEl = document.getElementById('letter-date');
    const letterHeadingEl = document.getElementById('letter-heading');
    const letterBodyEl = document.getElementById('letter-body');
    const letterSignEl = document.getElementById('letter-signature');
    const letterCloseBtn = document.getElementById('letter-close');
    const letterDanceBtn = document.getElementById('letter-dance-btn');

    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const editYourName = document.getElementById('edit-your-name');
    const editTitle = document.getElementById('edit-letter-title');
    const editBody = document.getElementById('edit-letter-body');
    const editCancel = document.getElementById('edit-cancel');

    const joystick = document.getElementById('touch-joystick');
    const joystickKnob = document.getElementById('touch-knob');
    const bottomStackEl = document.querySelector('.bottom-stack');

    if ('ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0)) {
      document.body.classList.add('is-touch');
    }

    // 2. Three.js Renderer, Scene & Realistic Tone Mapping
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.physicallyCorrectLights = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2d1820);
    scene.fog = new THREE.FogExp2(0x3a2028, 0.016);
    scene.environment = Textures.createClassroomEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 60);
    function updateCameraFov() {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.aspect = aspect;
      camera.fov = aspect < 0.78 ? 66 : 56;
      camera.updateProjectionMatrix();
    }
    updateCameraFov();

    // 3. Build Classroom, Centerpiece, Flowers, Hearts & Both Characters
    const room = Classroom.buildClassroom(scene, cfg, Textures);
    const decor = Decorations.buildCenterpieceAndDecor(scene, cfg, Textures);
    const chars = Characters.buildCharacters(scene, cfg, Textures);

    const allInteractables = room.animated.interactables.concat(decor.animated.interactables);

    // 4. Game State
    const state = {
      started: false,
      cameraMode: 'third', // 'third' | 'first' | 'dance'
      danceAngleMode: 0,   // 0: Orbit, 1: Close-Up, 2: Wide Classroom
      isDancing: false,
      danceCloser: false,
      twirlTimer: 0,
      affectionTimer: 0,
      affectionKind: null, // 'hug' | 'kiss'
      envelope3DOpened: false,
      activeLetterTab: 'his',
      yaw: 0,              // Facing -Z initially (into classroom)
      pitch: 0.2,
      zoomDist: 3.15,
      walkTarget: null,
      speechTimer: 0,
      hoveredItem: null,
      keys: {}
    };

    const joyVec = { x: 0, y: 0 };

    // 5. UI Helper Functions
    let toastTimer = null;
    function showToast(msg, durationMs) {
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-visible');
      }, durationMs || 3800);
    }

    function showBoyfriendSpeech(text, duration) {
      speechSpeakerEl.textContent = cfg.yourName + ' ♥';
      speechTextEl.textContent = text;
      speechBubble.classList.add('is-visible');
      state.speechTimer = duration || 6.0;
    }

    function appendChatMessage(sender, text) {
      const div = document.createElement('div');
      div.className = 'chat-msg ' + (sender === 'her' ? 'from-her' : 'from-him');
      div.textContent = text;
      chatMessages.appendChild(div);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      Brain.pushMessage(sender, text);
    }

    function handleJanineMessage(msg) {
      const clean = msg.trim();
      if (!clean) return;
      appendChatMessage('her', clean);
      const reply = Brain.generateReply(clean);
      setTimeout(function () {
        appendChatMessage('him', reply);
        showBoyfriendSpeech(reply, 6.5);
        chars.spawnHeartBurst(chars.boyfriend.root.position, 6);
        AudioEngine.playHeartChime();

        if (/dance|sayaw/i.test(clean) && !state.isDancing) {
          startSlowDance();
        }
      }, 360);
    }

    function renderLetterContent(tab) {
      state.activeLetterTab = tab;
      tabHis.classList.toggle('is-active', tab === 'his');
      tabHers.classList.toggle('is-active', tab === 'hers');
      letterBodyEl.innerHTML = '';

      if (tab === 'his') {
        letterDateEl.textContent = cfg.dateText + '  •  1st Monthsary';
        letterHeadingEl.textContent = cfg.hisLetterTitle;
        cfg.hisLetterBody.forEach(function (para) {
          const p = document.createElement('p');
          p.textContent = para;
          letterBodyEl.appendChild(p);
        });
        letterSignEl.textContent = cfg.hisLetterSign;
      } else {
        letterDateEl.textContent = 'Kept Forever In My Heart  •  ' + cfg.dateText;
        letterHeadingEl.textContent = 'Your Sweet Letter For Me ♥';
        const p = document.createElement('p');
        p.style.fontStyle = 'italic';
        p.textContent = '"' + cfg.herLetterQuote + '"';
        letterBodyEl.appendChild(p);

        const note = document.createElement('p');
        note.style.marginTop = '14px';
        note.style.color = '#8f1d41';
        note.style.fontWeight = '600';
        note.textContent = 'Saved forever, ' + MG.pickCallsign(0.25) + '. Dili jud ko mag bago, I swear. 🫶😘';
        letterBodyEl.appendChild(note);
        letterSignEl.textContent = 'From ' + cfg.girlfriendName + ' ♥';
      }
    }

    function openEnvelopeModal(initialTab) {
      state.envelope3DOpened = true;
      letterModal.classList.add('is-open');
      document.body.classList.add('modal-open');
      AudioEngine.playEnvelopeOpen();

      if (initialTab === 'hers') {
        envelopeWrapper.style.display = 'none';
        envelopeHint.style.display = 'none';
        envelopeWrapper.classList.add('is-opened');
        renderLetterContent('hers');
        letterPaper.classList.add('is-visible');
      } else {
        envelopeWrapper.style.display = 'block';
        envelopeHint.style.display = 'block';
        envelopeWrapper.classList.remove('is-opened');
        letterPaper.classList.remove('is-visible');
      }
    }

    function revealLetterInsideEnvelope() {
      if (envelopeWrapper.classList.contains('is-opened')) return;
      envelopeWrapper.classList.add('is-opened');
      AudioEngine.playHeartChime();
      chars.spawnHeartBurst(new THREE.Vector3(0, 0.9, -0.75), 12);
      setTimeout(function () {
        envelopeWrapper.style.display = 'none';
        envelopeHint.style.display = 'none';
        renderLetterContent('his');
        letterPaper.classList.add('is-visible');
      }, 720);
    }

    function closeEnvelopeModal() {
      letterModal.classList.remove('is-open');
      if (!editModal.classList.contains('is-open')) {
        document.body.classList.remove('modal-open');
      }
    }

    function startSlowDance() {
      state.isDancing = true;
      state.danceCloser = false;
      state.cameraMode = 'dance';
      state.walkTarget = null;
      document.body.classList.add('is-dancing');
      dockDance.classList.add('is-active');
      danceBar.classList.add('is-visible');
      AudioEngine.startMusic();
      AudioEngine.playHeartChime();
      chars.spawnHeartBurst(new THREE.Vector3(0, 0.8, 1.25), 12);
      const msg = 'Hold my hand, ' + MG.pickCallsign(0.25) + '... Happy 1st Monthsary 💃🕺❤️';
      showBoyfriendSpeech(msg, 5.5);
    }

    function stopSlowDance() {
      state.isDancing = false;
      state.twirlTimer = 0;
      state.cameraMode = btnPov.classList.contains('is-active') ? 'first' : 'third';
      document.body.classList.remove('is-dancing');
      dockDance.classList.remove('is-active');
      danceBar.classList.remove('is-visible');
      // Place Janine & Boyfriend nicely beside each other facing softly
      chars.janine.root.position.set(-0.42, 0, 1.25);
      chars.boyfriend.root.position.set(1.18, 0, -0.15);
      showToast('Back to exploring our classroom ✨');
    }

    function triggerAffection(kind) {
      if (state.isDancing) {
        if (kind === 'kiss') {
          chars.spawnHeartBurst(chars.janine.root.position, 14);
          AudioEngine.playHeartChime();
          showBoyfriendSpeech('Mwahhh 😘 Happy 1st monthsary, ' + MG.pickCallsign(0.25) + '!', 4.5);
        } else {
          state.danceCloser = !state.danceCloser;
          chars.spawnHeartBurst(chars.janine.root.position, 10);
          showBoyfriendSpeech('Come closer, ' + MG.pickCallsign(0.2) + ' 🫂❤️', 4.0);
        }
        return;
      }

      state.affectionKind = kind;
      state.affectionTimer = 2.6;
      state.walkTarget = null;
      AudioEngine.playHeartChime();
      chars.spawnHeartBurst(chars.janine.root.position, 14);
      const line = kind === 'kiss'
        ? 'Forehead kiss for my favorite girl, ' + MG.pickCallsign(0.25) + ' 😘❤️'
        : 'Big warm hug for you, ' + MG.pickCallsign(0.25) + '! Always here for you 🫂🫶';
      showBoyfriendSpeech(line, 5.0);
      appendChatMessage('him', line);
    }

    function triggerInteraction(interactId, meshUserData) {
      if (!interactId) return;
      if (interactId === 'envelope') {
        openEnvelopeModal('his');
        return;
      }
      if (interactId === 'keepsake_letter') {
        openEnvelopeModal('hers');
        return;
      }
      if (interactId === 'boyfriend') {
        chatPanel.classList.add('is-open');
        dockTalk.classList.add('is-active');
        chatInput.focus();
        AudioEngine.playHeartChime();
        chars.spawnHeartBurst(chars.boyfriend.root.position, 6);
        return;
      }
      if (interactId === 'chalkboard') {
        AudioEngine.playHeartChime();
        showToast('Chalkboard: "Happy 1st Monthsary, ' + cfg.girlfriendName + ' ♥ Dec 30, 2026"');
        showBoyfriendSpeech('I drew those hearts on the board for you, ' + MG.pickCallsign(0.2) + ' 🖍️❤️', 4.5);
        return;
      }
      if (interactId === 'corkboard') {
        AudioEngine.playHeartChime();
        showToast('Memory Board: Every sweet note & memory for us 📌❤️');
        showBoyfriendSpeech('Check the yellow note: "unta dli ka mag bago → NEVER!" ' + MG.pickCallsign(0.2) + ' 🫶', 5.0);
        return;
      }
      if (interactId.indexOf('bouquet') !== -1) {
        AudioEngine.playHeartChime();
        const note = (meshUserData && meshUserData.bouquetNote) || 'Tulips, roses & more just for you, Janine 💐';
        showToast(note, 4500);
        chars.spawnHeartBurst(new THREE.Vector3(0, 1.15, -0.75), 7);
        showBoyfriendSpeech(note, 5.0);
      }
    }

    // 6. Event Listeners
    enterBtn.addEventListener('click', function () {
      state.started = true;
      introOverlay.classList.add('is-hidden');
      AudioEngine.startMusic();
      const welcome =
        'Happy 1st Monthsary, ' + cfg.girlfriendName + '! Welcome to our quiet classroom, ' +
        MG.pickCallsign(0.25) + ' ❤️ Walk up to the flowers & open my envelope in the center of the table ✉️';
      appendChatMessage('him', welcome);
      showBoyfriendSpeech(welcome, 7.5);
      chars.spawnHeartBurst(chars.boyfriend.root.position, 10);
    });

    btnPov.addEventListener('click', function () {
      if (state.isDancing) {
        showToast('Stop dancing first to switch exploration POV 💃');
        return;
      }
      const nextFirst = state.cameraMode !== 'first';
      state.cameraMode = nextFirst ? 'first' : 'third';
      btnPov.classList.toggle('is-active', nextFirst);
      btnPov.textContent = nextFirst ? '👁️ 1st Person' : '🎥 3rd Person';
      crosshair.classList.toggle('is-visible', nextFirst);
    });

    btnMusic.addEventListener('click', function () {
      AudioEngine.startMusic();
      const unmuted = AudioEngine.toggleMute();
      btnMusic.classList.toggle('is-active', unmuted);
      btnMusic.textContent = unmuted ? '🎵 Music: On' : '🔇 Music: Off';
    });

    btnEdit.addEventListener('click', function () {
      editYourName.value = cfg.yourName;
      editTitle.value = cfg.hisLetterTitle;
      editBody.value = cfg.hisLetterBody.join('\n\n');
      editModal.classList.add('is-open');
      document.body.classList.add('modal-open');
    });

    editCancel.addEventListener('click', function () {
      editModal.classList.remove('is-open');
      if (!letterModal.classList.contains('is-open')) document.body.classList.remove('modal-open');
    });

    editForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const newName = editYourName.value.trim() || 'Jay';
      const newTitle = editTitle.value.trim() || cfg.hisLetterTitle;
      const newParas = editBody.value
        .split(/\n\s*\n/)
        .map(function (s) { return s.trim(); })
        .filter(Boolean);
      cfg.yourName = newName;
      if (chatHeaderName) {
        chatHeaderName.textContent = 'Talking With ' + newName + ' ♥';
      }
      speechSpeakerEl.textContent = newName + ' ♥';
      cfg.hisLetterTitle = newTitle;
      if (newParas.length) cfg.hisLetterBody = newParas;
      cfg.hisLetterSign = 'Forever yours,\n' + newName;
      MG.saveConfigOverrides({
        yourName: cfg.yourName,
        hisLetterTitle: cfg.hisLetterTitle,
        hisLetterBody: cfg.hisLetterBody,
        hisLetterSign: cfg.hisLetterSign
      });
      editModal.classList.remove('is-open');
      if (!letterModal.classList.contains('is-open')) document.body.classList.remove('modal-open');
      showToast('Updated your personalized letter & name ❤️');
    });

    dockLetter.addEventListener('click', function () {
      openEnvelopeModal('his');
    });

    dockTalk.addEventListener('click', function () {
      const open = chatPanel.classList.toggle('is-open');
      dockTalk.classList.toggle('is-active', open);
      if (open) chatInput.focus();
    });

    chatClose.addEventListener('click', function () {
      chatPanel.classList.remove('is-open');
      dockTalk.classList.remove('is-active');
    });

    chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const val = chatInput.value;
      chatInput.value = '';
      handleJanineMessage(val);
    });

    suggestionPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleJanineMessage(btn.getAttribute('data-msg'));
      });
    });

    dockDance.addEventListener('click', function () {
      if (state.isDancing) stopSlowDance();
      else startSlowDance();
    });

    danceTwirlBtn.addEventListener('click', function () {
      state.twirlTimer = 2.1;
      AudioEngine.playHeartChime();
      chars.spawnHeartBurst(chars.janine.root.position, 14);
      showBoyfriendSpeech('Look at my pretty ' + MG.pickCallsign(0.2) + ' spinning! ✨❤️', 3.8);
    });

    danceCloserBtn.addEventListener('click', function () {
      state.danceCloser = !state.danceCloser;
      danceCloserBtn.textContent = state.danceCloser ? '💞 Give Room' : '🫂 Pull Closer';
      chars.spawnHeartBurst(chars.janine.root.position, 8);
      showBoyfriendSpeech(state.danceCloser ? 'Right here against my chest, ' + MG.pickCallsign(0.2) + ' 🫂❤️' : 'Holding your hand softly, darling ✨', 4.0);
    });

    danceKissBtn.addEventListener('click', function () {
      triggerAffection('kiss');
    });

    danceCamBtn.addEventListener('click', function () {
      state.danceAngleMode = (state.danceAngleMode + 1) % 3;
      const names = ['🎥 Orbit', '🎥 Close-Up', '🎥 Wide Room'];
      danceCamBtn.textContent = names[state.danceAngleMode];
    });

    danceStopBtn.addEventListener('click', stopSlowDance);

    dockHug.addEventListener('click', function () { triggerAffection('hug'); });
    dockKiss.addEventListener('click', function () { triggerAffection('kiss'); });

    envelopeWrapper.addEventListener('click', revealLetterInsideEnvelope);
    tabHis.addEventListener('click', function () { renderLetterContent('his'); });
    tabHers.addEventListener('click', function () { renderLetterContent('hers'); });
    letterCloseBtn.addEventListener('click', closeEnvelopeModal);
    letterDanceBtn.addEventListener('click', function () {
      closeEnvelopeModal();
      startSlowDance();
    });

    interactPrompt.addEventListener('click', function () {
      if (state.hoveredItem) {
        triggerInteraction(state.hoveredItem.interactId, state.hoveredItem);
      }
    });

    // Keyboard Controls
    window.addEventListener('keydown', function (e) {
      if (document.activeElement === chatInput || document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT') {
        return;
      }
      const k = e.key.toLowerCase();
      state.keys[k] = true;
      if (k === 'v' && state.started && !state.isDancing) {
        btnPov.click();
      } else if (k === 'e' && state.hoveredItem) {
        triggerInteraction(state.hoveredItem.interactId, state.hoveredItem);
      } else if (k === 'escape') {
        closeEnvelopeModal();
        editModal.classList.remove('is-open');
      }
    });

    window.addEventListener('keyup', function (e) {
      state.keys[e.key.toLowerCase()] = false;
    });

    // Pointer Drag Orbit + Raycast Click-to-Interact / Walk (multi-touch pointerId safe!)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    let lookPointerId = null;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener('pointerdown', function (e) {
      if (lookPointerId !== null) return;
      lookPointerId = e.pointerId;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'touch') {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      }

      if (e.pointerId !== lookPointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;

      state.yaw -= dx * 0.0055;
      state.pitch = THREE.MathUtils.clamp(state.pitch + dy * 0.0045, -0.35, 0.85);
    });

    window.addEventListener('pointerup', function (e) {
      if (e.pointerId !== lookPointerId) return;
      lookPointerId = null;
      if (dragDist < 8 && state.started && !letterModal.classList.contains('is-open') && !editModal.classList.contains('is-open')) {
        // Check raycast on interactive 3D objects first
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const hits = raycaster.intersectObjects(allInteractables, true);
        if (hits.length > 0 && hits[0].object.userData && hits[0].object.userData.interactId) {
          triggerInteraction(hits[0].object.userData.interactId, hits[0].object.userData);
          return;
        }

        // Otherwise click-to-walk on classroom floor!
        if (!state.isDancing) {
          const hitPt = new THREE.Vector3();
          if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
            hitPt.x = THREE.MathUtils.clamp(hitPt.x, -4.4, 4.4);
            hitPt.z = THREE.MathUtils.clamp(hitPt.z, -3.7, 3.7);
            state.walkTarget = hitPt;
          }
        }
      }
    });

    window.addEventListener('pointercancel', function (e) {
      if (e.pointerId === lookPointerId) lookPointerId = null;
    });

    canvas.addEventListener('wheel', function (e) {
      if (state.cameraMode === 'third') {
        state.zoomDist = THREE.MathUtils.clamp(state.zoomDist + e.deltaY * 0.0022, 1.7, 5.4);
      }
    }, { passive: true });

    // Mobile Touch Virtual Joystick (tracked independently via joyPointerId!)
    let joyPointerId = null;
    joystick.addEventListener('pointerdown', function (e) {
      joyPointerId = e.pointerId;
      e.stopPropagation();
    });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerId !== joyPointerId) return;
      const rect = joystick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = 28;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joystickKnob.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
      joyVec.x = dx / maxR;
      joyVec.y = dy / maxR;
    });
    function releaseJoystick(e) {
      if (e.pointerId !== joyPointerId) return;
      joyPointerId = null;
      joyVec.x = 0;
      joyVec.y = 0;
      joystickKnob.style.transform = 'translate(0, 0)';
    }
    window.addEventListener('pointerup', releaseJoystick);
    window.addEventListener('pointercancel', releaseJoystick);

    window.addEventListener('resize', function () {
      updateCameraFov();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // 7. Collision Resolution Around Centerpiece Table & Classroom Bounds
    function clampJaninePosition(pos) {
      pos.x = THREE.MathUtils.clamp(pos.x, -4.55, 4.55);
      pos.z = THREE.MathUtils.clamp(pos.z, -3.85, 3.85);

      // Keep clear of centerpiece table + side floor bouquets (x in [-1.65, 1.65], z in [-1.52, 0.02])
      const minX = -1.65;
      const maxX = 1.65;
      const minZ = -1.52;
      const maxZ = 0.02;
      if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
        const dLeft = Math.abs(pos.x - minX);
        const dRight = Math.abs(maxX - pos.x);
        const dFront = Math.abs(maxZ - pos.z);
        const dBack = Math.abs(pos.z - minZ);
        const m = Math.min(dLeft, dRight, dFront, dBack);
        if (m === dFront) pos.z = maxZ;
        else if (m === dBack) pos.z = minZ;
        else if (m === dLeft) pos.x = minX;
        else pos.x = maxX;
      }
    }

    // 8. Main Animation Loop
    const clock = new THREE.Clock();
    const tmpVec = new THREE.Vector3();

    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Classroom animations (curtains, sunbeams, fairy lights, clock)
      room.animated.curtains.forEach(function (c) {
        c.position.z = c.userData.baseZ + Math.sin(elapsed * 1.1 + c.userData.phase) * 0.035;
        c.rotation.z = Math.sin(elapsed * 0.9 + c.userData.phase) * 0.03;
      });
      room.animated.sunbeams.forEach(function (b) {
        b.material.opacity = b.userData.baseOpacity + Math.sin(elapsed * 0.7 + b.userData.phase) * 0.015;
      });
      room.animated.fairyBulbs.forEach(function (bulb) {
        bulb.material.emissiveIntensity = 1.7 + Math.sin(elapsed * 2.2 + bulb.userData.phase) * 0.5;
      });
      if (room.animated.secondHand) {
        room.animated.secondHand.rotation.x = -elapsed * 0.6;
      }

      // Hanging Ceiling Hearts Sway & Twirl
      decor.animated.hangingHearts.forEach(function (pivot) {
        const u = pivot.userData;
        pivot.rotation.z = Math.sin(elapsed * u.swaySpeed + u.phase) * 0.045;
        pivot.rotation.x = Math.cos(elapsed * u.swaySpeed * 0.8 + u.phase) * 0.035;
        u.heartMesh.rotation.y += u.spinSpeed * dt;
      });

      // Candle Flames Flicker
      decor.animated.flames.forEach(function (f) {
        f.scale.y = 1.65 + Math.sin(elapsed * 11 + f.userData.phase) * 0.25;
        f.position.y = f.userData.baseY + Math.sin(elapsed * 8 + f.userData.phase) * 0.002;
      });

      // Envelope 3D Flap + Glow Animation
      if (decor.animated.envelopeFlap) {
        const targetFlap = state.envelope3DOpened ? -2.45 : 0;
        decor.animated.envelopeFlap.rotation.x = THREE.MathUtils.lerp(
          decor.animated.envelopeFlap.rotation.x,
          targetFlap,
          dt * 6
        );
        if (decor.animated.innerLetter) {
          const targetZ = state.envelope3DOpened ? 0.09 : 0;
          decor.animated.innerLetter.position.z = THREE.MathUtils.lerp(
            decor.animated.innerLetter.position.z,
            targetZ,
            dt * 5
          );
        }
      }
      if (decor.animated.envelopeGlowRing) {
        const pulse = 1 + Math.sin(elapsed * 2.8) * 0.08;
        decor.animated.envelopeGlowRing.scale.setScalar(pulse);
        decor.animated.envelopeGlowRing.material.opacity = 0.35 + Math.sin(elapsed * 2.8) * 0.2;
      }

      // Falling Petals & Sunbeam Dust Motes
      if (decor.animated.fallingPetals) {
        const fallMesh = decor.animated.fallingPetals;
        const fallData = fallMesh.userData.fallData;
        const dummy = new THREE.Object3D();
        for (let i = 0; i < fallData.length; i++) {
          const d = fallData[i];
          d.y -= d.speed * dt;
          if (d.y < 0.02) d.y = 3.6;
          dummy.position.set(
            d.x + Math.sin(elapsed * 1.1 + d.phase) * 0.18,
            d.y,
            d.z + Math.cos(elapsed * 0.9 + d.phase) * 0.14
          );
          dummy.rotation.set(elapsed + d.phase, elapsed * 0.8, Math.sin(elapsed + d.phase));
          dummy.updateMatrix();
          fallMesh.setMatrixAt(i, dummy.matrix);
        }
        fallMesh.instanceMatrix.needsUpdate = true;
      }

      if (decor.animated.dustMotes) {
        decor.animated.dustMotes.rotation.y = elapsed * 0.015;
      }

      chars.updateParticles(dt);

      // Character Movement & States
      const jPos = chars.janine.root.position;
      const bPos = chars.boyfriend.root.position;

      if (state.isDancing) {
        // Slow Dance in Sunlit Center Floor (0, 0, 1.25)
        const danceCenter = new THREE.Vector3(
          Math.sin(elapsed * 0.35) * 0.22,
          0,
          1.28 + Math.cos(elapsed * 0.35) * 0.16
        );
        const danceAngle = elapsed * 0.36;
        const sep = state.danceCloser ? 0.38 : 0.48;

        const targetB = new THREE.Vector3(
          danceCenter.x - Math.sin(danceAngle) * (sep * 0.5),
          0,
          danceCenter.z - Math.cos(danceAngle) * (sep * 0.5)
        );
        const targetJ = new THREE.Vector3(
          danceCenter.x + Math.sin(danceAngle) * (sep * 0.5),
          0,
          danceCenter.z + Math.cos(danceAngle) * (sep * 0.5)
        );

        bPos.lerp(targetB, Math.min(1, dt * 4.5));
        jPos.lerp(targetJ, Math.min(1, dt * 4.5));

        chars.boyfriend.root.rotation.y = danceAngle;
        let jRot = danceAngle + Math.PI;
        if (state.twirlTimer > 0) {
          state.twirlTimer = Math.max(0, state.twirlTimer - dt);
          const prog = 1 - state.twirlTimer / 2.1;
          jRot += prog * Math.PI * 2;
        }
        chars.janine.root.rotation.y = jRot;

        chars.animateSlowDancePose(
          chars.boyfriend,
          chars.janine,
          elapsed,
          dt,
          state.twirlTimer > 0 ? 'twirl' : null
        );
      } else if (state.affectionTimer > 0) {
        // Affection Moment: Boyfriend walks close to Janine for Hug / Kiss
        state.affectionTimer -= dt;
        const dirToJ = new THREE.Vector3().subVectors(jPos, bPos);
        const dist = dirToJ.length();
        const targetAngle = Math.atan2(dirToJ.x, dirToJ.z);
        chars.boyfriend.root.rotation.y = targetAngle;
        chars.janine.root.rotation.y = targetAngle + Math.PI;

        if (dist > 0.52) {
          dirToJ.normalize();
          bPos.addScaledVector(dirToJ, Math.min(dist - 0.48, dt * 2.2));
          chars.animateWalk(chars.boyfriend, elapsed, 1.0);
        } else {
          chars.resetLimbsSmooth(chars.boyfriend, dt, 7);
          chars.boyfriend.armL.root.rotation.x = -1.1;
          chars.boyfriend.armR.root.rotation.x = -1.1;
          chars.janine.armL.root.rotation.x = -1.05;
          chars.janine.armR.root.rotation.x = -1.05;
          if (state.affectionKind === 'kiss') {
            chars.boyfriend.headPivot.rotation.x = 0.22;
            chars.janine.headPivot.rotation.x = -0.14;
          }
        }
        chars.resetLimbsSmooth(chars.janine, dt, 6);
      } else {
        // Free Exploration Movement
        let moveX = 0;
        let moveZ = 0;
        if (state.started && !letterModal.classList.contains('is-open') && !editModal.classList.contains('is-open')) {
          if (state.keys['w'] || state.keys['arrowup']) moveZ -= 1;
          if (state.keys['s'] || state.keys['arrowdown']) moveZ += 1;
          if (state.keys['a'] || state.keys['arrowleft']) moveX -= 1;
          if (state.keys['d'] || state.keys['arrowright']) moveX += 1;
          moveX += joyVec.x;
          moveZ += joyVec.y;
        }

        let isMoving = false;
        const speed = 2.35;

        if (Math.hypot(moveX, moveZ) > 0.08) {
          state.walkTarget = null;
          const len = Math.hypot(moveX, moveZ);
          moveX /= len;
          moveZ /= len;

          const sinY = Math.sin(state.yaw);
          const cosY = Math.cos(state.yaw);
          const worldDx = moveX * cosY + moveZ * sinY;
          const worldDz = -moveX * sinY + moveZ * cosY;

          jPos.x += worldDx * speed * dt;
          jPos.z += worldDz * speed * dt;
          clampJaninePosition(jPos);

          const targetRot = Math.atan2(worldDx, worldDz);
          let diff = targetRot - chars.janine.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          chars.janine.root.rotation.y += diff * Math.min(1, dt * 10);
          isMoving = true;
        } else if (state.walkTarget) {
          const toTarget = new THREE.Vector3().subVectors(state.walkTarget, jPos);
          toTarget.y = 0;
          const d = toTarget.length();
          if (d > 0.12) {
            toTarget.normalize();
            jPos.x += toTarget.x * speed * dt;
            jPos.z += toTarget.z * speed * dt;
            clampJaninePosition(jPos);
            const targetRot = Math.atan2(toTarget.x, toTarget.z);
            let diff = targetRot - chars.janine.root.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            chars.janine.root.rotation.y += diff * Math.min(1, dt * 10);
            isMoving = true;
          } else {
            state.walkTarget = null;
          }
        }

        if (isMoving) {
          chars.animateWalk(chars.janine, elapsed, 1.0);
        } else {
          chars.resetLimbsSmooth(chars.janine, dt, 8);
          chars.janine.bodyGroup.position.y = Math.sin(elapsed * 2.1) * 0.006;
        }

        // Boyfriend smoothly returns near table & turns warmly to watch Janine!
        bPos.lerp(new THREE.Vector3(1.18, 0, -0.15), Math.min(1, dt * 2.5));
        const lookAngle = Math.atan2(jPos.x - bPos.x, jPos.z - bPos.z);
        let bDiff = lookAngle - chars.boyfriend.root.rotation.y;
        while (bDiff > Math.PI) bDiff -= Math.PI * 2;
        while (bDiff < -Math.PI) bDiff += Math.PI * 2;
        chars.boyfriend.root.rotation.y += bDiff * Math.min(1, dt * 4.5);

        chars.resetLimbsSmooth(chars.boyfriend, dt, 7);
        chars.boyfriend.bodyGroup.position.y = Math.sin(elapsed * 1.9 + 1) * 0.006;
        // Subtle warm idle wave / hand over heart
        chars.boyfriend.armR.root.rotation.z = -0.1 - Math.sin(elapsed * 1.5) * 0.03;
      }

      // First-Person Visibility Toggle
      chars.janine.root.visible = state.cameraMode !== 'first';

      // Camera Positioning
      if (state.cameraMode === 'dance') {
        const midX = (jPos.x + bPos.x) * 0.5;
        const midZ = (jPos.z + bPos.z) * 0.5;
        if (state.danceAngleMode === 0) {
          // Gentle scenic arc framing both characters AND the flower table / chalkboard / hanging hearts!
          const orb = 0.62 + Math.sin(elapsed * 0.24) * 0.72;
          camera.position.lerp(new THREE.Vector3(midX + Math.sin(orb) * 2.55, 1.56, midZ + Math.cos(orb) * 2.55), Math.min(1, dt * 4));
          camera.lookAt(midX, 1.12, midZ - 0.15);
        } else if (state.danceAngleMode === 1) {
          const orb = 0.78 + Math.sin(elapsed * 0.2) * 0.55;
          camera.position.lerp(new THREE.Vector3(midX + Math.sin(orb) * 1.65, 1.48, midZ + Math.cos(orb) * 1.65), Math.min(1, dt * 4));
          camera.lookAt(midX, 1.24, midZ);
        } else {
          camera.position.lerp(new THREE.Vector3(2.8, 2.05, 3.35), Math.min(1, dt * 4));
          camera.lookAt(0, 1.05, 0.25);
        }
      } else if (state.cameraMode === 'first') {
        camera.position.set(jPos.x, 1.48, jPos.z);
        const lookDist = 4;
        camera.lookAt(
          jPos.x - Math.sin(state.yaw) * Math.cos(state.pitch) * lookDist,
          1.48 - Math.sin(state.pitch) * lookDist,
          jPos.z - Math.cos(state.yaw) * Math.cos(state.pitch) * lookDist
        );
      } else {
        // 3rd Person Follow Camera
        const targetPos = new THREE.Vector3(
          jPos.x + Math.sin(state.yaw) * Math.cos(state.pitch) * state.zoomDist,
          THREE.MathUtils.clamp(1.25 + Math.sin(state.pitch) * state.zoomDist, 0.55, 3.55),
          jPos.z + Math.cos(state.yaw) * Math.cos(state.pitch) * state.zoomDist
        );
        targetPos.x = THREE.MathUtils.clamp(targetPos.x, -4.9, 4.9);
        targetPos.z = THREE.MathUtils.clamp(targetPos.z, -4.1, 4.1);
        camera.position.lerp(targetPos, Math.min(1, dt * 7.5));
        camera.lookAt(jPos.x, 1.18, jPos.z);
      }

      // Proximity & Hover Prompt Detection
      let nearItem = null;
      if (!state.isDancing && state.started) {
        const distToEnvelope = Math.hypot(jPos.x - 0, jPos.z - (-0.75));
        const distToBoyfriend = Math.hypot(jPos.x - bPos.x, jPos.z - bPos.z);
        if (distToEnvelope < 1.55) {
          nearItem = { interactId: 'envelope', label: 'Open My 1st Monthsary Letter ✉️' };
        } else if (distToBoyfriend < 1.55) {
          nearItem = { interactId: 'boyfriend', label: 'Talk or Slow Dance With ' + cfg.yourName + ' 💬💃' };
        }
      }

      if (!nearItem && state.started && !state.isDancing) {
        raycaster.setFromCamera(state.cameraMode === 'first' ? new THREE.Vector2(0, 0) : pointer, camera);
        const hits = raycaster.intersectObjects(allInteractables, true);
        if (hits.length > 0 && hits[0].object.userData && hits[0].object.userData.interactId) {
          nearItem = hits[0].object.userData;
        }
      }

      state.hoveredItem = nearItem;
      if (nearItem && !letterModal.classList.contains('is-open')) {
        interactLabelEl.textContent = nearItem.label;
        interactPrompt.classList.add('is-visible');
        crosshair.classList.add('is-hot');
      } else {
        interactPrompt.classList.remove('is-visible');
        crosshair.classList.remove('is-hot');
      }

      // Project Boyfriend Speech Bubble above his 3D Head (direct top-left box positioning so width never collapses)
      if (state.speechTimer > 0) {
        state.speechTimer -= dt;
        if (state.speechTimer <= 0) {
          speechBubble.classList.remove('is-visible');
        } else {
          tmpVec.set(bPos.x, 1.98, bPos.z);
          tmpVec.project(camera);
          const bubbleH = speechBubble.offsetHeight || 88;
          const bubbleW = speechBubble.offsetWidth || 240;
          const hudTopEl = document.querySelector('.hud-top');
          const hudTopBottom = hudTopEl ? hudTopEl.getBoundingClientRect().bottom : 62;
          const minTop = Math.max(hudTopBottom + 10, toastEl.classList.contains('is-visible') ? 124 : 74);
          const bottomStackH = bottomStackEl ? bottomStackEl.offsetHeight : 88;
          const maxTop = Math.max(minTop + 10, window.innerHeight - bottomStackH - bubbleH - 18);
          const sx = tmpVec.z < 1 ? (tmpVec.x * 0.5 + 0.5) * window.innerWidth : window.innerWidth * 0.5;
          const sy = tmpVec.z < 1 ? (-tmpVec.y * 0.5 + 0.5) * window.innerHeight : minTop + bubbleH;
          const leftPos = THREE.MathUtils.clamp(sx - bubbleW * 0.5, 14, Math.max(14, window.innerWidth - bubbleW - 14));
          const topPos = THREE.MathUtils.clamp(sy - bubbleH, minTop, maxTop);
          speechBubble.style.left = leftPos + 'px';
          speechBubble.style.top = topPos + 'px';
        }
      }

      renderer.render(scene, camera);
    }

    animate();
  }

  window.addEventListener('DOMContentLoaded', initGame);
})(window);
