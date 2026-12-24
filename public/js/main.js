/**
 * Controlador principal de ¡PENALTAZO!
 * Conecta UI, Grid, Animador, Marcador, Red y el Sistema de Torneos Eliminatorios.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Elementos de pantalla
  const lobbyScreen = document.getElementById('lobby-screen');
  const waitingScreen = document.getElementById('waiting-screen');
  const tournamentLobbyScreen = document.getElementById('tournament-lobby-screen');
  const tournamentBracketScreen = document.getElementById('tournament-bracket-screen');
  const gameScreen = document.getElementById('game-screen');

  // Modales
  const gameOverModal = document.getElementById('game-over-modal');
  const tourneyCreateModal = document.getElementById('tourney-create-modal');
  const tourneyChampionModal = document.getElementById('tournament-champion-modal');

  // Elementos del lobby principal
  const playerNameInput = document.getElementById('player-name-input');
  const createRoomBtn = document.getElementById('create-room-btn');
  const openTourneyModalBtn = document.getElementById('open-tourney-modal-btn');
  const joinRoomInput = document.getElementById('join-room-input');
  const joinRoomBtn = document.getElementById('join-room-btn');
  const playAiBtn = document.getElementById('play-ai-btn');

  // Elementos del modal de creación de torneo
  const tourneyNameInput = document.getElementById('tourney-name-input');
  const confirmCreateTourneyBtn = document.getElementById('confirm-create-tourney-btn');
  const cancelCreateTourneyBtn = document.getElementById('cancel-create-tourney-btn');

  // Elementos de sala de espera 1v1
  const waitingRoomCode = document.getElementById('waiting-room-code');
  const openShareModalBtn = document.getElementById('open-share-modal-btn');
  const roomShareModal = document.getElementById('room-share-modal');
  const closeShareModalBtn = document.getElementById('close-share-modal-btn');
  const shareLinkInput = document.getElementById('share-link-input');
  const copyLinkBtn = document.getElementById('copy-link-btn');
  const copyToast = document.getElementById('copy-toast');
  const shareWhatsappBtn = document.getElementById('share-whatsapp-btn');
  const shareTelegramBtn = document.getElementById('share-telegram-btn');
  const shareSmsBtn = document.getElementById('share-sms-btn');
  const shareTwitterBtn = document.getElementById('share-twitter-btn');
  const shareEmailBtn = document.getElementById('share-email-btn');
  const shareNativeBtn = document.getElementById('share-native-btn');
  const cancelWaitBtn = document.getElementById('cancel-wait-btn');
  const localIpsContainer = document.getElementById('local-ips-container');

  // Elementos del juego (Estadio de penaltis)
  const goalGridContainer = document.getElementById('goal-grid');
  const stadiumArena = document.getElementById('stadium-arena');
  const selectedZoneLabel = document.getElementById('selected-zone-label');
  const rivalStatusBadge = document.getElementById('rival-status-badge');
  const myStatusBadge = document.getElementById('my-status-badge');
  const roleInstructions = document.getElementById('role-instructions');
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const headerRoomBadge = document.getElementById('header-room-badge');

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Control de desvanecimiento de carteles cuando ambos han decidido
  let vanishTimeoutId = null;

  function triggerTurnDecisionVanish() {
    if (vanishTimeoutId) {
      clearTimeout(vanishTimeoutId);
      vanishTimeoutId = null;
    }
    const banner = document.querySelector('.instruction-banner');
    vanishTimeoutId = setTimeout(() => {
      if (banner) banner.classList.add('turn-resolving-vanish');
    }, 280);
  }

  function resetTurnDecisionVanish() {
    if (vanishTimeoutId) {
      clearTimeout(vanishTimeoutId);
      vanishTimeoutId = null;
    }
    const banner = document.querySelector('.instruction-banner');
    if (banner) banner.classList.remove('turn-resolving-vanish');
  }

  // Elementos de fin de juego
  const gameOverTitle = document.getElementById('game-over-title');
  const gameOverSubtitle = document.getElementById('game-over-subtitle');
  const gameOverScores = document.getElementById('game-over-scores');
  const gameOverHeatmap = document.getElementById('game-over-heatmap');
  const rematchBtn = document.getElementById('rematch-btn');
  const rematchStatus = document.getElementById('rematch-status');
  const returnBracketBtn = document.getElementById('return-bracket-btn');
  const backToLobbyBtn = document.getElementById('back-to-lobby-btn');
  const shareResultWaBtn = document.getElementById('share-result-wa-btn');
  const shareResultXBtn = document.getElementById('share-result-x-btn');
  const shareResultTgBtn = document.getElementById('share-result-tg-btn');
  const shareResultInstaBtn = document.getElementById('share-result-insta-btn');
  const shareResultFbBtn = document.getElementById('share-result-fb-btn');
  const shareResultCopyBtn = document.getElementById('share-result-copy-btn');
  const downloadResultCardBtn = document.getElementById('download-result-card-btn');
  const wordleResultPreview = document.getElementById('wordle-result-preview');
  const revengeAsyncBtn = document.getElementById('revenge-async-btn');
  const openResultShareModalBtn = document.getElementById('open-result-share-modal-btn');
  const resultShareModal = document.getElementById('result-share-modal');
  const closeResultShareTopBtn = document.getElementById('close-result-share-top-btn');
  const closeResultShareModalBtn = document.getElementById('close-result-share-modal-btn');
  const resultModalPreview = document.getElementById('result-modal-preview');
  const shareResultNativeBtn = document.getElementById('share-result-native-btn');
  const tourneyShareModal = document.getElementById('tourney-share-modal');
  const tourneyChampionShareBtn = document.getElementById('tourney-champion-share-btn');
  let customShareTextOverride = null;

  // Elementos del Modo Asíncrono («Desafío por Enlace»)
  const startAsyncChallengeBtn = document.getElementById('start-async-challenge-btn');
  const asyncShareModal = document.getElementById('async-share-modal');
  const asyncRecordedSummary = document.getElementById('async-recorded-summary');
  const asyncChallengeUrlInput = document.getElementById('async-challenge-url-input');
  const asyncCopyUrlBtn = document.getElementById('async-copy-url-btn');
  const asyncSendWhatsappBtn = document.getElementById('async-send-whatsapp-btn');
  const asyncSendTelegramBtn = document.getElementById('async-send-telegram-btn');
  const asyncSendSmsBtn = document.getElementById('async-send-sms-btn');
  const asyncBackLobbyBtn = document.getElementById('async-back-lobby-btn');

  // Nuevos elementos de partido: H2H, Rey de la Pista, Reloj 12s y Carrusel
  const h2hCounterBadge = document.getElementById('h2h-counter-badge');
  const kingQueueBadge = document.getElementById('king-queue-badge');
  const turnTimerBadge = document.getElementById('turn-timer-badge');
  const turnTimerSecondsEl = document.getElementById('turn-timer-seconds');
  const commentatorTextEl = document.getElementById('commentator-text');

  // Elementos adicionales de navegación de torneo
  const tourneyLeaveBtn = document.getElementById('tourney-leave-btn');
  const bracketBackMenuBtn = document.getElementById('bracket-back-menu-btn');

  // Instancias de módulos
  const network = new NetworkManager();
  window.network = network;
  const scoreboard = new Scoreboard();
  let goalGrid = null;
  let animator = null;
  let tournamentView = null;

  // Estado local del cliente
  let myRole = 'P1'; // 'P1' | 'P2' | 'spectator'
  let playerNames = { P1: 'Jugador 1', P2: 'Jugador 2' };
  let lastScores = { P1: 0, P2: 0 };
  let lastHistory = { P1: [], P2: [] };
  let currentPenaltiesPerPlayer = 5;
  let currentShooterRole = 'P1';
  let currentKeeperRole = 'P2';
  let mySelectedCell = null;
  let hasConfirmedChoice = false;
  let isResolvingTurn = false;
  let serverLocalIps = [];
  let serverPort = null;
  let isInTournament = false;
  let activeTournament = null;
  let myUserId = null;
  let activeMatchRoomId = null;
  let gameOverModalTimer = null;

  function getCurrentPlayerName() {
    return (network && network.playerName) ||
      (playerNameInput && playerNameInput.value.trim()) ||
      localStorage.getItem('penaltazo_player_name') ||
      null;
  }

  function clearGameOverModalTimer() {
    if (gameOverModalTimer) {
      clearTimeout(gameOverModalTimer);
      gameOverModalTimer = null;
    }
  }

  // Inicializar Grid y Animador
  goalGrid = new GoalGrid(goalGridContainer, (row, col) => {
    if (hasConfirmedChoice || isResolvingTurn) return;
    mySelectedCell = { row, col };
    hasConfirmedChoice = true;
    goalGrid.disable();

    if (currentKeeperRole === myRole && animator) {
      animator.setPovGlovesDive(row, col);
    }

    const rowName = row === 0 ? 'Arriba' : 'Raso';
    const colName = col === 0 ? 'Izquierda' : (col === 1 ? 'Centro' : 'Derecha');
    selectedZoneLabel.textContent = `Zona: ${rowName} - ${colName}`;

    myStatusBadge.className = 'status-badge ready';
    myStatusBadge.innerHTML = '✅ ¡Listo!';

    setCommentatorText(`🎯 Decisión tomada en secreto (${rowName} ${colName}). ¡Esperando el pitido del árbitro!`);
    if (window.soundEngine && typeof window.soundEngine.stopTension === 'function') {
      window.soundEngine.stopTension(350);
    }
    network.submitChoice(row, col);
  });

  animator = new PenaltyAnimator(stadiumArena, goalGrid);
  window.animator = animator;
  window.goalGrid = goalGrid;

  goalGrid.onCellHover = (row, col) => {
    if (hasConfirmedChoice || isResolvingTurn) return;
    if (currentKeeperRole === myRole && animator) {
      animator.setPovGlovesDive(row, col);
    }
  };

  goalGrid.onCellLeave = () => {
    if (hasConfirmedChoice || isResolvingTurn) return;
    if (currentKeeperRole === myRole && animator && !mySelectedCell) {
      animator.resetPovGloves();
    }
  };

  // Inicializar Gestor de Vistas de Torneo
  tournamentView = new TournamentView({
    onStartTournament: (tournamentId) => {
      network.startTournament(tournamentId);
    },
    onEnterMatch: (tournamentId, roundIndex, matchIndex) => {
      resetGameScreenForNewMatch();
      network.enterTournamentMatch(tournamentId, roundIndex, matchIndex);
    },
    onBackToLobby: () => {
      window.location.href = window.location.pathname;
    }
  });

  // Obtener IPs locales y puerto del servidor para conexiones por Wi-Fi
  fetch('/api/info')
    .then(r => r.json())
    .then(data => {
      serverLocalIps = data.localIps || [];
      if (data && data.port) serverPort = String(data.port);
    })
    .catch(() => {});

  // --- CODIFICACIÓN Y SANITIZACIÓN SEGURA PARA EL MODO ASÍNCRONO (?desafio=...) ---
  function sanitizePlayerNickname(raw, fallback = 'Colega') {
    if (typeof raw !== 'string') return fallback;
    const cleaned = raw.replace(/[<>"'&\x00-\x1F\x7F]/g, '').trim().slice(0, 15);
    return cleaned || fallback;
  }

  function deriveAsyncReserves(shots, dives, count = 3) {
    const xs = [];
    const xd = [];
    for (let i = 0; i < count; i++) {
      const sVal = Number(shots[i % shots.length]) || 0;
      const dVal = Number(dives[i % dives.length]) || 0;
      xs.push((sVal + i * 2 + 1) % 6);
      xd.push((dVal + i * 5 + 2) % 6);
    }
    return { xs, xd };
  }

  function encodeAsyncChallengePayload({ p, s, d, xs, xd, k, n }) {
    const safeName = sanitizePlayerNickname(p, 'Colega');
    const sanitizeArr = (arr, len = 5, fallback = [1, 1, 1, 1, 1]) => {
      const res = Array.isArray(arr)
        ? arr.slice(0, len).map(val => {
            const num = Number(val);
            return Number.isInteger(num) && num >= 0 && num <= 5 ? num : 1;
          })
        : [...fallback];
      while (res.length < len) res.push(1);
      return res;
    };

    const safeShots = sanitizeArr(s, 5, [0, 2, 1, 3, 5]);
    const safeDives = sanitizeArr(d, 5, [1, 1, 1, 1, 1]);
    const derived = deriveAsyncReserves(safeShots, safeDives, 3);
    const safeExtraShots = Array.isArray(xs) && xs.length > 0 ? sanitizeArr(xs, 3, derived.xs) : derived.xs;
    const safeExtraDives = Array.isArray(xd) && xd.length > 0 ? sanitizeArr(xd, 3, derived.xd) : derived.xd;

    const payload = {
      p: safeName,
      s: safeShots,
      d: safeDives,
      xs: safeExtraShots,
      xd: safeExtraDives
    };
    if (typeof k === 'string' && k.length <= 20) payload.k = k;
    if (Number.isInteger(n) && n >= 1 && n <= 99) payload.n = n;

    const jsonStr = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(jsonStr);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function decodeAndSanitizeAsyncChallenge(rawParam) {
    if (!rawParam || typeof rawParam !== 'string' || rawParam.length > 768) {
      return null;
    }
    try {
      // Soportar tanto Base64 estándar como Base64 URL-safe y espacios por +
      let normalized = rawParam.trim().replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/');
      while (normalized.length % 4 !== 0) {
        normalized += '=';
      }
      const binary = atob(normalized);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const jsonStr = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      const parsed = JSON.parse(jsonStr);

      if (!parsed || typeof parsed !== 'object') return null;
      if (!Array.isArray(parsed.d) || parsed.d.length !== 5) return null;

      const sanitizeArr = (arr, len = 5, fallback = [1, 1, 1, 1, 1]) => {
        if (!Array.isArray(arr) || arr.length < len) return fallback;
        const res = [];
        for (let i = 0; i < len; i++) {
          const val = Number(arr[i]);
          if (!Number.isInteger(val) || val < 0 || val > 5) return fallback;
          res.push(val);
        }
        return res;
      };

      const sanitizedDives = sanitizeArr(parsed.d, 5, [1, 1, 1, 1, 1]);
      const sanitizedShots = sanitizeArr(parsed.s, 5, [0, 2, 1, 3, 5]);
      const derived = deriveAsyncReserves(sanitizedShots, sanitizedDives, 3);
      const sanitizedExtraShots = sanitizeArr(parsed.xs, 3, derived.xs);
      const sanitizedExtraDives = sanitizeArr(parsed.xd, 3, derived.xd);

      const safePlayerName = sanitizePlayerNickname(parsed.p, 'Colega');
      const safeKit = typeof parsed.k === 'string' ? parsed.k.replace(/[^a-z0-9_-]/gi, '').slice(0, 20) : null;

      return {
        p: safePlayerName,
        s: sanitizedShots,
        d: sanitizedDives,
        xs: sanitizedExtraShots,
        xd: sanitizedExtraDives,
        k: safeKit
      };
    } catch (err) {
      console.warn('Enlace de desafío asíncrono inválido o corrupto:', err);
      return null;
    }
  }

  // Comprobar parámetros en la URL (?room=XYZ, ?tournament=COPA-XYZ o ?desafio=BASE64)
  const urlParams = new URLSearchParams(window.location.search);
  const roomParam = urlParams.get('room');
  const tournamentParam = urlParams.get('tournament');
  const desafioParam = urlParams.get('desafio');
  const directInviteBanner = document.getElementById('direct-invite-banner');
  const inviteBadgeTitle = document.getElementById('invite-badge-title');
  const inviteBadgeDesc = document.getElementById('invite-badge-desc');
  const directJoinBtn = document.getElementById('direct-join-btn');
  const lobbyFormatGroup = document.getElementById('lobby-format-group');

  // Guardar/recuperar el apodo del jugador en este navegador (ignorando nombres por defecto antiguos)
  const FORBIDDEN_DEFAULT_NAMES = ['jugador', 'jugador 1', 'jugador 2', 'organizador'];

  function isDefaultOrEmptyName(name) {
    if (!name) return true;
    return FORBIDDEN_DEFAULT_NAMES.includes(name.trim().toLowerCase());
  }

  function requireValidPlayerName() {
    const raw = playerNameInput.value.trim();
    if (isDefaultOrEmptyName(raw)) {
      playerNameInput.classList.remove('input-error');
      void playerNameInput.offsetWidth; // Reiniciar animación
      playerNameInput.classList.add('input-error');
      playerNameInput.focus();
      playerNameInput.select();
      showToast('⚠️ ¡Escribe tu nombre o apodo antes de entrar!');
      return null;
    }
    playerNameInput.classList.remove('input-error');
    localStorage.setItem('penaltazo_player_name', raw);
    return raw;
  }

  playerNameInput.addEventListener('input', () => {
    if (!isDefaultOrEmptyName(playerNameInput.value)) {
      playerNameInput.classList.remove('input-error');
    }
  });

  const savedPlayerName = localStorage.getItem('penaltazo_player_name');
  if (savedPlayerName && !isDefaultOrEmptyName(savedPlayerName)) {
    playerNameInput.value = savedPlayerName;
  } else {
    localStorage.removeItem('penaltazo_player_name');
    playerNameInput.value = '';
  }

  if (tournamentParam) {
    const cleanCode = tournamentParam.toUpperCase();
    joinRoomInput.value = cleanCode;
    if (directInviteBanner) {
      directInviteBanner.classList.remove('hidden');
      if (lobbyFormatGroup) lobbyFormatGroup.classList.add('hidden');
      inviteBadgeTitle.textContent = `🏆 TORNEO: ${cleanCode}`;
      inviteBadgeDesc.textContent = 'Pon tu nombre arriba y pulsa para entrar al torneo:';
      directJoinBtn.textContent = `⚡ ¡ENTRAR AL TORNEO ${cleanCode}!`;
      directJoinBtn.onclick = () => {
        const name = requireValidPlayerName();
        if (!name) return;
        isInTournament = true;
        network.joinTournament(cleanCode, name);
      };
    }
    // Si ya había entrado antes a este mismo torneo con un nombre válido y ha recargado la página, reconectar automáticamente
    const lastTourney = sessionStorage.getItem('penaltazo_active_tournament');
    if (lastTourney === cleanCode && savedPlayerName && !isDefaultOrEmptyName(savedPlayerName)) {
      isInTournament = true;
      network.joinTournament(cleanCode, savedPlayerName);
    }
  } else if (roomParam) {
    const cleanCode = roomParam.toUpperCase();
    joinRoomInput.value = cleanCode;
    if (directInviteBanner) {
      directInviteBanner.classList.remove('hidden');
      if (lobbyFormatGroup) lobbyFormatGroup.classList.add('hidden');
      inviteBadgeTitle.textContent = `⚽ DUELO 1 vs 1: SALA ${cleanCode}`;
      inviteBadgeDesc.textContent = 'Pon tu nombre arriba y pulsa para entrar a la partida:';
      directJoinBtn.textContent = `⚡ ¡ENTRAR A LA SALA ${cleanCode}!`;
      directJoinBtn.onclick = () => {
        const name = requireValidPlayerName();
        if (!name) return;
        isInTournament = false;
        activeTournament = null;
        network.initMultiplayer();
        network.joinRoom(cleanCode, name, getSelectedLobbyPenalties());
      };
    }
    // Si el jugador ya tiene su apodo guardado de una partida anterior (ej. al recibir un 2º enlace por WhatsApp), entrar directamente
    if (savedPlayerName && !isDefaultOrEmptyName(savedPlayerName)) {
      isInTournament = false;
      activeTournament = null;
      network.initMultiplayer();
      network.joinRoom(cleanCode, savedPlayerName, getSelectedLobbyPenalties());
    }
  } else if (desafioParam) {
    const decodedChallenge = decodeAndSanitizeAsyncChallenge(desafioParam);
    if (!decodedChallenge) {
      setTimeout(() => {
        showToast('⚠️ El enlace de desafío está incompleto o corrupto.');
      }, 300);
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) {}
    } else {
      if (directInviteBanner) {
        directInviteBanner.classList.remove('hidden');
        if (lobbyFormatGroup) lobbyFormatGroup.classList.add('hidden');
        inviteBadgeTitle.textContent = `⚔️ ¡DESAFÍO DE PENALTIS DE ${decodedChallenge.p.toUpperCase()}!`;
        inviteBadgeDesc.textContent = `${decodedChallenge.p} ha dejado grabada su tanda completa (5 tiros y 5 paradas). Pon tu nombre para disputar la tanda frente a frente:`;
        directJoinBtn.textContent = `⚡ ¡DISPUTAR LA TANDA DE PENALTIS!`;
        directJoinBtn.onclick = () => {
          const name = requireValidPlayerName();
          if (!name) return;
          isInTournament = false;
          activeTournament = null;
          myRole = 'P2';
          network.initAsyncChallengePlay(decodedChallenge, name);
        };
      }
      // Si el Jugador B ya tenía su apodo guardado, lanzar directamente el desafío asíncrono
      if (savedPlayerName && !isDefaultOrEmptyName(savedPlayerName)) {
        setTimeout(() => {
          isInTournament = false;
          activeTournament = null;
          myRole = 'P2';
          network.initAsyncChallengePlay(decodedChallenge, savedPlayerName);
        }, 180);
      }
    }
  } else if (urlParams.get('ia') === '1') {
    setTimeout(() => {
      playerNameInput.value = 'Tirador';
      playAiBtn.click();
    }, 150);
  }

  // --- GESTIÓN DE PANTALLAS ---
  function showScreen(screen) {
    clearGameOverModalTimer();
    if (screen !== gameScreen && animator && typeof animator.cancel === 'function') {
      animator.cancel();
    }
    lobbyScreen.classList.add('hidden');
    waitingScreen.classList.add('hidden');
    tournamentLobbyScreen.classList.add('hidden');
    tournamentBracketScreen.classList.add('hidden');
    gameScreen.classList.add('hidden');
    gameOverModal.classList.add('hidden');
    if (asyncShareModal) asyncShareModal.classList.add('hidden');
    if (roomShareModal) roomShareModal.classList.add('hidden');
    if (resultShareModal) resultShareModal.classList.add('hidden');
    if (tourneyShareModal) tourneyShareModal.classList.add('hidden');

    screen.classList.remove('hidden');

    if (screen === gameScreen) {
      document.body.classList.add('game-active');
      initStadiumCrowd();
      setTimeout(updatePitchMarkings, 50);
    } else {
      document.body.classList.remove('game-active');
    }
  }

  // --- GENERACIÓN DE AFICIÓN REALISTA Y VIVA EN LAS GRADAS ---
  let crowdResizeTimer = null;

  function initStadiumCrowd() {
    const standsContainer = document.getElementById('crowd-stands');
    if (!standsContainer) return;
    standsContainer.innerHTML = '';

    const arenaWidth = stadiumArena ? (stadiumArena.clientWidth || 600) : 600;
    const fanWidth = 16;
    const baseCount = Math.max(16, Math.min(54, Math.floor(arenaWidth / fanWidth)));

    const shirtColors = [
      '#ef4444', '#dc2626', // Rojo
      '#3b82f6', '#1d4ed8', // Azul
      '#ffffff', '#f8fafc', // Blanco
      '#facc15', '#eab308', // Amarillo
      '#22c55e', '#16a34a', // Verde
      '#f97316', '#ea580c', // Naranja
      '#a855f7', '#7e22ce', // Morado
      'striped-red', 'striped-blue', 'striped-green'
    ];

    const skinTones = ['#fcd34d', '#fed7aa', '#fde047', '#d97706', '#b45309', '#fbcfe8'];
    const hairColors = ['#0f172a', '#78350f', '#ca8a04', '#475569', '#334155', 'cap'];

    const rowConfigs = [
      { className: 'row-0', countMultiplier: 1.08 },
      { className: 'row-1', countMultiplier: 1.04 },
      { className: 'row-2', countMultiplier: 1.0 },
      { className: 'row-3', countMultiplier: 0.96 }
    ];

    rowConfigs.forEach((config, rowIndex) => {
      const rowEl = document.createElement('div');
      rowEl.className = `crowd-row ${config.className}`;
      const count = Math.round(baseCount * config.countMultiplier);

      for (let i = 0; i < count; i++) {
        const fan = document.createElement('div');
        const swayType = (i * 3 + rowIndex * 2) % 4; // 0, 1, 2, 3
        fan.className = `fan fan-sway-${swayType}`;

        // Desfases y duraciones individuales asíncronas para movimiento natural orgánico
        const delay = (-(Math.random() * 3.2)).toFixed(2);
        const duration = (1.5 + Math.random() * 1.5).toFixed(2);
        fan.style.setProperty('--delay', `${delay}s`);
        fan.style.setProperty('--duration', `${duration}s`);

        const shirt = shirtColors[(i * 4 + rowIndex * 7) % shirtColors.length];
        const skin = skinTones[(i * 3 + rowIndex * 2) % skinTones.length];
        const hair = hairColors[(i * 5 + rowIndex * 3) % hairColors.length];

        // Accesorios vivos de grada (bufandas, banderas ondeando, brazos en alto)
        const hasFlag = (i % 9 === 3 && rowIndex <= 2);
        const hasArmsUp = (i % 8 === 5 && !hasFlag);
        const hasScarf = (i % 4 === 1 && !hasFlag && !hasArmsUp);

        let accessoryHtml = '';
        if (hasFlag) {
          const flagEmoji = (i % 2 === 0) ? '🚩' : '🏳️';
          accessoryHtml = `<div class="fan-flag">${flagEmoji}</div>`;
        } else if (hasArmsUp) {
          accessoryHtml = `<div class="fan-arms">🙌</div>`;
        } else if (hasScarf) {
          const scarfCol = (shirt.startsWith('striped-') ? '#facc15' : shirt);
          accessoryHtml = `<div class="fan-scarf" style="--scarf-color: ${scarfCol};"></div>`;
        }

        const hairHtml = hair === 'cap'
          ? `<div class="fan-cap" style="background: ${shirt.startsWith('striped-') ? '#ef4444' : shirt};"></div>`
          : `<div class="fan-hair" style="background: ${hair};"></div>`;

        let shirtStyle = '';
        if (shirt === 'striped-red') {
          shirtStyle = 'background: repeating-linear-gradient(90deg, #ef4444 0px, #ef4444 2.5px, #ffffff 2.5px, #ffffff 5px);';
        } else if (shirt === 'striped-blue') {
          shirtStyle = 'background: repeating-linear-gradient(90deg, #2563eb 0px, #2563eb 2.5px, #ffffff 2.5px, #ffffff 5px);';
        } else if (shirt === 'striped-green') {
          shirtStyle = 'background: repeating-linear-gradient(90deg, #16a34a 0px, #16a34a 2.5px, #ffffff 2.5px, #ffffff 5px);';
        } else {
          shirtStyle = `background: ${shirt};`;
        }

        fan.innerHTML = `
          <div class="fan-person">
            <div class="fan-head" style="background: ${skin};">
              ${hairHtml}
            </div>
            <div class="fan-torso" style="${shirtStyle}">
              ${accessoryHtml}
            </div>
          </div>
        `;

        rowEl.appendChild(fan);
      }

      standsContainer.appendChild(rowEl);
    });
  }

  // --- TRAZADO REGLAMENTARIO OFICIAL DEL ÁREA DE FÚTBOL ---
  function updatePitchMarkings() {
    const turfEl = document.querySelector('.pitch-turf');
    const svgEl = document.getElementById('pitch-turf-svg');
    const postLeft = document.querySelector('.post-left');
    const postRight = document.querySelector('.post-right');
    const ball = document.getElementById('animated-ball');
    if (!turfEl || !svgEl || !postLeft || !postRight) return;

    const turfRect = turfEl.getBoundingClientRect();
    const W = turfRect.width;
    const H = turfRect.height;
    if (W <= 0 || H <= 0) return;

    svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);

    // Franjas de corte de césped
    const stripesGroup = document.getElementById('turf-stripes-group');
    if (stripesGroup) {
      stripesGroup.innerHTML = `
        <rect x="0" y="0" width="${W}" height="${H * 0.16}" fill="rgba(0, 0, 0, 0.28)" />
        <rect x="0" y="${H * 0.16}" width="${W}" height="${H * 0.16}" fill="rgba(0, 0, 0, 0.12)" />
        <rect x="0" y="${H * 0.32}" width="${W}" height="${H * 0.17}" fill="rgba(255, 255, 255, 0.08)" />
        <rect x="0" y="${H * 0.49}" width="${W}" height="${H * 0.17}" fill="rgba(0, 0, 0, 0.10)" />
        <rect x="0" y="${H * 0.66}" width="${W}" height="${H * 0.17}" fill="rgba(255, 255, 255, 0.08)" />
        <rect x="0" y="${H * 0.83}" width="${W}" height="${H * 0.17}" fill="rgba(0, 0, 0, 0.08)" />
      `;
    }

    const postLRect = postLeft.getBoundingClientRect();
    const postRRect = postRight.getBoundingClientRect();

    const xPostL = postLRect.left + postLRect.width / 2 - turfRect.left;
    const xPostR = postRRect.left + postRRect.width / 2 - turfRect.left;
    const yGoalLine = Math.max(0, postLRect.bottom - turfRect.top);
    const goalW = Math.max(80, xPostR - xPostL);

    // 1. Línea de Meta / Gol (Goal Line)
    const goalLineEl = document.getElementById('pitch-goal-line');
    if (goalLineEl) {
      goalLineEl.setAttribute('x1', '0');
      goalLineEl.setAttribute('y1', yGoalLine);
      goalLineEl.setAttribute('x2', W);
      goalLineEl.setAttribute('y2', yGoalLine);
    }

    // Coordenadas del Punto de Penalti (donde reposa el balón)
    let xSpot = W / 2;
    let ySpot = H * 0.73;
    if (ball) {
      const ballRect = ball.getBoundingClientRect();
      if (ballRect.width > 0) {
        xSpot = ballRect.left + ballRect.width / 2 - turfRect.left;
        ySpot = ballRect.top + ballRect.height / 2 - turfRect.top;
      }
    }

    // 2. Área Pequeña / Área de Meta (5.5m): sobresale por fuera de ambos postes
    const offset5 = Math.min(goalW * 0.22, Math.max(20, (W - goalW) * 0.25));
    const x5L_top = Math.max(4, xPostL - offset5);
    const x5R_top = Math.min(W - 4, xPostR + offset5);
    const y5 = yGoalLine + (ySpot - yGoalLine) * 0.44;
    const persp5 = 1 + ((y5 - yGoalLine) / H) * 0.28;
    const halfGoalW = (x5R_top - x5L_top) / 2;
    const x5Center = (x5L_top + x5R_top) / 2;
    const x5L_bottom = Math.max(2, x5Center - halfGoalW * persp5);
    const x5R_bottom = Math.min(W - 2, x5Center + halfGoalW * persp5);

    const goalAreaEl = document.getElementById('pitch-goal-area');
    if (goalAreaEl) {
      goalAreaEl.setAttribute('points', `${x5L_top},${yGoalLine} ${x5L_bottom},${y5} ${x5R_bottom},${y5} ${x5R_top},${yGoalLine}`);
    }

    // 3. Área Grande / Área de Penalti (16.5m): delimitación reglamentaria amplia
    const offset16 = Math.max(offset5 * 2.5, (W - goalW) * 0.44);
    const x16L_top = Math.max(6, xPostL - offset16);
    const x16R_top = Math.min(W - 6, xPostR + offset16);
    const y16 = Math.min(H - 6, ySpot + (ySpot - yGoalLine) * 0.24);
    const persp16 = 1 + ((y16 - yGoalLine) / H) * 0.45;
    const half16W = (x16R_top - x16L_top) / 2;
    const x16Center = (x16L_top + x16R_top) / 2;
    const x16L_bottom = Math.max(2, x16Center - half16W * persp16);
    const x16R_bottom = Math.min(W - 2, x16Center + half16W * persp16);

    const penaltyAreaEl = document.getElementById('pitch-penalty-area');
    if (penaltyAreaEl) {
      penaltyAreaEl.setAttribute('points', `${x16L_top},${yGoalLine} ${x16L_bottom},${y16} ${x16R_bottom},${y16} ${x16R_top},${yGoalLine}`);
    }

    // 4. Punto de Penalti oficial
    const penaltySpotEl = document.getElementById('pitch-penalty-spot');
    if (penaltySpotEl) {
      penaltySpotEl.setAttribute('cx', xSpot);
      penaltySpotEl.setAttribute('cy', ySpot);
    }

    // 5. Semicírculo del Área (Penalty Arc): trazado exterior al área grande
    const penaltyArcEl = document.getElementById('pitch-penalty-arc');
    if (penaltyArcEl) {
      const rArcX = Math.min(130, Math.max(65, goalW * 0.35));
      const rArcY = rArcX * 0.48;
      const dy = y16 - ySpot;
      if (dy > 0 && dy < rArcY) {
        const ratio = dy / rArcY;
        const dx = rArcX * Math.sqrt(Math.max(0, 1 - ratio * ratio));
        const xArcL = Math.max(2, xSpot - dx);
        const xArcR = Math.min(W - 2, xSpot + dx);
        penaltyArcEl.setAttribute('d', `M ${xArcL} ${y16} A ${rArcX} ${rArcY} 0 0 0 ${xArcR} ${y16}`);
        penaltyArcEl.style.display = '';
      } else {
        penaltyArcEl.style.display = 'none';
      }
    }
  }

  window.addEventListener('resize', () => {
    clearTimeout(crowdResizeTimer);
    crowdResizeTimer = setTimeout(() => {
      if (document.body.classList.contains('game-active')) {
        initStadiumCrowd();
        updatePitchMarkings();
      }
    }, 250);
  });

  // --- REGISTRO DE SERVICE WORKER (PWA) ---
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then((reg) => { if (reg) reg.update(); }).catch(() => {});
    });
  }

  // --- CAMISETAS ALEATORIAS INSPIRADAS EN EQUIPOS REALES (SIN DORSALES) Y TEMAS VISUALES ---
  try {
    localStorage.removeItem('penaltazo_team_kit');
  } catch (e) {}
  document.body.removeAttribute('data-kit');

  const kitsCatalog = window.PENALTAZO_KITS;
  const initialPair = kitsCatalog ? kitsCatalog.pickRandomKitPair() : ['carbayon', 'naranja'];
  let matchKits = { P1: initialPair[0], P2: initialPair[1] };

  function getKitForRole(role) {
    const fallbackKey = role === 'P2' ? 'naranja' : 'carbayon';
    const key = matchKits[role] || fallbackKey;
    return kitsCatalog ? kitsCatalog.getKit(key) : {
      key: fallbackKey,
      name: role === 'P2' ? 'Naranja Mecánica' : 'Azul Real',
      primary: role === 'P2' ? '#fb923c' : '#0052cc',
      secondary: role === 'P2' ? '#ea580c' : '#003580',
      sleeves: role === 'P2' ? '#fb923c' : '#0052cc',
      accent: role === 'P2' ? '#0f172a' : '#facc15',
      shorts: role === 'P2' ? '#0f172a' : '#ffffff',
      sockTop: role === 'P2' ? '#0f172a' : '#facc15',
      sockMain: role === 'P2' ? '#ea580c' : '#003580',
      jerseyPattern: role === 'P2'
        ? 'linear-gradient(135deg, #fb923c 0%, #ea580c 100%)'
        : 'linear-gradient(135deg, #0052cc 0%, #003580 100%)',
      scoreBg: role === 'P2'
        ? 'linear-gradient(180deg, #fb923c 0%, #ea580c 100%)'
        : 'linear-gradient(180deg, #0052cc 0%, #003580 100%)',
      scoreColor: role === 'P2' ? '#0f172a' : '#facc15'
    };
  }

  function syncMatchKitsFromRoomState(roomState, tournamentContext = null) {
    const players = (roomState && Array.isArray(roomState.players)) ? roomState.players : [];
    const ctx = tournamentContext || (roomState && roomState.tournamentContext) || null;
    const p1 = players.find(p => p.role === 'P1') || (ctx && ctx.p1Data) || null;
    const p2 = players.find(p => p.role === 'P2') || (ctx && ctx.p2Data) || null;
    const p1Key = (p1 && kitsCatalog && kitsCatalog.isValidKitKey(p1.kitKey)) ? p1.kitKey : null;
    const p2Key = (p2 && kitsCatalog && kitsCatalog.isValidKitKey(p2.kitKey)) ? p2.kitKey : null;

    if (p1Key && p2Key && p1Key !== p2Key) {
      matchKits = { P1: p1Key, P2: p2Key };
    } else if (p1Key) {
      const p1Fam = [kitsCatalog.TEAM_KITS[p1Key].colorFamily];
      matchKits = { P1: p1Key, P2: kitsCatalog.pickDistinctKit([p1Key], p1Fam) };
    } else if (p2Key) {
      const p2Fam = [kitsCatalog.TEAM_KITS[p2Key].colorFamily];
      matchKits = { P1: kitsCatalog.pickDistinctKit([p2Key], p2Fam), P2: p2Key };
    } else if (!matchKits.P1 || !matchKits.P2 || matchKits.P1 === matchKits.P2) {
      const [k1, k2] = kitsCatalog ? kitsCatalog.pickRandomKitPair() : ['carbayon', 'naranja'];
      matchKits = { P1: k1, P2: k2 };
    }
  }

  function resetGameScreenForNewMatch(roomState = null, tournamentContext = null) {
    clearGameOverModalTimer();
    stopClientTurnTimer();
    resetTurnDecisionVanish();

    if (animator && typeof animator.cancel === 'function') {
      animator.setPerspective('shooter');
      animator.cancel();
    }
    if (goalGrid) {
      goalGrid.clearSelection();
      goalGrid.disable();
    }

    if (turnTimerSecondsEl) turnTimerSecondsEl.textContent = '12';
    if (turnTimerBadge) turnTimerBadge.classList.remove('timer-urgent');
    if (turnTimerBarFill) {
      turnTimerBarFill.style.transition = 'none';
      turnTimerBarFill.style.width = '100%';
      turnTimerBarFill.classList.remove('bar-warn', 'bar-danger');
      turnTimerBarFill.classList.add('bar-ok');
    }

    isResolvingTurn = false;
    hasConfirmedChoice = false;
    mySelectedCell = null;
    currentShooterRole = 'P1';
    currentKeeperRole = 'P2';
    lastScores = { P1: 0, P2: 0 };
    lastHistory = { P1: [], P2: [] };
    lastGameOverData = null;
    pendingRematchVotes = [];
    matchZoneStats = createEmptyZoneStats();

    if (gameOverModal) gameOverModal.classList.add('hidden');
    if (gameOverScores) gameOverScores.innerHTML = '';
    if (gameOverHeatmap) gameOverHeatmap.innerHTML = '';

    const ctx = tournamentContext || (roomState && roomState.tournamentContext) || null;
    const players = (roomState && Array.isArray(roomState.players)) ? roomState.players : [];
    const p1 = players.find(p => p.role === 'P1') || (ctx && ctx.p1Data) || null;
    const p2 = players.find(p => p.role === 'P2') || (ctx && ctx.p2Data) || null;
    const p1Name = (p1 && p1.name) ? p1.name : 'Jugador 1';
    const p2Name = (p2 && p2.name) ? p2.name : 'Jugador 2';
    playerNames = { P1: p1Name, P2: p2Name };

    if (roomState && roomState.penaltiesPerPlayer !== undefined) {
      currentPenaltiesPerPlayer = roomState.penaltiesPerPlayer;
    }

    if (roomState || ctx) {
      syncMatchKitsFromRoomState(roomState, ctx);
    }

    const p1Label = (myRole === 'P1') ? `${p1Name} (Tú)` : p1Name;
    const p2Label = (myRole === 'P2') ? `${p2Name} (Tú)` : p2Name;
    scoreboard.updatePlayerNames(p1Label, p2Label);
    scoreboard.render({
      scores: { P1: 0, P2: 0 },
      history: { P1: [], P2: [] },
      currentTurnIndex: 0,
      shooterRole: 'P1',
      keeperRole: 'P2',
      isSuddenDeath: false,
      suddenDeathRound: 0,
      penaltiesPerPlayer: currentPenaltiesPerPlayer,
      myRole,
      showActiveDot: false,
      isAsyncChallenge: false
    });

    updateActiveKeeperAppearance('P2');
    updateActiveShooterAppearance('P1');

    if (h2hCounterBadge) {
      h2hCounterBadge.innerHTML = `⚔️ H2H: <strong>${escapeHtml(p1Name)} 0</strong> - <strong>0 ${escapeHtml(p2Name)}</strong>`;
    }
    if (kingQueueBadge) {
      kingQueueBadge.classList.add('hidden');
    }

    const turnRoleCartel = document.getElementById('turn-role-cartel');
    if (turnRoleCartel) {
      turnRoleCartel.className = 'turn-role-cartel role-spectator';
      turnRoleCartel.innerHTML = '<span class="cartel-icon">⏳</span><span class="cartel-text">ESPERANDO AL RIVAL...</span>';
    }
    if (roleInstructions) {
      roleInstructions.innerHTML = '';
      roleInstructions.classList.add('hidden');
    }
    if (myStatusBadge) {
      myStatusBadge.className = 'status-badge ready';
      myStatusBadge.innerHTML = '✅ En el campo';
    }
    if (rivalStatusBadge) {
      rivalStatusBadge.className = 'status-badge waiting';
      rivalStatusBadge.innerHTML = '⏳ Esperando rival...';
    }
    if (selectedZoneLabel) {
      selectedZoneLabel.textContent = 'Esperando a que comience el partido...';
    }
    const rivalName = (myRole === 'P1') ? p2Name : (myRole === 'P2' ? p1Name : 'tu rival');
    setCommentatorText(`🎙️ ¡Ya estás sobre el césped! Esperando a que ${rivalName} entre para iniciar la eliminatoria...`, 'normal');
  }

  function applyMiniJerseyBadge(el, kit) {
    if (!el || !kit) return;
    el.style.setProperty('--mini-pattern', kit.jerseyPattern);
    el.style.setProperty('--mini-sleeves', kit.sleeves);
    el.style.setProperty('--mini-accent', kit.accent);
    el.setAttribute('title', `Camiseta: ${kit.name}`);
    if (!el.querySelector('.kit-mini-collar')) {
      const collar = document.createElement('span');
      collar.className = 'kit-mini-collar';
      el.appendChild(collar);
    }
  }

  function updateScoreboardKitVisuals() {
    const p1Kit = getKitForRole('P1');
    const p2Kit = getKitForRole('P2');

    applyMiniJerseyBadge(document.getElementById('p1-kit-badge'), p1Kit);
    applyMiniJerseyBadge(document.getElementById('p2-kit-badge'), p2Kit);

    const p1ScoreBox = document.querySelector('.team-p1 .team-score');
    const p2ScoreBox = document.querySelector('.team-p2 .team-score');
    if (p1ScoreBox) {
      p1ScoreBox.style.background = p1Kit.scoreBg;
      p1ScoreBox.style.color = p1Kit.scoreColor;
    }
    if (p2ScoreBox) {
      p2ScoreBox.style.background = p2Kit.scoreBg;
      p2ScoreBox.style.color = p2Kit.scoreColor;
    }
  }

  function updateActiveKeeperAppearance(keeperRole = currentKeeperRole) {
    const keeperEl = document.getElementById('animated-keeper');
    if (!keeperEl) return;

    const activeKit = getKitForRole(keeperRole === 'P2' ? 'P2' : 'P1');
    keeperEl.style.setProperty('--keeper-primary', activeKit.primary);
    keeperEl.style.setProperty('--keeper-secondary', activeKit.secondary);
    keeperEl.style.setProperty('--keeper-sleeves', activeKit.sleeves);
    keeperEl.style.setProperty('--keeper-accent', activeKit.accent);
    keeperEl.style.setProperty('--keeper-shorts', activeKit.shorts);
    keeperEl.style.setProperty('--keeper-sock-top', activeKit.sockTop);
    keeperEl.style.setProperty('--keeper-sock-main', activeKit.sockMain);
    keeperEl.style.setProperty('--keeper-pattern', activeKit.jerseyPattern);

    const povGlovesEl = document.getElementById('keeper-pov-gloves');
    if (povGlovesEl) {
      povGlovesEl.style.setProperty('--keeper-accent', activeKit.accent);
    }

    updateScoreboardKitVisuals();
  }

  function updateActiveShooterAppearance(shooterRole = currentShooterRole) {
    const shooterEl = document.getElementById('animated-shooter');
    if (!shooterEl) return;

    const activeKit = getKitForRole(shooterRole === 'P2' ? 'P2' : 'P1');
    shooterEl.style.setProperty('--shooter-primary', activeKit.primary);
    shooterEl.style.setProperty('--shooter-secondary', activeKit.secondary);
    shooterEl.style.setProperty('--shooter-sleeves', activeKit.sleeves);
    shooterEl.style.setProperty('--shooter-accent', activeKit.accent);
    shooterEl.style.setProperty('--shooter-shorts', activeKit.shorts);
    shooterEl.style.setProperty('--shooter-sock-top', activeKit.sockTop);
    shooterEl.style.setProperty('--shooter-sock-main', activeKit.sockMain);
    shooterEl.style.setProperty('--shooter-pattern', activeKit.jerseyPattern);
  }

  updateActiveKeeperAppearance(currentKeeperRole);
  updateActiveShooterAppearance(currentShooterRole);

  const themeSelect = document.getElementById('theme-select');
  const VALID_THEMES = ['pcfutbol', 'sensible', 'claro', 'oscuro', 'oficina'];
  const rawSavedTheme = localStorage.getItem('penaltazo_theme');
  const savedTheme = VALID_THEMES.includes(rawSavedTheme) ? rawSavedTheme : 'pcfutbol';
  if (rawSavedTheme && !VALID_THEMES.includes(rawSavedTheme)) {
    localStorage.removeItem('penaltazo_theme');
  }
  document.body.setAttribute('data-theme', savedTheme);
  if (themeSelect) {
    themeSelect.value = savedTheme;
    themeSelect.addEventListener('change', () => {
      const selectedTheme = VALID_THEMES.includes(themeSelect.value) ? themeSelect.value : 'pcfutbol';
      document.body.setAttribute('data-theme', selectedTheme);
      localStorage.setItem('penaltazo_theme', selectedTheme);
      themeSelect.blur();
    });
  }

  if (window.soundEngine) {
    const isMuted = window.soundEngine.isMuted();
    soundToggleBtn.innerHTML = isMuted ? '🔇' : '🔊';
    soundToggleBtn.setAttribute('title', isMuted ? 'Sonido desactivado' : 'Sonido activado');
  }

  soundToggleBtn.addEventListener('click', () => {
    const isMuted = window.soundEngine.toggleMute();
    soundToggleBtn.innerHTML = isMuted ? '🔇' : '🔊';
    soundToggleBtn.setAttribute('title', isMuted ? 'Sonido desactivado' : 'Sonido activado');
  });

  // --- EVENTOS DEL LOBBY PRINCIPAL ---
  function getSelectedLobbyPenalties() {
    const el = document.querySelector('input[name="lobby-penalties"]:checked');
    return el ? parseInt(el.value, 10) : 5;
  }

  createRoomBtn.addEventListener('click', () => {
    const name = requireValidPlayerName();
    if (!name) return;
    isInTournament = false;
    const penaltiesPerPlayer = getSelectedLobbyPenalties();
    network.initMultiplayer();
    network.joinRoom(null, name, penaltiesPerPlayer);
  });

  // Abrir modal de creación de torneo
  openTourneyModalBtn.addEventListener('click', () => {
    const name = requireValidPlayerName();
    if (!name) return;
    tourneyCreateModal.classList.remove('hidden');
  });

  cancelCreateTourneyBtn.addEventListener('click', () => {
    tourneyCreateModal.classList.add('hidden');
  });

  confirmCreateTourneyBtn.addEventListener('click', () => {
    const playerName = requireValidPlayerName();
    if (!playerName) {
      tourneyCreateModal.classList.add('hidden');
      return;
    }
    const tourneyName = tourneyNameInput.value.trim() || 'Copa Penaltazo';
    const selectedSizeEl = document.querySelector('input[name="tourney-size"]:checked');
    const size = selectedSizeEl ? parseInt(selectedSizeEl.value, 10) : 8;
    const selectedPenaltiesEl = document.querySelector('input[name="tourney-penalties"]:checked');
    const penaltiesPerPlayer = selectedPenaltiesEl ? parseInt(selectedPenaltiesEl.value, 10) : 5;

    tourneyCreateModal.classList.add('hidden');
    isInTournament = true;

    network.createTournament(size, tourneyName, playerName, penaltiesPerPlayer);
  });

  joinRoomBtn.addEventListener('click', () => {
    const name = requireValidPlayerName();
    if (!name) return;

    const code = joinRoomInput.value.trim().toUpperCase();
    if (!code) {
      showToast('⚠️ Introduce un código de sala o torneo.');
      joinRoomInput.focus();
      return;
    }

    if (code.startsWith('COPA-')) {
      // Unirse a un torneo
      isInTournament = true;
      sessionStorage.setItem('penaltazo_active_tournament', code);
      network.joinTournament(code, name);
    } else {
      // Unirse a una sala 1v1
      isInTournament = false;
      network.initMultiplayer();
      network.joinRoom(code, name, getSelectedLobbyPenalties());
    }
  });

  playAiBtn.addEventListener('click', () => {
    isInTournament = false;
    activeTournament = null;
    const raw = playerNameInput.value.trim();
    const name = !isDefaultOrEmptyName(raw) ? raw : 'Jugador 1';
    const penaltiesPerPlayer = getSelectedLobbyPenalties();
    network.initAIMode('SOLO-CPU', name, penaltiesPerPlayer);
  });

  // --- FLUJO DE GRABACIÓN DEL MODO ASÍNCRONO («DESAFÍO POR ENLACE») ---
  const ASYNC_ZONE_SHORT_NAMES = [
    '↖️ Escuadra Izq.',
    '⬆️ Arriba Centro',
    '↗️ Escuadra Der.',
    '↙️ Raso Izq.',
    '⬇️ Raso Centro',
    '↘️ Raso Der.'
  ];

  function prepareAsyncRecordStep(stepNumber) {
    resetTurnDecisionVanish();
    isResolvingTurn = false;
    hasConfirmedChoice = false;
    mySelectedCell = null;
    const isShooterStep = (stepNumber % 2 === 1);
    const roundNumber = Math.floor((stepNumber - 1) / 2) + 1;

    currentShooterRole = isShooterStep ? 'P1' : 'P2';
    currentKeeperRole = isShooterStep ? 'P2' : 'P1';
    animator.resetPositions();
    goalGrid.clearSelection();

    const turnRoleCartel = document.getElementById('turn-role-cartel');

    if (isShooterStep) {
      goalGrid.enable('shooter');
      updateActiveKeeperAppearance('P2');
      if (turnRoleCartel) {
        turnRoleCartel.className = 'turn-role-cartel role-shoot';
        turnRoleCartel.innerHTML = '<span class="cartel-icon">⚽</span><span class="cartel-text">¡TE TOCA DISPARAR!</span>';
      }
      roleInstructions.innerHTML = '';
      roleInstructions.classList.add('hidden');
      myStatusBadge.className = 'status-badge waiting';
      myStatusBadge.innerHTML = `⚽ Disparo #${roundNumber}`;
      selectedZoneLabel.textContent = `Ronda ${roundNumber} (Tiro ${roundNumber}/5): haz clic donde quieras disparar`;
      setCommentatorText(`🎯 Grabando tanda: Ronda ${roundNumber} de 5 (Tu Tiro). ¡Elige dónde vas a clavar el balón!`);
    } else {
      goalGrid.enable('keeper');
      updateActiveKeeperAppearance('P1');
      if (turnRoleCartel) {
        turnRoleCartel.className = 'turn-role-cartel role-save';
        turnRoleCartel.innerHTML = '<span class="cartel-icon">🧤</span><span class="cartel-text">¡TE TOCA PARAR!</span>';
      }
      roleInstructions.innerHTML = '';
      roleInstructions.classList.add('hidden');
      myStatusBadge.className = 'status-badge waiting';
      myStatusBadge.innerHTML = `🧤 Parada #${roundNumber}`;
      selectedZoneLabel.textContent = `Ronda ${roundNumber} (Parada ${roundNumber}/5): haz clic hacia dónde lanzarte a parar`;
      setCommentatorText(`🧤 Grabando tanda: Ronda ${roundNumber} de 5 (Tu Parada). ¡Elige dónde vas a volar para pararlo!`, 'save');
    }

    rivalStatusBadge.className = 'status-badge ready';
    rivalStatusBadge.innerHTML = `🔗 En enlace`;
  }

  function startAsyncRecordingFlow(explicitName = null) {
    const name = explicitName || requireValidPlayerName();
    if (!name) return;

    network.cancelPendingTimers();
    isInTournament = false;
    activeTournament = null;
    activeMatchRoomId = null;
    myRole = 'P1';
    const [k1, k2] = kitsCatalog ? kitsCatalog.pickRandomKitPair() : ['carbayon', 'naranja'];
    matchKits = { P1: k1, P2: k2 };
    resetGameScreenForNewMatch();

    gameOverModal.classList.add('hidden');
    if (asyncShareModal) asyncShareModal.classList.add('hidden');
    if (roomShareModal) roomShareModal.classList.add('hidden');

    network.initAsyncRecordMode(name);
  }

  if (startAsyncChallengeBtn) {
    startAsyncChallengeBtn.addEventListener('click', () => {
      startAsyncRecordingFlow();
    });
  }

  if (revengeAsyncBtn) {
    revengeAsyncBtn.addEventListener('click', () => {
      const currentName = (!isDefaultOrEmptyName(playerNameInput.value) ? playerNameInput.value.trim() : playerNames.P2 || playerNames.P1) || 'Retador';
      startAsyncRecordingFlow(currentName);
    });
  }

  network.on('async_record_started', ({ playerName }) => {
    stopClientTurnTimer();
    resetTurnDecisionVanish();
    if (turnTimerBadge) turnTimerBadge.classList.add('hidden');
    if (turnTimerBarTrack) turnTimerBarTrack.classList.add('hidden');

    showScreen(gameScreen);
    headerRoomBadge.textContent = 'Modo Asíncrono: Grabando Tanda (5 Tiros y 5 Paradas)';
    headerRoomBadge.classList.remove('hidden');

    playerNames.P1 = playerName;
    playerNames.P2 = 'Tu Colega';
    scoreboard.updatePlayerNames(`${playerName} (Tus Tiros)`, '🧤 Tus Paradas');
    updateActiveKeeperAppearance('P2');
    updateScoreboardKitVisuals();

    if (h2hCounterBadge) {
      h2hCounterBadge.innerHTML = '⚔️ <strong>Modo Desafío Asíncrono</strong> • Graba tus 5 tiros y tus 5 paradas';
    }
    if (kingQueueBadge) kingQueueBadge.classList.add('hidden');

    scoreboard.render({
      scores: { P1: 0, P2: 0 },
      history: { P1: [], P2: [] },
      currentTurnIndex: 0,
      shooterRole: 'P1',
      keeperRole: 'P2',
      isSuddenDeath: false,
      suddenDeathRound: 0,
      penaltiesPerPlayer: 5,
      myRole: 'P1',
      showActiveDot: true,
      isAsyncChallenge: true,
      isAsyncRecording: true
    });

    prepareAsyncRecordStep(1);
  });

  network.on('async_step_recorded', ({ stepNumber, totalSteps, role, round, row, col, cellIndex, recordedShots, recordedDives, isComplete }) => {
    isResolvingTurn = true;
    goalGrid.disable();

    if (role === 'shooter') {
      if (window.soundEngine) window.soundEngine.playKick();
      myStatusBadge.className = 'status-badge ready';
      myStatusBadge.innerHTML = `✅ Tiro #${round}`;
    } else {
      if (animator && typeof animator.previewKeeperDive === 'function') {
        animator.previewKeeperDive(row, col);
      }
      if (window.soundEngine) window.soundEngine.playSave();
      myStatusBadge.className = 'status-badge ready';
      myStatusBadge.innerHTML = `✅ Parada #${round}`;
    }

    const recordedHistoryP1 = recordedShots.map((idx, i) => ({
      turnIndex: i * 2,
      attempt: i + 1,
      isGoal: true,
      isOut: false,
      isPost: false
    }));

    const recordedHistoryP2 = recordedDives.map((idx, i) => ({
      turnIndex: i * 2 + 1,
      attempt: i + 1,
      isGoal: true,
      isOut: false,
      isPost: false
    }));

    scoreboard.render({
      scores: { P1: recordedShots.length, P2: recordedDives.length },
      history: { P1: recordedHistoryP1, P2: recordedHistoryP2 },
      currentTurnIndex: stepNumber,
      shooterRole: role === 'shooter' ? 'P2' : 'P1',
      keeperRole: role === 'shooter' ? 'P1' : 'P2',
      isSuddenDeath: false,
      suddenDeathRound: 0,
      penaltiesPerPlayer: 5,
      myRole: 'P1',
      showActiveDot: !isComplete,
      isAsyncChallenge: true,
      isAsyncRecording: true
    });

    if (!isComplete) {
      setTimeout(() => {
        prepareAsyncRecordStep(stepNumber + 1);
      }, role === 'keeper' ? 580 : 460);
    } else {
      setCommentatorText('🔒 ¡Tanda completa (5 tiros y 5 paradas) grabada con éxito! Generando tu enlace...', 'goal');
      setTimeout(() => {
        openAsyncChallengeShareModal(network.playerName, recordedShots, recordedDives);
      }, 550);
    }
  });

  function openAsyncChallengeShareModal(challengerName, recordedShots, recordedDives) {
    const token = encodeAsyncChallengePayload({
      p: challengerName,
      s: recordedShots,
      d: recordedDives,
      k: matchKits.P1
    });

    let baseUrl = window.location.origin;
    if ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && serverLocalIps.length > 0) {
      const port = serverPort || window.location.port;
      baseUrl = `http://${serverLocalIps[0]}${port ? `:${port}` : ''}`;
    }
    const challengeUrl = `${baseUrl}/?desafio=${encodeURIComponent(token)}`;

    if (asyncRecordedSummary) {
      const shotsHtml = recordedShots
        .map((idx, i) => `<span class="async-dive-pill pill-shot"><strong>Tiro #${i + 1}:</strong> ${ASYNC_ZONE_SHORT_NAMES[idx] || 'Centro'}</span>`)
        .join('');
      const divesHtml = recordedDives
        .map((idx, i) => `<span class="async-dive-pill pill-dive"><strong>Parada #${i + 1}:</strong> ${ASYNC_ZONE_SHORT_NAMES[idx] || 'Centro'}</span>`)
        .join('');

      asyncRecordedSummary.innerHTML = `
        <div class="async-summary-label">⚽ Tus 5 tiros como lanzador:</div>
        <div class="async-dive-pills-row">${shotsHtml}</div>
        <div class="async-summary-label" style="margin-top: 0.6rem;">🧤 Tus 5 paradas como portero:</div>
        <div class="async-dive-pills-row">${divesHtml}</div>
      `;
    }

    if (asyncChallengeUrlInput) {
      asyncChallengeUrlInput.value = challengeUrl;
    }

    const challengeText =
      `⚔️ *¡DESAFÍO DE PENALTIS EN ¡PENALTAZO!* ⚽🧤\n` +
      `He grabado mi tanda completa (5 tiros y 5 paradas).\n` +
      `🎯 ¿Aceptas el reto de disputar la tanda de penaltis contra mí? 👉 ${challengeUrl}`;

    if (asyncSendWhatsappBtn) {
      asyncSendWhatsappBtn.onclick = () => {
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(challengeText)}`, '_blank', 'noopener,noreferrer');
      };
    }

    if (asyncSendTelegramBtn) {
      asyncSendTelegramBtn.onclick = () => {
        const tgText = `⚔️ ¡DESAFÍO DE PENALTIS EN ¡PENALTAZO! ⚽🧤\nHe grabado mi tanda completa (5 tiros y 5 paradas). ¿Aceptas el reto?`;
        window.open(`https://t.me/share/url?url=${encodeURIComponent(challengeUrl)}&text=${encodeURIComponent(tgText)}`, '_blank', 'noopener,noreferrer');
      };
    }

    if (asyncSendSmsBtn) {
      asyncSendSmsBtn.onclick = () => {
        const smsBody = `⚔️ ¡DESAFÍO EN ¡PENALTAZO! He grabado mi tanda completa (5 tiros y 5 paradas). ¿Aceptas el reto? Juega aquí: ${challengeUrl}`;
        window.location.href = `sms:?&body=${encodeURIComponent(smsBody)}`;
      };
    }

    if (asyncCopyUrlBtn) {
      asyncCopyUrlBtn.onclick = () => {
        copyTextWithFallback(challengeUrl, '📋 ¡Enlace del desafío copiado al portapapeles!');
      };
    }

    if (asyncShareModal) {
      asyncShareModal.classList.remove('hidden');
    }
  }

  if (asyncBackLobbyBtn) {
    asyncBackLobbyBtn.addEventListener('click', () => {
      window.location.href = window.location.pathname;
    });
  }

  // Salir de torneo al menú
  if (tourneyLeaveBtn) {
    tourneyLeaveBtn.addEventListener('click', () => {
      if (confirm('¿Seguro que deseas abandonar la sala del torneo?')) {
        sessionStorage.removeItem('penaltazo_active_tournament');
        if (activeTournament) {
          network.leaveTournament(activeTournament.id);
        }
        isInTournament = false;
        activeTournament = null;
        window.location.href = window.location.pathname;
      }
    });
  }
  if (bracketBackMenuBtn) {
    bracketBackMenuBtn.addEventListener('click', () => {
      if (confirm('¿Seguro que deseas salir al menú principal? Podrás volver si el torneo sigue en marcha.')) {
        window.location.href = window.location.pathname;
      }
    });
  }

  // --- SALA DE ESPERA 1v1 ---
  function setupWaitingRoom(roomId) {
    showScreen(waitingScreen);
    waitingRoomCode.textContent = roomId;
    headerRoomBadge.textContent = `Sala: ${roomId}`;
    headerRoomBadge.classList.remove('hidden');

    let baseUrl = window.location.origin;
    let shareUrl = `${baseUrl}/?room=${encodeURIComponent(roomId)}`;
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      if (serverLocalIps.length > 0) {
        const port = serverPort || window.location.port;
        shareUrl = `http://${serverLocalIps[0]}${port ? `:${port}` : ''}/?room=${encodeURIComponent(roomId)}`;
      }
    }

    shareLinkInput.value = shareUrl;

    const shareText = `⚽ ¡Te reto a una tanda de penaltis en ¡PENALTAZO! (Sala ${roomId})! Entra aquí para jugar contra mí:`;
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);
    const encodedFull = encodeURIComponent(`${shareText} ${shareUrl}`);

    if (shareWhatsappBtn) {
      shareWhatsappBtn.href = `https://api.whatsapp.com/send?text=${encodedFull}`;
    }
    if (shareTelegramBtn) {
      shareTelegramBtn.href = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
    }
    if (shareSmsBtn) {
      shareSmsBtn.onclick = () => {
        window.location.href = `sms:?&body=${encodedFull}`;
      };
    }
    if (shareTwitterBtn) {
      shareTwitterBtn.href = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
    }
    if (shareEmailBtn) {
      const subject = encodeURIComponent(`⚽ ¡Reto de penaltis en ¡PENALTAZO! (Sala ${roomId})`);
      shareEmailBtn.href = `mailto:?subject=${subject}&body=${encodedFull}`;
    }
    if (shareNativeBtn) {
      shareNativeBtn.onclick = async () => {
        if (navigator.share) {
          try {
            await navigator.share({
              title: '¡PENALTAZO! - Duelo de Penaltis',
              text: shareText,
              url: shareUrl
            });
          } catch (err) {
            // Cancelado por el usuario
          }
        } else {
          navigator.clipboard.writeText(`${shareText} ${shareUrl}`).then(() => {
            showToast('¡Invitación copiada al portapapeles!');
          });
        }
      };
    }

    if (localIpsContainer && serverLocalIps.length > 0) {
      localIpsContainer.innerHTML = `
        <span class="wifi-hint">Para jugar desde tu móvil en la misma Wi-Fi:</span>
        <code class="ip-code">${escapeHtml(shareUrl)}</code>
      `;
    }
  }

  // Pop-up modal para invitar oponente (Duelo 1v1)
  if (openShareModalBtn && roomShareModal) {
    openShareModalBtn.addEventListener('click', () => {
      roomShareModal.classList.remove('hidden');
    });
  }

  if (closeShareModalBtn && roomShareModal) {
    closeShareModalBtn.addEventListener('click', () => {
      roomShareModal.classList.add('hidden');
    });
  }

  if (roomShareModal) {
    roomShareModal.addEventListener('click', (e) => {
      if (e.target === roomShareModal) {
        roomShareModal.classList.add('hidden');
      }
    });
  }

  copyLinkBtn.addEventListener('click', () => {
    shareLinkInput.select();
    navigator.clipboard.writeText(shareLinkInput.value).then(() => {
      showToast('¡Enlace de invitación copiado al portapapeles!');
    }).catch(() => {
      document.execCommand('copy');
      showToast('¡Enlace copiado!');
    });
  });

  function showToast(msg) {
    copyToast.textContent = msg;
    copyToast.classList.add('visible');
    if (window._penaltazoToastTimer) {
      clearTimeout(window._penaltazoToastTimer);
    }
    window._penaltazoToastTimer = setTimeout(() => {
      copyToast.classList.remove('visible');
      window._penaltazoToastTimer = null;
    }, 3000);
  }

  // --- EVENTOS DEL SISTEMA DE TORNEOS ---
  network.on('tournament_joined', ({ tournament, myId, myClientId, isHost }) => {
    isInTournament = true;
    activeTournament = tournament;
    myUserId = myId;
    sessionStorage.setItem('penaltazo_active_tournament', tournament.id);

    headerRoomBadge.textContent = `Torneo: ${tournament.id}`;
    headerRoomBadge.classList.remove('hidden');

    // Si el usuario ya está disputando un partido del torneo en pantalla de juego, sincronizar datos sin sacarlo al cuadro
    if (network.activeTournamentMatch && (gameScreen && !gameScreen.classList.contains('hidden'))) {
      tournamentView.setTournamentData(tournament, myId, isHost, network.clientId, getCurrentPlayerName());
      return;
    }

    if (tournament.status === 'lobby') {
      showScreen(tournamentLobbyScreen);
      tournamentView.renderLobby(tournament, myId, isHost, network.clientId, getCurrentPlayerName());
    } else {
      showScreen(tournamentBracketScreen);
      tournamentView.renderBracket(tournament, myId, network.clientId, getCurrentPlayerName());
    }
  });

  network.on('tournament_updated', (tournament) => {
    activeTournament = tournament;
    if (tournament.status === 'lobby') {
      tournamentView.renderLobby(tournament, myUserId, undefined, network.clientId, getCurrentPlayerName());
    } else {
      const inGame = gameScreen && !gameScreen.classList.contains('hidden');
      if (!inGame) {
        tournamentView.renderBracket(tournament, myUserId, network.clientId, getCurrentPlayerName());
      }
    }
  });

  network.on('tournament_started', (tournament) => {
    activeTournament = tournament;
    if (tournamentView && tournamentView.shareModal) {
      tournamentView.shareModal.classList.add('hidden');
    }
    showScreen(tournamentBracketScreen);
    tournamentView.renderBracket(tournament, myUserId, network.clientId, getCurrentPlayerName());
    showToast(
      tournament && tournament.autoStarted
        ? '🏆 ¡Plazas completas! El torneo ha comenzado automáticamente.'
        : '⚽ ¡El torneo ha comenzado! Revisa tu emparejamiento.'
    );
  });

  network.on('tournament_match_finished', ({ tournament, matchId, winner, scores, tournamentCompleted }) => {
    activeTournament = tournament;
    const inGame = gameScreen && !gameScreen.classList.contains('hidden');
    if (!inGame) {
      tournamentView.renderBracket(tournament, myUserId, network.clientId, getCurrentPlayerName());
    }
  });

  network.on('tournament_notice', ({ message }) => {
    if (message) showToast(message);
  });

  network.on('tournament_error', ({ message }) => {
    if (tournamentView && tournamentView.startBtn) {
      tournamentView.startBtn.removeAttribute('disabled');
      tournamentView.startBtn.innerHTML = `
        <span class="btn-icon">⚡</span>
        <span class="btn-text">¡Empezar Torneo Ahora! (Rellenar huecos con IA)</span>
      `;
    }
    alert(message || 'Error en el torneo');
  });

  // --- COMENTARISTA ESTILO CARRUSEL / PC FÚTBOL ---
  const CARRUSEL_INTRO_LINES = [
    '¡Ojo que toma carrerilla! Silencio sepulcral en la grada...',
    '¡Duelo psicológico en el área! ¿Asegurará al centro o buscará la escuadra?',
    '¡El portero se mueve sobre la línea de cal intentando poner nervioso al lanzador!',
    '¡Tensión máxima desde los once metros! Nadie quiere parpadear en el estadio.',
    '¡Atención a la mirada del delantero! En breves segundos saldremos de dudas...'
  ];

  function setCommentatorText(text, mood = 'normal') {
    if (!commentatorTextEl) return;
    commentatorTextEl.textContent = text;
    const ticker = document.getElementById('commentator-ticker');
    if (ticker) {
      ticker.setAttribute('data-mood', mood);
    }
  }

  // --- RELOJ DE POSESIÓN / TIEMPO LÍMITE DE TURNO (12 SEGUNDOS) ---
  let clientTurnInterval = null;
  let clientSecondsLeft = 12;
  const turnTimerBarTrack = document.getElementById('turn-timer-bar-track');
  const turnTimerBarFill = document.getElementById('turn-timer-bar-fill');

  function updateTurnTimerBarState(secondsLeft, limitSeconds = 12) {
    if (!turnTimerBarFill) return;
    turnTimerBarFill.classList.remove('bar-ok', 'bar-warn', 'bar-danger');
    if (secondsLeft <= 4) {
      turnTimerBarFill.classList.add('bar-danger');
    } else if (secondsLeft <= 7) {
      turnTimerBarFill.classList.add('bar-warn');
    } else {
      turnTimerBarFill.classList.add('bar-ok');
    }
    if (turnTimerBarTrack) {
      turnTimerBarTrack.setAttribute('aria-valuemax', String(limitSeconds));
      turnTimerBarTrack.setAttribute('aria-valuenow', String(Math.max(0, secondsLeft)));
    }
  }

  function stopClientTurnTimer() {
    if (clientTurnInterval) {
      clearInterval(clientTurnInterval);
      clientTurnInterval = null;
    }
    if (turnTimerBadge) {
      turnTimerBadge.classList.remove('timer-urgent');
    }
    if (turnTimerBarFill && turnTimerBarTrack) {
      // Congelar la barra exactamente en el ancho actual cuando se resuelve el turno
      const trackWidth = turnTimerBarTrack.getBoundingClientRect().width;
      const fillWidth = turnTimerBarFill.getBoundingClientRect().width;
      const currentPct = trackWidth > 0 ? Math.max(0, Math.min(100, (fillWidth / trackWidth) * 100)) : 0;
      turnTimerBarFill.style.transition = 'none';
      turnTimerBarFill.style.width = `${currentPct.toFixed(1)}%`;
      turnTimerBarFill.classList.remove('bar-danger');
    }
  }

  function startClientTurnTimer(limitSeconds = 12) {
    stopClientTurnTimer();
    clientSecondsLeft = limitSeconds;
    if (turnTimerSecondsEl) turnTimerSecondsEl.textContent = String(clientSecondsLeft);

    if (turnTimerBarFill) {
      // Reiniciar al 100% instantáneamente y arrancar la transición lineal hacia el siguiente segundo
      turnTimerBarFill.style.transition = 'none';
      turnTimerBarFill.style.width = '100%';
      updateTurnTimerBarState(clientSecondsLeft, limitSeconds);
      void turnTimerBarFill.offsetWidth; // Forzar reflow para aplicar el 100% inicial
      turnTimerBarFill.style.transition = 'width 1s linear, background 0.25s ease';
      const nextPct = Math.max(0, ((clientSecondsLeft - 1) / limitSeconds) * 100);
      turnTimerBarFill.style.width = `${nextPct.toFixed(2)}%`;
    }

    clientTurnInterval = setInterval(() => {
      if (isResolvingTurn) {
        stopClientTurnTimer();
        return;
      }
      clientSecondsLeft = Math.max(0, clientSecondsLeft - 1);
      if (turnTimerSecondsEl) turnTimerSecondsEl.textContent = String(clientSecondsLeft);
      updateTurnTimerBarState(clientSecondsLeft, limitSeconds);

      if (turnTimerBarFill) {
        // Animar hacia el siguiente segundo para que el vaciado sea 100% continuo
        const targetAfterNextSec = Math.max(0, ((clientSecondsLeft - 1) / limitSeconds) * 100);
        turnTimerBarFill.style.width = clientSecondsLeft <= 0 ? '0%' : `${targetAfterNextSec.toFixed(2)}%`;
      }

      if (clientSecondsLeft <= 4 && clientSecondsLeft > 0) {
        if (turnTimerBadge) turnTimerBadge.classList.add('timer-urgent');
        if (clientSecondsLeft === 4 && !hasConfirmedChoice && myRole !== 'spectator') {
          setCommentatorText('⏱️ ¡¡Solo quedan 4 segundos en el reloj! ¡El árbitro se lleva el silbato a la boca!!', 'urgent');
        }
      }

      if (clientSecondsLeft <= 0) {
        if (turnTimerBarFill) {
          turnTimerBarFill.style.transition = 'none';
          turnTimerBarFill.style.width = '0%';
        }
        stopClientTurnTimer();
        // Si estamos en modo IA o desafío asíncrono y no hemos elegido en 12 segundos, disparar/tirarse al azar
        if ((network.mode === 'ai' || network.mode === 'async_play') && !hasConfirmedChoice && !isResolvingTurn) {
          const randRow = Math.random() < 0.5 ? 0 : 1;
          const randCol = Math.floor(Math.random() * 3);
          hasConfirmedChoice = true;
          goalGrid.disable();
          myStatusBadge.className = 'status-badge ready';
          myStatusBadge.innerHTML = '⏱️ ¡Tiempo!';
          setCommentatorText('⏱️ ¡Pitido del árbitro por límite de 12 segundos! Decisión automática al azar.', 'urgent');
          network.submitChoice(randRow, randCol);
        }
      }
    }, 1000);
  }

  // --- CONTADOR H2H Y COLA DE MODO "REY DE LA PISTA" ---
  let lastRoomState = null;

  function updateMatchMetaBar(roomState) {
    if (!roomState) return;
    lastRoomState = roomState;

    const p1 = roomState.players ? roomState.players.find(p => p.role === 'P1') : null;
    const p2 = roomState.players ? roomState.players.find(p => p.role === 'P2') : null;
    const p1Label = p1 ? p1.name : playerNames.P1;
    const p2Label = p2 ? p2.name : playerNames.P2;
    const sWins = roomState.seriesWins || { P1: 0, P2: 0 };
    const streak = roomState.kingStreak || 0;

    if (h2hCounterBadge) {
      const streakTxt = streak >= 2 ? ` • 👑 Racha: ${streak}` : '';
      h2hCounterBadge.innerHTML = `⚔️ H2H: <strong>${escapeHtml(p1Label)} ${sWins.P1 || 0}</strong> - <strong>${sWins.P2 || 0} ${escapeHtml(p2Label)}</strong>${streakTxt}`;
    }

    const queue = roomState.challengerQueue || [];
    if (kingQueueBadge) {
      if (queue.length > 0) {
        kingQueueBadge.classList.remove('hidden');
        const queueNames = queue.map(c => escapeHtml(c.name)).join(', ');
        kingQueueBadge.innerHTML = `👑 Rey de la Pista • En cola (${queue.length}): <strong>${queueNames}</strong>`;
      } else {
        kingQueueBadge.classList.add('hidden');
      }
    }
  }

  network.on('turn_timeout_auto', (data) => {
    if (data && data.roomId && activeMatchRoomId && data.roomId !== activeMatchRoomId) return;
    setCommentatorText('⏱️ ¡El árbitro hace sonar el silbato! Tiempo de 12 segundos agotado y decisión obligada al azar.', 'urgent');
    showToast('⏱️ ¡12 segundos agotados! Elección automática al azar.');
  });

  network.on('role_swapped', ({ myNewRole, newChallengerName, roomState }) => {
    myRole = myNewRole;
    if (roomState) {
      syncMatchKitsFromRoomState(roomState);
      updateMatchMetaBar(roomState);
    }
    showToast(`👑 ¡Modo Rey de la Pista! Entra ${newChallengerName} a retar al campeón.`);
    setCommentatorText(`👑 ¡Salta al césped un nuevo retador: ${newChallengerName} busca destronar al Rey de la Pista!`, 'goal');
  });

  // --- ACTUALIZACIÓN DE INTERFAZ DEL JUEGO ---
  function prepareTurn({ turnIndex, shooterRole, keeperRole, isSuddenDeath, suddenDeathRound, penaltiesPerPlayer, roomState }) {
    isResolvingTurn = false;
    hasConfirmedChoice = false;
    mySelectedCell = null;
    currentShooterRole = shooterRole;
    currentKeeperRole = keeperRole;
    if (penaltiesPerPlayer !== undefined) {
      currentPenaltiesPerPlayer = penaltiesPerPlayer;
    } else if (roomState && roomState.penaltiesPerPlayer !== undefined) {
      currentPenaltiesPerPlayer = roomState.penaltiesPerPlayer;
    }
    if (roomState) {
      syncMatchKitsFromRoomState(roomState);
    }

    const amIShooter = (myRole === shooterRole);
    const amIKeeper = (myRole === keeperRole);

    resetTurnDecisionVanish();
    animator.setPerspective('shooter');
    goalGrid.clearSelection();
    updatePitchMarkings();

    const turnRoleCartel = document.getElementById('turn-role-cartel');
    if (amIShooter) {
      goalGrid.enable('shooter');
      if (turnRoleCartel) {
        turnRoleCartel.className = 'turn-role-cartel role-shoot';
        turnRoleCartel.innerHTML = '<span class="cartel-icon">⚽</span><span class="cartel-text">¡TE TOCA DISPARAR!</span>';
      }
      roleInstructions.innerHTML = '';
      roleInstructions.classList.add('hidden');
    } else if (amIKeeper) {
      goalGrid.enable('keeper');
      if (turnRoleCartel) {
        turnRoleCartel.className = 'turn-role-cartel role-save';
        turnRoleCartel.innerHTML = '<span class="cartel-icon">🧤</span><span class="cartel-text">¡TE TOCA PARAR!</span>';
      }
      roleInstructions.innerHTML = '';
      roleInstructions.classList.add('hidden');
    } else {
      goalGrid.disable();
      if (turnRoleCartel) {
        turnRoleCartel.className = 'turn-role-cartel role-spectator';
        turnRoleCartel.innerHTML = '<span class="cartel-icon">👑</span><span class="cartel-text">MODO ESPECTADOR</span>';
      }
      roleInstructions.classList.remove('hidden');
      const queue = (roomState && roomState.challengerQueue) ? roomState.challengerQueue : [];
      const myQueueIndex = queue.findIndex(c => c.clientId === network.clientId);
      const queueHint = myQueueIndex !== -1
        ? `¡Estás en el puesto #${myQueueIndex + 1} de la cola! Jugarás automáticamente contra el ganador.`
        : 'Observando la tanda de penaltis en vivo.';
      roleInstructions.innerHTML = `
        <div class="role-title spectator">👑 MODO REY DE LA PISTA / ESPECTADOR</div>
        <p class="role-desc">${queueHint}</p>
      `;
    }

    myStatusBadge.className = 'status-badge waiting';
    myStatusBadge.innerHTML = '⏳ Tu turno';

    if (network.mode === 'async_play') {
      rivalStatusBadge.className = 'status-badge ready';
      rivalStatusBadge.innerHTML = '🔒 Programada';
    } else {
      rivalStatusBadge.className = 'status-badge waiting';
      rivalStatusBadge.innerHTML = '⏳ Rival...';
    }

    selectedZoneLabel.textContent = 'Elige una de las 6 zonas de la portería';

    if (roomState && roomState.players) {
      const p1 = roomState.players.find(p => p.role === 'P1');
      const p2 = roomState.players.find(p => p.role === 'P2');
      if (p1 && p1.name) playerNames.P1 = p1.name;
      if (p2 && p2.name) playerNames.P2 = p2.name;
      scoreboard.updatePlayerNames(
        p1 ? (p1.role === myRole ? `${p1.name} (Tú)` : p1.name) : 'Jugador 1',
        p2 ? (p2.role === myRole ? `${p2.name} (Tú)` : p2.name) : 'Jugador 2'
      );
    }

    // Actualizar las camisetas aleatorias del portero y del tirador según el turno (sin dorsales)
    updateActiveKeeperAppearance(keeperRole);
    updateActiveShooterAppearance(shooterRole);

    // Actualizar pancartas de ánimo en las gradas del estadio para el jugador actual
    const cheerLeft = document.getElementById('cheer-banner-left');
    const cheerCenter = document.getElementById('cheer-banner-center');
    const cheerRight = document.getElementById('cheer-banner-right');
    const activeMyName = (myRole === 'P1' ? playerNames.P1 : (myRole === 'P2' ? playerNames.P2 : playerNames[shooterRole])) || 'CAMPEÓN';
    const upperName = activeMyName.toUpperCase();

    const shooterChants = [
      `🔥 ¡CHUTA A GOL, ${upperName}! 🔥`,
      `⚽ ¡${upperName} NUNCA FALLA! ⚽`,
      `🚀 ¡RÓMPELA, ${upperName}! 🚀`,
      `🏆 ¡A LA ESCUADRA, ${upperName}! 🏆`
    ];
    const keeperChants = [
      `🧤 ¡PÁRALO, ${upperName}, ERES UN MURO! 🧤`,
      `🧱 ¡SAN ${upperName} BAJO PALOS! 🧱`,
      `🦅 ¡VUELA, ${upperName}, QUE NO PASE! 🦅`,
      `🛡️ ¡PORTERÍA A CERO, ${upperName}! 🛡️`
    ];

    const chantIdx = (turnIndex || 0) % shooterChants.length;
    if (cheerLeft && cheerCenter && cheerRight) {
      if (amIShooter) {
        cheerLeft.textContent = `🚩 ¡VAMOS ${upperName}!`;
        cheerCenter.textContent = shooterChants[chantIdx];
        cheerRight.textContent = `🎺 ¡${upperName} GOL!`;
      } else if (amIKeeper) {
        cheerLeft.textContent = `🧤 ¡FUERZA ${upperName}!`;
        cheerCenter.textContent = keeperChants[chantIdx];
        cheerRight.textContent = `🚩 ¡MURO ${upperName}!`;
      } else {
        cheerLeft.textContent = `🚩 ¡VAMOS ${playerNames.P1.toUpperCase()}!`;
        cheerCenter.textContent = `⚽ ¡QUÉ PARTIDAZO DE PENALTIS! ⚽`;
        cheerRight.textContent = `🎺 ¡VAMOS ${playerNames.P2.toUpperCase()}!`;
      }
    }

    if (roomState) {
      updateMatchMetaBar(roomState);
    }

    if (roomState && roomState.scores) {
      lastScores = roomState.scores;
    }
    if (roomState && roomState.history) {
      lastHistory = roomState.history;
    }

    scoreboard.render({
      scores: lastScores,
      history: lastHistory,
      currentTurnIndex: turnIndex,
      shooterRole,
      keeperRole,
      isSuddenDeath,
      suddenDeathRound,
      penaltiesPerPlayer: currentPenaltiesPerPlayer,
      myRole,
      isAsyncChallenge: network.mode === 'async_play'
    });

    const shooterDisplayName = playerNames[shooterRole] || 'El delantero';
    const keeperDisplayName = playerNames[keeperRole] || 'el guardameta';
    if (network.mode === 'async_play') {
      const roundLabel = isSuddenDeath
        ? `Muerte Súbita (Ronda ${suddenDeathRound || 1})`
        : `Ronda ${Math.min(currentPenaltiesPerPlayer || 5, Math.floor((turnIndex || 0) / 2) + 1)} de ${currentPenaltiesPerPlayer || 5}`;
      if (amIShooter) {
        setCommentatorText(`⚔️ Desafío Asíncrono (${roundLabel}): ¡Chutas tú (${shooterDisplayName}) contra la estirada programada de ${keeperDisplayName}!`, isSuddenDeath ? 'urgent' : 'normal');
      } else {
        setCommentatorText(`⚔️ Desafío Asíncrono (${roundLabel}): ¡Para tú (${keeperDisplayName}) ante el disparo programado de ${shooterDisplayName}!`, isSuddenDeath ? 'urgent' : 'normal');
      }
    } else if (isSuddenDeath) {
      setCommentatorText(`🔥 ¡MUERTE SÚBITA (Ronda ${suddenDeathRound})! Chuta ${shooterDisplayName} ante ${keeperDisplayName}. ¡El que falle se queda sin red!`, 'urgent');
    } else {
      const introLine = CARRUSEL_INTRO_LINES[(turnIndex || 0) % CARRUSEL_INTRO_LINES.length];
      setCommentatorText(`🎙️ Turno de ${shooterDisplayName} frente a ${keeperDisplayName}. ${introLine}`, 'normal');
    }

    startClientTurnTimer(12);
  }

  // --- EVENTOS DE RED GENERALES ---
  let pendingRematchVotes = [];

  network.on('joined_room', ({ roomId, role, roomState, tournamentContext }) => {
    if (roomState && roomState.state === 'game_over') {
      if (tournamentContext) {
        clearGameOverModalTimer();
        activeMatchRoomId = null;
        network.leaveTournamentMatch();
        resetGameScreenForNewMatch();
        if (activeTournament && activeTournament.id) {
          headerRoomBadge.textContent = `Torneo: ${activeTournament.id}`;
          headerRoomBadge.classList.remove('hidden');
        }
        showScreen(tournamentBracketScreen);
        if (activeTournament) {
          tournamentView.renderBracket(activeTournament, myUserId, network.clientId, getCurrentPlayerName());
        }
      }
      return;
    }

    myRole = role;
    activeMatchRoomId = roomId;
    if (!tournamentContext) {
      isInTournament = false;
      activeTournament = null;
    }
    if (roomState) {
      syncMatchKitsFromRoomState(roomState, tournamentContext);
      updateMatchMetaBar(roomState);
    }
    headerRoomBadge.textContent = tournamentContext ? `Partido de Torneo` : `Sala: ${roomId}`;
    headerRoomBadge.classList.remove('hidden');

    if (!tournamentContext && roomState.state === 'waiting') {
      setupWaitingRoom(roomId);
    } else if (roomState.state !== 'game_over') {
      if (tournamentContext && (roomState.state === 'waiting' || roomState.turnIndex === 0)) {
        resetGameScreenForNewMatch(roomState, tournamentContext);
      }
      showScreen(gameScreen);
    }
  });

  network.on('room_update', (roomState) => {
    updateMatchMetaBar(roomState);
    if (roomState.players.length >= 2 && roomState.state === 'waiting') {
      showToast('¡Oponente conectado! Preparando el terreno de juego...');
    }
  });

  // --- ESTADÍSTICAS Y MAPA DE CALOR 3x2 ---
  const ZONE_LABELS = [
    ['Escuadra Izq.', 'Arriba Centro', 'Escuadra Der.'],
    ['Raso Izq.', 'Raso Centro', 'Raso Der.']
  ];

  let matchZoneStats = createEmptyZoneStats();

  function createEmptyZoneStats() {
    const zones = [];
    for (let r = 0; r < 2; r++) {
      zones[r] = [];
      for (let c = 0; c < 3; c++) {
        zones[r][c] = { shots: 0, goals: 0, saves: 0, outs: 0, diveCount: 0 };
      }
    }
    return { totalShots: 0, zones };
  }

  function recordTurnStats({ shooterChoice, keeperChoice, isGoal, isOut }) {
    if (!shooterChoice || !keeperChoice) return;
    matchZoneStats.totalShots++;
    const sZone = matchZoneStats.zones[shooterChoice.row]?.[shooterChoice.col];
    const kZone = matchZoneStats.zones[keeperChoice.row]?.[keeperChoice.col];
    if (sZone) {
      sZone.shots++;
      if (isGoal) sZone.goals++;
      else if (isOut) sZone.outs++;
      else sZone.saves++;
    }
    if (kZone) {
      kZone.diveCount++;
    }
  }

  function renderHeatmapReportHTML() {
    const total = matchZoneStats.totalShots || 1;
    let cellsHtml = '';

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const z = matchZoneStats.zones[r][c];
        const shotSharePct = Math.round((z.shots / total) * 100);
        const goalAccuracyPct = z.shots > 0 ? Math.round((z.goals / z.shots) * 100) : 0;
        const heatAlpha = z.shots > 0 ? (0.18 + (z.shots / total) * 0.65).toFixed(2) : '0.06';
        const heatColor = z.goals > 0
          ? `rgba(34, 197, 94, ${heatAlpha})`
          : (z.shots > 0 ? `rgba(249, 115, 22, ${heatAlpha})` : `rgba(148, 163, 184, 0.12)`);

        cellsHtml += `
          <div class="heatmap-cell" style="background: ${heatColor};">
            <span class="heatmap-zone-name">${ZONE_LABELS[r][c]}</span>
            <strong class="heatmap-pct">${goalAccuracyPct}% Gol</strong>
            <span class="heatmap-sub">⚽ ${z.goals}/${z.shots} tiros (${shotSharePct}%) &bull; 🧤 ${z.diveCount} estiradas</span>
          </div>
        `;
      }
    }

    return `
      <div class="stats-heatmap-section">
        <h4 class="heatmap-title">🔥 Mapa de Calor y Eficacia por Zona (3x2)</h4>
        <div class="heatmap-grid-3x2">
          ${cellsHtml}
        </div>
        <div class="heatmap-legend">
          <span class="heatmap-legend-item">
            <span class="legend-color-dot dot-green"></span>
            <span>Gol / Eficaz</span>
          </span>
          <span class="heatmap-legend-item">
            <span class="legend-color-dot dot-orange"></span>
            <span>Parada / Fallo</span>
          </span>
          <span class="heatmap-legend-item">
            <span class="legend-color-dot dot-gray"></span>
            <span>Sin tiros</span>
          </span>
        </div>
      </div>
    `;
  }

  network.on('game_started', (data) => {
    clearGameOverModalTimer();
    if (animator && typeof animator.cancel === 'function') {
      animator.cancel();
    }
    activeMatchRoomId = (data && (data.roomId || (data.roomState && data.roomState.id))) || activeMatchRoomId;
    matchZoneStats = createEmptyZoneStats();
    pendingRematchVotes = [];
    lastScores = (data && data.roomState && data.roomState.scores) ? data.roomState.scores : { P1: 0, P2: 0 };
    lastHistory = (data && data.roomState && data.roomState.history) ? data.roomState.history : { P1: [], P2: [] };
    lastGameOverData = null;
    gameOverModal.classList.add('hidden');
    if (asyncShareModal) asyncShareModal.classList.add('hidden');
    if (roomShareModal) roomShareModal.classList.add('hidden');

    if (turnTimerBadge) turnTimerBadge.classList.remove('hidden');
    if (turnTimerBarTrack) turnTimerBarTrack.classList.remove('hidden');

    if (data && data.isAsyncChallenge) {
      headerRoomBadge.textContent = '⚔️ Desafío Asíncrono';
      headerRoomBadge.classList.remove('hidden');
    }

    if (data && data.roomState && data.roomState.players) {
      const p1 = data.roomState.players.find(p => p.role === 'P1');
      const p2 = data.roomState.players.find(p => p.role === 'P2');
      if (p1 && p1.name) playerNames.P1 = p1.name;
      if (p2 && p2.name) playerNames.P2 = p2.name;
    }
    if (data && data.roomState) {
      syncMatchKitsFromRoomState(data.roomState);
    }
    showScreen(gameScreen);
    if (window.soundEngine) {
      window.soundEngine.playPenaltazoTheme();
    }
    prepareTurn(data);
    if (network.mode === 'ai' && (!data || !data.turnIndex || data.turnIndex === 0)) {
      const char = (data && data.aiCharacter) || network.aiCharacter;
      if (char) {
        showToast(`⚽ Rival: ${char.name} (${char.levelTitle})`);
        setCommentatorText(`🎙️ ¡Duelo contra ${char.name} (${char.levelTitle})! Empieza chutando ${playerNames.P1}.`, 'normal');
      }
    }
  });

  network.on('choice_confirmed', (data) => {
    if (data && data.roomId && activeMatchRoomId && data.roomId !== activeMatchRoomId) return;
    const role = data && data.role;
    if (role === myRole) {
      myStatusBadge.className = 'status-badge ready';
      myStatusBadge.innerHTML = '✅ ¡Listo!';
    } else {
      rivalStatusBadge.className = 'status-badge ready';
      rivalStatusBadge.innerHTML = '✅ Rival listo';
    }
  });

  network.on('turn_resolved', (data) => {
    if (data && data.roomId && activeMatchRoomId && data.roomId !== activeMatchRoomId) return;
    isResolvingTurn = true;
    if (window.soundEngine && typeof window.soundEngine.stopTension === 'function') {
      window.soundEngine.stopTension(80);
    }
    stopClientTurnTimer();
    goalGrid.disable();
    recordTurnStats(data);
    if (data.roomState) {
      updateMatchMetaBar(data.roomState);
    }

    myStatusBadge.className = 'status-badge resolving';
    myStatusBadge.innerHTML = '⚡ ¡En juego!';
    rivalStatusBadge.className = 'status-badge resolving';
    rivalStatusBadge.innerHTML = '⚡ ¡En juego!';

    // Al haber tomado ambos contrincantes su decisión, los carteles desaparecen con efecto
    triggerTurnDecisionVanish();

    const shooterName = playerNames[data.shooterRole] || (data.shooterRole === 'P1' ? 'Jugador 1' : 'Jugador 2');
    const keeperName = playerNames[data.keeperRole] || (data.keeperRole === 'P1' ? 'Jugador 1' : 'Jugador 2');
    const zoneLabel = ZONE_LABELS[data.shooterChoice?.row]?.[data.shooterChoice?.col] || 'la portería';

    setCommentatorText(`⚡ ¡Toma carrerilla ${shooterName}, golpea con el alma hacia ${zoneLabel}...!`);

    // Actualizar el marcador en cuanto el balón impacta en la portería
    animator.playResolution({
      shooterChoice: data.shooterChoice,
      keeperChoice: data.keeperChoice,
      isGoal: data.isGoal,
      isOut: data.isOut,
      isPost: Boolean(data.isPost),
      shooterName,
      keeperName,
      isMyShot: data.shooterRole === myRole,
      isMySave: data.keeperRole === myRole,
      onImpact: () => {
        if (data.isGoal) {
          if (data.shooterChoice?.row === 0 && (data.shooterChoice?.col === 0 || data.shooterChoice?.col === 2)) {
            setCommentatorText(`⚽ ¡¡GOOOOOLAZO POR LA ESCUADRA DE ${shooterName.toUpperCase()}!! ¡Imposible para ${keeperName}, quitó las telarañas!`, 'goal');
          } else {
            setCommentatorText(`⚽ ¡¡GOOOOOL DE ${shooterName.toUpperCase()}!! Engañó por completo a ${keeperName} (${data.scores.P1}-${data.scores.P2}).`, 'goal');
          }
        } else if (data.isPost) {
          const isCrossbar = data.shooterChoice?.row === 0 && data.shooterChoice?.col === 1;
          setCommentatorText(`💥 ¡¡AL ${isCrossbar ? 'LARGUEROOOO' : 'PALOOOO'}!! ¡El derechazo de ${shooterName} hacia ${zoneLabel} revienta la madera y no entra!`, 'urgent');
        } else if (data.isOut) {
          setCommentatorText(`💨 ¡¡FUERAAAA!! ¡${shooterName} buscó ajustar demasiado a ${zoneLabel} y el balón se marcha desviado! ¡Se lleva las manos a la cabeza!`, 'urgent');
        } else {
          setCommentatorText(`🧤 ¡¡PARADÓOOOON ANTOLÓGICO DE ${keeperName.toUpperCase()}!! ¡Adivinó la intención de ${shooterName} en ${zoneLabel} y voló como un gato!`, 'save');
        }

        lastScores = data.scores;
        lastHistory = data.history;
        if (data.penaltiesPerPlayer !== undefined) {
          currentPenaltiesPerPlayer = data.penaltiesPerPlayer;
        }
        scoreboard.render({
          scores: data.scores,
          history: data.history,
          currentTurnIndex: data.turnIndex,
          shooterRole: data.shooterRole,
          keeperRole: data.keeperRole,
          isSuddenDeath: Boolean(data.isSuddenDeath),
          suddenDeathRound: data.suddenDeathRound || 0,
          penaltiesPerPlayer: currentPenaltiesPerPlayer,
          myRole,
          showActiveDot: false,
          isAsyncChallenge: Boolean(data.isAsyncChallenge || network.mode === 'async_play')
        });
      },
      onComplete: () => {
        if (data.gameOver) {
          showGameOverScreen(data);
        }
      }
    });
  });

  network.on('next_turn_ready', (data) => {
    if (data && data.roomId && activeMatchRoomId && data.roomId !== activeMatchRoomId) return;
    prepareTurn(data);
  });

  network.on('player_left', (data) => {
    if (data && data.roomId && activeMatchRoomId && data.roomId !== activeMatchRoomId) return;
    const name = data && data.name;
    showToast(`⚠️ ${name || 'El oponente'} se ha desconectado.`);
    rivalStatusBadge.className = 'status-badge disconnected';
    rivalStatusBadge.innerHTML = '❌ Desconectado';
  });

  // --- FIN DE PARTIDO & REVANCHA / RETORNO A TORNEO ---
  function updateRematchUI(votes = pendingRematchVotes) {
    if (revengeAsyncBtn) {
      if (network.mode === 'async_play') {
        revengeAsyncBtn.classList.remove('hidden');
        revengeAsyncBtn.innerHTML = '💥 Devolver el desafío / Venganza';
      } else {
        revengeAsyncBtn.classList.add('hidden');
      }
    }

    if (isInTournament && activeTournament) {
      returnBracketBtn.classList.remove('hidden');
      rematchBtn.classList.add('hidden');
      rematchStatus.textContent = '';
      rematchStatus.classList.remove('rematch-requested-alert');
      const isTournamentFinal = (activeTournament.status === 'completed') ||
        (network.activeTournamentMatch && Array.isArray(activeTournament.bracket) && network.activeTournamentMatch.roundIndex >= activeTournament.bracket.length - 1);
      if (isTournamentFinal) {
        returnBracketBtn.innerHTML = '🏆 Ver Podio y Entrega de Trofeo';
      } else {
        returnBracketBtn.innerHTML = 'Volver al Torneo ⚽';
      }
      return;
    }

    returnBracketBtn.classList.add('hidden');
    rematchBtn.classList.remove('hidden');

    if (network.mode === 'async_play') {
      rematchStatus.textContent = '';
      rematchStatus.classList.remove('rematch-requested-alert');
      rematchBtn.removeAttribute('disabled');
      rematchBtn.classList.remove('btn-confirm', 'pulse-btn');
      rematchBtn.classList.add('btn-primary');
      rematchBtn.textContent = 'Reintentar este desafío 🔄';
      return;
    }

    const queue = (lastRoomState && Array.isArray(lastRoomState.challengerQueue)) ? lastRoomState.challengerQueue : [];
    if (queue.length > 0 && !isInTournament) {
      const nextChallenger = queue[0].name;
      const safeChallenger = escapeHtml(nextChallenger);
      const kingRole = (lastGameOverData && lastGameOverData.winner) || (lastRoomState && lastRoomState.kingRole) || 'P1';
      rematchStatus.innerHTML = `👑 <strong>¡Modo Rey de la Pista!</strong> Siguiente retador en cola: <strong>${safeChallenger}</strong>`;
      rematchStatus.classList.add('rematch-requested-alert');
      if (myRole === kingRole) {
        rematchBtn.removeAttribute('disabled');
        rematchBtn.classList.remove('btn-primary');
        rematchBtn.classList.add('btn-confirm', 'pulse-btn');
        rematchBtn.innerHTML = `👑 ¡DEFENDER TRONO VS ${escapeHtml(String(nextChallenger).toUpperCase())}!`;
      } else if (myRole === 'spectator') {
        rematchBtn.setAttribute('disabled', 'true');
        rematchBtn.classList.remove('btn-confirm', 'pulse-btn');
        rematchBtn.classList.add('btn-primary');
        rematchBtn.textContent = `👑 Esperando a que el Rey acepte el reto de ${nextChallenger}...`;
      } else {
        rematchBtn.setAttribute('disabled', 'true');
        rematchBtn.classList.remove('btn-confirm', 'pulse-btn');
        rematchBtn.classList.add('btn-primary');
        rematchBtn.textContent = `🔄 Pasas a la cola — Esperando a que el Rey defienda ante ${nextChallenger}...`;
      }
      return;
    }

    const rivalRole = (myRole === 'P1') ? 'P2' : 'P1';
    const rivalWantsRematch = Array.isArray(votes) && votes.includes(rivalRole);
    const iWantRematch = Array.isArray(votes) && votes.includes(myRole);

    if (rivalWantsRematch && !iWantRematch) {
      rematchStatus.innerHTML = '🔥 <strong>¡Tu rival pide la revancha!</strong> Pulsa el botón verde para aceptarla:';
      rematchStatus.classList.add('rematch-requested-alert');
      rematchBtn.removeAttribute('disabled');
      rematchBtn.classList.remove('btn-primary');
      rematchBtn.classList.add('btn-confirm', 'pulse-btn');
      rematchBtn.innerHTML = '✅ ¡ACEPTAR REVANCHA AHORA! 🔄';
    } else if (iWantRematch && !rivalWantsRematch) {
      rematchStatus.textContent = 'Has solicitado la revancha. Esperando a que tu rival acepte...';
      rematchStatus.classList.remove('rematch-requested-alert');
      rematchBtn.setAttribute('disabled', 'true');
      rematchBtn.classList.remove('btn-confirm', 'pulse-btn');
      rematchBtn.classList.add('btn-primary');
      rematchBtn.textContent = '⏳ Esperando al rival...';
    } else if (iWantRematch && rivalWantsRematch) {
      rematchStatus.textContent = '⚡ ¡Revancha aceptada! Iniciando nuevo partido...';
      rematchStatus.classList.remove('rematch-requested-alert');
      rematchBtn.setAttribute('disabled', 'true');
    } else {
      rematchStatus.textContent = '';
      rematchStatus.classList.remove('rematch-requested-alert');
      rematchBtn.removeAttribute('disabled');
      rematchBtn.classList.remove('btn-confirm', 'pulse-btn');
      rematchBtn.classList.add('btn-primary');
      rematchBtn.textContent = 'Pedir Revancha 🔄';
    }
  }

  let lastGameOverData = null;

  function showGameOverScreen(data) {
    clearGameOverModalTimer();
    lastGameOverData = data;
    const expectedRoomId = activeMatchRoomId;
    gameOverModalTimer = setTimeout(() => {
      gameOverModalTimer = null;
      if (expectedRoomId && activeMatchRoomId !== expectedRoomId) return;
      if (!gameScreen || gameScreen.classList.contains('hidden')) return;

      gameOverModal.classList.remove('hidden');
      const modalCard = gameOverModal.querySelector('.modal-card');
      if (modalCard) modalCard.scrollTop = 0;

      if (window.soundEngine) {
        window.soundEngine.playPenaltazoTheme();
      }

      const iWon = (data.winner === myRole);
      const isSpectator = (myRole === 'spectator');
      const isAsync = Boolean(data.isAsyncChallenge || network.mode === 'async_play');
      const asyncRivalName = (network.asyncChallenger && network.asyncChallenger.p) ? network.asyncChallenger.p : playerNames.P2;
      const safeAsyncRivalUpper = escapeHtml(String(asyncRivalName).toUpperCase());

      if (isAsync) {
        if (data.winner === 'tie') {
          gameOverTitle.innerHTML = '🤝 ¡¡EMPATE TRAS LOS 10 PENALTIS!!';
          gameOverTitle.className = 'game-over-title victory';
          gameOverSubtitle.textContent = `Gran igualdad (${data.scores.P1} - ${data.scores.P2}) en la tanda ante ${asyncRivalName}. ¡Pídele la revancha o devuélvele el reto!`;
        } else if (iWon) {
          gameOverTitle.innerHTML = `🏆 ¡¡HAS GANADO LA TANDA ANTE ${safeAsyncRivalUpper}!!`;
          gameOverTitle.className = 'game-over-title victory';
          gameOverSubtitle.textContent = `Te has impuesto por ${data.scores.P2} a ${data.scores.P1} goles frente a sus tiros y paradas grabadas.`;
          if (window.soundEngine) window.soundEngine.playCrowdCheer(true);
        } else {
          gameOverTitle.innerHTML = `💔 ${safeAsyncRivalUpper} SE LLEVA LA TANDA`;
          gameOverTitle.className = 'game-over-title defeat';
          gameOverSubtitle.textContent = `${asyncRivalName} se impuso por ${data.scores.P1} a ${data.scores.P2} goles. ¡Devuélvele el reto y tómate la revancha!`;
        }
      } else if (isSpectator) {
        const winnerName = (data.winner === 'P1' ? playerNames.P1 : playerNames.P2) || (data.winner === 'P1' ? 'Jugador 1' : 'Jugador 2');
        gameOverTitle.textContent = `🏆 ¡${winnerName} se lleva el partido!`;
        gameOverSubtitle.textContent = 'Partidazo resuelto en la tanda.';
      } else if (iWon) {
        const isTournamentFinal = isInTournament && activeTournament && (
          activeTournament.status === 'completed' ||
          (network.activeTournamentMatch && Array.isArray(activeTournament.bracket) && network.activeTournamentMatch.roundIndex >= activeTournament.bracket.length - 1)
        );

        if (isTournamentFinal) {
          gameOverTitle.innerHTML = '🏆 ¡¡ERES EL CAMPEÓN DEL TORNEO!!';
          gameOverTitle.className = 'game-over-title victory';
          gameOverSubtitle.textContent = '¡Has conquistado la Gran Final! Pulsa abajo para recibir tu trofeo y celebrar en el podio.';
        } else {
          gameOverTitle.innerHTML = '🏆 ¡¡HAS GANADO LA TANDA!!';
          gameOverTitle.className = 'game-over-title victory';
          if (data.isMathematicalVictory) {
            gameOverSubtitle.textContent = isInTournament
              ? '¡Victoria matemática! El rival ya no podía empatar. ¡Avanzas a la siguiente ronda!'
              : '¡Victoria matemática conseguida! El rival ya no tenía tiros suficientes para empatar.';
          } else {
            gameOverSubtitle.textContent = isInTournament ? '¡Avanzas a la siguiente ronda del torneo!' : '¡Precisión milimétrica y reflejos felinos!';
          }
        }
        if (window.soundEngine) window.soundEngine.playCrowdCheer(true);
      } else {
        const isTournamentFinal = isInTournament && activeTournament && (
          activeTournament.status === 'completed' ||
          (network.activeTournamentMatch && Array.isArray(activeTournament.bracket) && network.activeTournamentMatch.roundIndex >= activeTournament.bracket.length - 1)
        );

        if (isTournamentFinal) {
          gameOverTitle.innerHTML = '🥈 SUBCAMPEÓN DEL TORNEO';
          gameOverTitle.className = 'game-over-title defeat';
          gameOverSubtitle.textContent = 'Has caído con honor en la Gran Final. ¡Subcampeón del torneo! Pulsa abajo para ver el podio de campeones.';
        } else {
          gameOverTitle.innerHTML = '💔 DERROTA EN LOS PENALTIS';
          gameOverTitle.className = 'game-over-title defeat';
          if (data.isMathematicalVictory) {
            gameOverSubtitle.textContent = isInTournament
              ? 'Victoria matemática del rival al no quedar tiros para empatar. Puedes seguir como espectador.'
              : 'Victoria matemática del rival: ya no quedaban tiros suficientes para empatar el marcador.';
          } else {
            gameOverSubtitle.textContent = isInTournament ? 'Has quedado apeado del torneo, pero puedes seguir como espectador.' : 'Esta vez la suerte cayó del lado del rival.';
          }
        }
      }

      const safeP1Label = escapeHtml(myRole === 'P1' ? `${playerNames.P1} (Tú)` : playerNames.P1);
      const safeP2Label = escapeHtml(myRole === 'P2' ? `${playerNames.P2} (Tú)` : playerNames.P2);
      gameOverScores.innerHTML = `
        <div class="final-score-box">
          <div class="score-team">
            <span class="team-score">${data.scores.P1}</span>
            <span class="team-label">${safeP1Label}</span>
          </div>
          <div class="score-vs">-</div>
          <div class="score-team">
            <span class="team-score">${data.scores.P2}</span>
            <span class="team-label">${safeP2Label}</span>
          </div>
        </div>
      `;

      if (wordleResultPreview) {
        wordleResultPreview.textContent = buildWordleShareText();
      }

      if (gameOverHeatmap) {
        gameOverHeatmap.innerHTML = renderHeatmapReportHTML();
      }

      updateRematchUI(pendingRematchVotes);
    }, 250);
  }

  // Botón para volver al cuadro del torneo
  returnBracketBtn.addEventListener('click', () => {
    clearGameOverModalTimer();
    activeMatchRoomId = null;
    network.leaveTournamentMatch();
    resetGameScreenForNewMatch();
    if (activeTournament && activeTournament.id) {
      headerRoomBadge.textContent = `Torneo: ${activeTournament.id}`;
      headerRoomBadge.classList.remove('hidden');
    }
    showScreen(tournamentBracketScreen);
    if (activeTournament) {
      tournamentView.renderBracket(activeTournament, myUserId, network.clientId, getCurrentPlayerName());
      if (activeTournament.status === 'completed' && activeTournament.champion) {
        tournamentView.showChampionModal(activeTournament);
      }
    }
  });

  rematchBtn.addEventListener('click', () => {
    if (!pendingRematchVotes.includes(myRole)) {
      pendingRematchVotes.push(myRole);
    }
    updateRematchUI(pendingRematchVotes);
    network.requestRematch();
  });

  network.on('rematch_status', ({ votes }) => {
    pendingRematchVotes = Array.isArray(votes) ? votes : [];
    // Si el modal aún no se había terminado de mostrar por el timeout, asegurarnos de actualizar su estado
    gameOverModal.classList.remove('hidden');
    updateRematchUI(pendingRematchVotes);
  });

  if (cancelWaitBtn) {
    cancelWaitBtn.addEventListener('click', () => {
      window.location.href = window.location.pathname;
    });
  }

  function handleGameOverClose() {
    if (isInTournament && activeTournament && activeTournament.status !== 'completed') {
      clearGameOverModalTimer();
      activeMatchRoomId = null;
      network.leaveTournamentMatch();
      resetGameScreenForNewMatch();
      if (activeTournament && activeTournament.id) {
        headerRoomBadge.textContent = `Torneo: ${activeTournament.id}`;
        headerRoomBadge.classList.remove('hidden');
      }
      showScreen(tournamentBracketScreen);
      if (activeTournament) {
        tournamentView.renderBracket(activeTournament, myUserId, network.clientId, getCurrentPlayerName());
      }
    } else {
      window.location.href = window.location.pathname;
    }
  }

  const closeGameOverTopBtn = document.getElementById('close-game-over-top-btn');
  if (closeGameOverTopBtn) {
    closeGameOverTopBtn.addEventListener('click', handleGameOverClose);
  }

  const closeTourneyModalTopBtn = document.getElementById('close-tourney-modal-top-btn');
  if (closeTourneyModalTopBtn) {
    closeTourneyModalTopBtn.addEventListener('click', () => {
      tourneyCreateModal.classList.add('hidden');
    });
  }

  const closeChampModalTopBtn = document.getElementById('close-champ-modal-top-btn');
  if (closeChampModalTopBtn) {
    closeChampModalTopBtn.addEventListener('click', () => {
      if (tournamentView && typeof tournamentView.stopChampionCelebration === 'function') {
        tournamentView.stopChampionCelebration();
      }
      window.location.href = window.location.pathname;
    });
  }

  const closeLegalModalTopBtn = document.getElementById('close-legal-modal-top-btn');
  if (closeLegalModalTopBtn) {
    closeLegalModalTopBtn.addEventListener('click', () => {
      legalModal.classList.add('hidden');
    });
  }

  const closeRulesFaqTopBtn = document.getElementById('close-rules-faq-top-btn');
  if (closeRulesFaqTopBtn) {
    closeRulesFaqTopBtn.addEventListener('click', () => {
      rulesFaqModal.classList.add('hidden');
    });
  }

  const closeRoomShareTopBtn = document.getElementById('close-room-share-top-btn');
  if (closeRoomShareTopBtn) {
    closeRoomShareTopBtn.addEventListener('click', () => {
      roomShareModal.classList.add('hidden');
    });
  }

  const closeAsyncShareTopBtn = document.getElementById('close-async-share-top-btn');
  if (closeAsyncShareTopBtn) {
    closeAsyncShareTopBtn.addEventListener('click', () => {
      window.location.href = window.location.pathname;
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (resultShareModal && !resultShareModal.classList.contains('hidden')) {
        resultShareModal.classList.add('hidden');
      } else if (tourneyShareModal && !tourneyShareModal.classList.contains('hidden')) {
        tourneyShareModal.classList.add('hidden');
      } else if (gameOverModal && !gameOverModal.classList.contains('hidden')) {
        handleGameOverClose();
      } else if (tourneyCreateModal && !tourneyCreateModal.classList.contains('hidden')) {
        tourneyCreateModal.classList.add('hidden');
      } else if (roomShareModal && !roomShareModal.classList.contains('hidden')) {
        roomShareModal.classList.add('hidden');
      } else if (rulesFaqModal && !rulesFaqModal.classList.contains('hidden')) {
        rulesFaqModal.classList.add('hidden');
      } else if (legalModal && !legalModal.classList.contains('hidden')) {
        legalModal.classList.add('hidden');
      } else if (tournamentChampionModal && !tournamentChampionModal.classList.contains('hidden')) {
        window.location.href = window.location.pathname;
      } else if (asyncShareModal && !asyncShareModal.classList.contains('hidden')) {
        window.location.href = window.location.pathname;
      }
    }
  });

  backToLobbyBtn.addEventListener('click', () => {
    window.location.href = window.location.pathname;
  });

  // --- GENERADOR DE RESULTADOS VIRALES («EFECTO WORDLE») Y TARJETA DE RESULTADO ---
  function formatShotEmojiStrip(shotList) {
    if (!Array.isArray(shotList) || shotList.length === 0) return '—';
    return shotList
      .map(shot => {
        if (shot.isGoal) return '⚽';
        if (shot.isOut || shot.isPost) return '❌';
        return '🧤';
      })
      .join('');
  }

  function buildWordleShareText() {
    const scores = (lastGameOverData && lastGameOverData.scores) ? lastGameOverData.scores : lastScores;
    const history = (lastGameOverData && lastGameOverData.history) ? lastGameOverData.history : lastHistory;
    const hadSuddenDeath = Boolean(lastGameOverData && lastGameOverData.isSuddenDeath);
    const isAsync = Boolean((lastGameOverData && lastGameOverData.isAsyncChallenge) || network.mode === 'async_play');

    const p1CleanName = (network.mode === 'async_play' && network.asyncChallenger && network.asyncChallenger.p)
      ? network.asyncChallenger.p
      : (playerNames.P1 || 'Jugador 1').replace(/\s*\(🧤 Grabado\)/i, '');
    const p2CleanName = (playerNames.P2 || 'Jugador 2').replace(/\s*\(🧤 Grabado\)/i, '');

    let suddenDeathTag = hadSuddenDeath
      ? '(¡En Muerte Súbita! 🔥)'
      : (isAsync ? '(Desafío Asíncrono ⚔️)' : '(Sin Muerte Súbita)');

    const p1Strip = formatShotEmojiStrip(history?.P1 || []);
    const p2Strip = formatShotEmojiStrip(history?.P2 || []);

    const stripsBlock = `${p1CleanName}: ${p1Strip}\n${p2CleanName}: ${p2Strip}`;

    let shareTargetUrl = window.location.origin;
    if (isAsync && window.location.search.includes('desafio=')) {
      shareTargetUrl = `${window.location.origin}/${window.location.search}`;
    } else if (network.mode === 'multiplayer' && network.roomId && !String(network.roomId).includes('_r')) {
      shareTargetUrl = `${window.location.origin}/?room=${encodeURIComponent(network.roomId)}`;
    }

    return (
      `¡Acabo de disputar una tanda de penaltis en ¡PENALTAZO! ⚽🧤\n` +
      `Marcador: ${p1CleanName} ${scores.P1 ?? 0} - ${scores.P2 ?? 0} ${p2CleanName} ${suddenDeathTag}\n` +
      `${stripsBlock}\n` +
      `¿Aceptas el reto de superar mi resultado? 🎯 👉 ${shareTargetUrl}`
    );
  }

  function getShareTargetUrl() {
    const isAsync = Boolean((lastGameOverData && lastGameOverData.isAsyncChallenge) || network.mode === 'async_play');
    if (isAsync && window.location.search.includes('desafio=')) {
      return `${window.location.origin}/${window.location.search}`;
    }
    if (network.mode === 'multiplayer' && network.roomId && !String(network.roomId).includes('_r')) {
      return `${window.location.origin}/?room=${encodeURIComponent(network.roomId)}`;
    }
    return window.location.origin;
  }

  function copyTextWithFallback(text, toastMessage = '📋 ¡Copiado al portapapeles! Pégalo en WhatsApp') {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text)
        .then(() => {
          showToast(toastMessage);
        })
        .catch(() => {
          fallbackExecCopy(text, toastMessage);
        });
    } else {
      fallbackExecCopy(text, toastMessage);
    }
  }

  function fallbackExecCopy(text, toastMessage) {
    try {
      const tempArea = document.createElement('textarea');
      tempArea.value = text;
      tempArea.setAttribute('readonly', '');
      tempArea.style.position = 'fixed';
      tempArea.style.opacity = '0';
      document.body.appendChild(tempArea);
      tempArea.select();
      document.execCommand('copy');
      tempArea.remove();
      showToast(toastMessage);
    } catch (e) {
      showToast('⚠️ No se pudo copiar automáticamente.');
    }
  }

  // Helper para generar el Canvas Blob de la tarjeta oficial
  function generateResultCardBlob(callback) {
    const scores = (lastGameOverData && lastGameOverData.scores) ? lastGameOverData.scores : lastScores;
    const winnerRole = (lastGameOverData && lastGameOverData.winner)
      ? lastGameOverData.winner
      : ((scores.P1 === scores.P2) ? 'tie' : (scores.P1 > scores.P2 ? 'P1' : 'P2'));
    const winnerName = winnerRole === 'tie' ? null : (playerNames[winnerRole] || 'Campeón');
    const sWins = (lastRoomState && lastRoomState.seriesWins) ? lastRoomState.seriesWins : { P1: 0, P2: 0 };

    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 460;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 800, 460);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.55, '#0369a1');
    grad.addColorStop(1, '#15803d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 460);

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, 768, 428);

    ctx.fillStyle = '#facc15';
    ctx.font = '900 32px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚽ DIARIO ¡PENALTAZO! — MARCADOR OFICIAL', 400, 68);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px Montserrat, sans-serif';
    const headlineText = winnerRole === 'tie'
      ? '🤝 ¡EMPATE EN LA TANDA DE PENALTIS!'
      : `🏆 ¡${winnerName.toUpperCase()} SE LLEVA LA TANDA DE PENALTIS!`;
    ctx.fillText(headlineText, 400, 118);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(80, 148, 640, 165);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(80, 148, 640, 165);

    ctx.fillStyle = '#e0f2fe';
    ctx.font = '800 24px Montserrat, sans-serif';
    ctx.fillText(String(playerNames.P1 || 'Jugador 1').slice(0, 18), 230, 195);
    ctx.fillText(String(playerNames.P2 || 'Jugador 2').slice(0, 18), 570, 195);

    ctx.fillStyle = '#facc15';
    ctx.font = '900 74px Montserrat, sans-serif';
    ctx.fillText(`${scores.P1 ?? 0}`, 230, 278);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px Montserrat, sans-serif';
    ctx.fillText('VS', 400, 265);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 74px Montserrat, sans-serif';
    ctx.fillText(`${scores.P2 ?? 0}`, 570, 278);

    ctx.fillStyle = '#fef08a';
    ctx.font = '700 20px Montserrat, sans-serif';
    const hasSeriesStats = ((sWins.P1 || 0) + (sWins.P2 || 0) > 0) && !isInTournament && network.mode !== 'async_play';
    const subFooterText = hasSeriesStats
      ? `⚔️ Balance H2H Serie: ${playerNames.P1} ${sWins.P1 || 0} - ${sWins.P2 || 0} ${playerNames.P2}`
      : (isInTournament
          ? '🏆 Partido oficial de Torneo Eliminatorio'
          : (network.mode === 'async_play' ? '⚔️ Desafío Asíncrono por Enlace' : '⚽ Tanda oficial ¡PENALTAZO!'));
    ctx.fillText(subFooterText, 400, 358);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 16px Montserrat, sans-serif';
    ctx.fillText('⚽ Juego hecho por Legnatore en 2026 • ¡Juega gratis en tu navegador!', 400, 412);

    canvas.toBlob((blob) => {
      callback(blob);
    }, 'image/png');
  }

  // Controladores del Pop-up Modal de Compartir Resultado
  if (openResultShareModalBtn && resultShareModal) {
    openResultShareModalBtn.addEventListener('click', () => {
      customShareTextOverride = null;
      const resTitle = document.getElementById('result-share-modal-title');
      const resSub = document.getElementById('result-share-modal-subtitle');
      if (resTitle) resTitle.textContent = 'Compartir Resultado';
      if (resSub) resSub.textContent = 'Elige la forma en que quieres compartir tu tanda con tus amigos:';
      if (resultModalPreview) {
        resultModalPreview.textContent = buildWordleShareText();
      }
      resultShareModal.classList.remove('hidden');
    });
  }

  if (tourneyChampionShareBtn && resultShareModal) {
    tourneyChampionShareBtn.addEventListener('click', () => {
      const champ = activeTournament && activeTournament.champion;
      const amIChampion = champ && tournamentView && tournamentView.isParticipantMe(champ);
      if (amIChampion) {
        customShareTextOverride = `🏆 ¡¡Me he coronado CAMPEÓN del torneo en ¡PENALTAZO!! ⚽🥇\n¡Ven a disputar tandas de penaltis online gratis!\nJuega aquí: ${window.location.origin}`;
      } else {
        const champLabel = (champ && champ.name) ? champ.name : 'el campeón';
        const tourneyLabel = (activeTournament && activeTournament.name) ? ` "${activeTournament.name}"` : '';
        customShareTextOverride = `🏆 ¡${champLabel} se ha coronado CAMPEÓN del torneo${tourneyLabel} en ¡PENALTAZO! ⚽🥇\n¡Ven a disputar tandas de penaltis online gratis!\nJuega aquí: ${window.location.origin}`;
      }
      const resTitle = document.getElementById('result-share-modal-title');
      const resSub = document.getElementById('result-share-modal-subtitle');
      if (resTitle) resTitle.textContent = 'Compartir Título de Campeón';
      if (resSub) resSub.textContent = 'Presume de tu trofeo de campeón con tus amigos:';
      if (resultModalPreview) {
        resultModalPreview.textContent = customShareTextOverride;
      }
      resultShareModal.classList.remove('hidden');
    });
  }

  if (closeResultShareTopBtn && resultShareModal) {
    closeResultShareTopBtn.addEventListener('click', () => {
      resultShareModal.classList.add('hidden');
    });
  }

  if (closeResultShareModalBtn && resultShareModal) {
    closeResultShareModalBtn.addEventListener('click', () => {
      resultShareModal.classList.add('hidden');
    });
  }

  if (resultShareModal) {
    resultShareModal.addEventListener('click', (e) => {
      if (e.target === resultShareModal) {
        resultShareModal.classList.add('hidden');
      }
    });
  }

  // 1. WhatsApp
  if (shareResultWaBtn) {
    shareResultWaBtn.addEventListener('click', () => {
      const text = customShareTextOverride || buildWordleShareText();
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // 2. X (Twitter)
  if (shareResultXBtn) {
    shareResultXBtn.addEventListener('click', () => {
      const text = customShareTextOverride || buildWordleShareText();
      const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(xUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // 3. Telegram
  if (shareResultTgBtn) {
    shareResultTgBtn.addEventListener('click', () => {
      const text = customShareTextOverride || buildWordleShareText();
      const url = getShareTargetUrl();
      const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
      window.open(tgUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // 4. Stories de Instagram
  if (shareResultInstaBtn) {
    shareResultInstaBtn.addEventListener('click', () => {
      const text = customShareTextOverride || buildWordleShareText();
      generateResultCardBlob(async (blob) => {
        if (!blob) {
          copyTextWithFallback(text, '📋 ¡Texto copiado! Pégalo en tus Stories de Instagram');
          return;
        }
        const file = new File([blob], 'penaltazo-resultado.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: '¡PENALTAZO! ⚽🧤',
              text,
              files: [file]
            });
            return;
          } catch (e) {
            if (e && e.name === 'AbortError') return;
          }
        }
        // Fallback en navegador que no soporte share con archivos
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'penaltazo-resultado.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        copyTextWithFallback(text, '📸 ¡Tarjeta descargada y texto copiado! Súbela a tus Stories de Instagram.');
      });
    });
  }

  // 5. Facebook
  if (shareResultFbBtn) {
    shareResultFbBtn.addEventListener('click', () => {
      const url = getShareTargetUrl();
      const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
      window.open(fbUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // 6. Copiar para pegar en otra parte
  if (shareResultCopyBtn) {
    shareResultCopyBtn.addEventListener('click', () => {
      const text = customShareTextOverride || buildWordleShareText();
      copyTextWithFallback(text, '📋 ¡Resultado copiado al portapapeles! Pégalo donde quieras');
    });
  }

  // 7. Descargar Tarjeta de Resultado (Imagen)
  if (downloadResultCardBtn) {
    downloadResultCardBtn.addEventListener('click', () => {
      generateResultCardBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], 'penaltazo-resultado.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: '¡PENALTAZO! - Resultado del Partido',
              text: customShareTextOverride || buildWordleShareText(),
              files: [file]
            });
            return;
          } catch (e) {}
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'penaltazo-resultado.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('📸 ¡Tarjeta de resultado descargada!');
      });
    });
  }

  // 8. Compartir mediante apps del sistema (Web Share API)
  if (shareResultNativeBtn) {
    shareResultNativeBtn.addEventListener('click', async () => {
      const text = customShareTextOverride || buildWordleShareText();
      const url = getShareTargetUrl();
      if (navigator.share) {
        try {
          await navigator.share({
            title: '¡PENALTAZO! - Resultado',
            text: text,
            url: url
          });
        } catch (e) {}
      } else {
        copyTextWithFallback(text, '📋 ¡Resultado copiado al portapapeles! Pégalo donde quieras');
      }
    });
  }

  // --- MODAL POP-UP DE REGLAS Y PREGUNTAS FRECUENTES (FAQ) ---
  const rulesFaqModal = document.getElementById('rules-faq-modal');
  const openRulesFaqBtn = document.getElementById('open-rules-faq-btn');
  const closeRulesFaqModalBtn = document.getElementById('close-rules-faq-modal-btn');

  if (openRulesFaqBtn && rulesFaqModal) {
    openRulesFaqBtn.addEventListener('click', () => {
      rulesFaqModal.classList.remove('hidden');
    });
  }
  if (closeRulesFaqModalBtn && rulesFaqModal) {
    closeRulesFaqModalBtn.addEventListener('click', () => {
      rulesFaqModal.classList.add('hidden');
    });
  }
  if (rulesFaqModal) {
    rulesFaqModal.addEventListener('click', (e) => {
      if (e.target === rulesFaqModal) {
        rulesFaqModal.classList.add('hidden');
      }
    });
  }

  // --- MODAL LEGAL (AVISO LEGAL, PRIVACIDAD RGPD Y COOKIES / ALMACENAMIENTO LOCAL) ---
  const legalModal = document.getElementById('legal-modal');
  const legalModalTitle = document.getElementById('legal-modal-title');
  const legalModalContent = legalModal ? legalModal.querySelector('.legal-modal-content') : null;
  const openLegalNoticeBtn = document.getElementById('open-legal-notice-btn');
  const openPrivacyBtn = document.getElementById('open-privacy-btn');
  const openCookiesBtn = document.getElementById('open-cookies-btn');
  const cookieConfigBtn = document.getElementById('cookie-config-btn');
  const closeLegalModalBtn = document.getElementById('close-legal-modal-btn');
  const clearLocalDataBtn = document.getElementById('clear-local-data-btn');
  const legalTabBtns = legalModal ? legalModal.querySelectorAll('.legal-tab-btn') : [];
  const legalTabPanels = legalModal ? legalModal.querySelectorAll('[data-legal-panel]') : [];

  const LEGAL_TAB_TITLES = {
    aviso: '⚖️ Aviso Legal y Condiciones de Uso',
    privacidad: '🔒 Política de Privacidad (RGPD)',
    cookies: '🍪 Política de Cookies y Almacenamiento Local'
  };

  function selectLegalTab(tabName) {
    const activeTab = Object.prototype.hasOwnProperty.call(LEGAL_TAB_TITLES, tabName) ? tabName : 'aviso';
    legalTabBtns.forEach((btn) => {
      const isSelected = btn.getAttribute('data-legal-tab') === activeTab;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });
    legalTabPanels.forEach((panel) => {
      const isVisible = panel.getAttribute('data-legal-panel') === activeTab;
      panel.classList.toggle('hidden', !isVisible);
    });
    if (legalModalTitle) {
      legalModalTitle.textContent = LEGAL_TAB_TITLES[activeTab];
    }
    if (legalModalContent) {
      legalModalContent.scrollTop = 0;
    }
  }

  function openLegalModal(tabName = 'aviso') {
    if (!legalModal) return;
    selectLegalTab(tabName);
    if (window.PenaltazoConsent && typeof window.PenaltazoConsent.syncUI === 'function') {
      window.PenaltazoConsent.syncUI();
    }
    legalModal.classList.remove('hidden');
  }

  if (openLegalNoticeBtn) {
    openLegalNoticeBtn.addEventListener('click', () => openLegalModal('aviso'));
  }
  if (openPrivacyBtn) {
    openPrivacyBtn.addEventListener('click', () => openLegalModal('privacidad'));
  }
  if (openCookiesBtn) {
    openCookiesBtn.addEventListener('click', () => openLegalModal('cookies'));
  }
  if (cookieConfigBtn) {
    cookieConfigBtn.addEventListener('click', () => openLegalModal('cookies'));
  }
  window.addEventListener('penaltazo:consent-changed', (ev) => {
    const detail = ev && ev.detail ? ev.detail : {};
    if (!detail.userInitiated) return;
    if (detail.state === 'granted') {
      showToast('✅ Preferencia guardada: analítica activada.');
    } else if (detail.state === 'denied') {
      showToast('🚫 Preferencia guardada: analítica desactivada.');
    }
  });
  legalTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectLegalTab(btn.getAttribute('data-legal-tab'));
    });
  });
  if (clearLocalDataBtn) {
    clearLocalDataBtn.addEventListener('click', () => {
      try {
        ['penaltazo_player_name', 'penaltazo_theme', 'penaltazo_muted', 'penaltazo_team_kit', 'penaltazo_cookie_consent'].forEach((key) => {
          localStorage.removeItem(key);
        });
      } catch (e) {}
      try {
        ['penaltazo_client_id', 'penaltazo_active_tournament'].forEach((key) => {
          sessionStorage.removeItem(key);
        });
      } catch (e) {}
      if (window.PenaltazoConsent && typeof window.PenaltazoConsent.resetConsent === 'function') {
        window.PenaltazoConsent.resetConsent();
      }
      if (playerNameInput) {
        playerNameInput.value = '';
      }
      document.body.setAttribute('data-theme', 'pcfutbol');
      if (themeSelect) {
        themeSelect.value = 'pcfutbol';
      }
      if (window.soundEngine && typeof window.soundEngine.resetMutePreference === 'function') {
        window.soundEngine.resetMutePreference();
      }
      if (soundToggleBtn) {
        soundToggleBtn.innerHTML = '🔊';
        soundToggleBtn.setAttribute('title', 'Sonido activado');
      }
      showToast('🗑️ Tus datos locales guardados en este navegador han sido eliminados.');
    });
  }
  if (closeLegalModalBtn && legalModal) {
    closeLegalModalBtn.addEventListener('click', () => {
      legalModal.classList.add('hidden');
    });
  }
  if (legalModal) {
    legalModal.addEventListener('click', (e) => {
      if (e.target === legalModal) {
        legalModal.classList.add('hidden');
      }
    });
  }

  // --- INICIALIZACIÓN SEGURA DE BLOQUES GOOGLE ADSENSE ---
  // Cambia a true si deseas volver a mostrar los espacios reservados mientras no haya ca-pub real.
  const SHOW_AD_PLACEHOLDERS = false;

  function initAdSenseSlots() {
    if (SHOW_AD_PLACEHOLDERS) {
      document.body.removeAttribute('data-ad-placeholders');
    } else {
      document.body.setAttribute('data-ad-placeholders', 'hidden');
    }
    try {
      const adSlots = document.querySelectorAll('ins.adsbygoogle');
      adSlots.forEach((slot) => {
        const client = slot.getAttribute('data-ad-client') || '';
        // Solo empujar si el usuario ya ha puesto su ca-pub real (distinto del placeholder 0000000000000000)
        if (client && !client.includes('0000000000000000') && !slot.getAttribute('data-adsbygoogle-status')) {
          const container = slot.closest('.ad-slot-container');
          if (container) container.classList.add('ad-slot-active');
          (window.adsbygoogle = window.adsbygoogle || []).push({});
          const placeholder = slot.parentElement?.querySelector('.ad-placeholder-banner');
          if (placeholder) placeholder.style.display = 'none';
        }
      });
    } catch (err) {
      // AdBlocker activo o AdSense aún no configurado
    }
  }

  initAdSenseSlots();
});
