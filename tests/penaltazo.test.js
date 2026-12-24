'use strict';

// Acortar el periodo de gracia de desconexión en torneos antes de cargar el servidor
process.env.TOURNAMENT_DISCONNECT_GRACE_MS = '150';

const { test, describe, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { io: Client } = require('socket.io-client');

const {
  server,
  io,
  rooms,
  tournamentManager,
  sanitizeDisplayName,
  createNewGameRoom,
  resolveTurn,
  pruneInactiveRooms,
  clearTurnTimer
} = require('../server');

let baseUrl = '';
const openClients = new Set();

function connectClient() {
  const socket = Client(baseUrl, {
    transports: ['websocket'],
    reconnection: false,
    forceNew: true
  });
  openClients.add(socket);
  socket.once('disconnect', () => openClients.delete(socket));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Tiempo agotado al conectar socket')), 3000);
    socket.once('connect', () => {
      clearTimeout(timer);
      resolve(socket);
    });
    socket.once('connect_error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

function waitForEvent(socket, eventName, timeoutMs = 4000, predicate = null) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(eventName, handler);
      reject(new Error(`Tiempo agotado esperando "${eventName}"`));
    }, timeoutMs);
    function handler(data) {
      if (!predicate || predicate(data)) {
        clearTimeout(timer);
        socket.off(eventName, handler);
        resolve(data);
      }
    }
    socket.on(eventName, handler);
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanupState() {
  for (const socket of Array.from(openClients)) {
    try {
      socket.disconnect();
    } catch (_) {}
    openClients.delete(socket);
  }
  for (const [, room] of rooms) {
    clearTurnTimer(room);
  }
  rooms.clear();
  tournamentManager.tournaments.clear();
}

before(async () => {
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

afterEach(() => {
  cleanupState();
});

after(async () => {
  cleanupState();
  await new Promise((resolve) => io.close(resolve));
  if (typeof server.closeAllConnections === 'function') {
    server.closeAllConnections();
  }
  if (server.listening) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('Penaltazo - Pruebas automáticas', () => {
  test('A3: sanitización de apodos y nombres de torneo y límite de longitud', () => {
    assert.equal(
      sanitizeDisplayName('<script>alert("x")</script>Leo', 'Jugador', 15),
      'scriptalert(x)/'
    );
    assert.equal(
      sanitizeDisplayName('  <b>Ana</b>   &  "1"  ', 'Jugador', 15),
      'bAna/b 1'
    );
    assert.equal(sanitizeDisplayName('<>&"\'\x00', 'Fallback', 15), 'Fallback');
    assert.equal(sanitizeDisplayName('A'.repeat(40), 'Fallback', 15).length, 15);

    const t = tournamentManager.createTournament({
      id: 'COPA-TST-111',
      hostSocketId: 'sock_host',
      hostName: '<img src=x onerror=alert(1)>Carlos',
      clientId: 'cid_host',
      size: 4,
      name: '<script>Copa Muy Larga Eliminatoria</script>',
      penaltiesPerPlayer: 0
    });
    assert.ok(!t.name.includes('<') && !t.name.includes('>') && t.name.length <= 22);
    assert.ok(!t.participants[0].name.includes('<') && !t.participants[0].name.includes('>') && t.participants[0].name.length <= 15);
  });

  test('B1: endpoints /api/health y /healthz responden 200 OK con status ok', async () => {
    for (const ep of ['/api/health', '/healthz']) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.equal(res.status, 200, `${ep} debe devolver HTTP 200`);
      const body = await res.json();
      assert.equal(body.status, 'ok');
      assert.equal(typeof body.rooms, 'number');
      assert.equal(typeof body.tournaments, 'number');
    }
  });

  test('A4: submit_choice rechaza coordenadas inválidas e impide sobrescribir elección', async () => {
    const c1 = await connectClient();
    const c2 = await connectClient();
    const roomId = 'VAL-123';

    const g1 = waitForEvent(c1, 'game_started');
    const g2 = waitForEvent(c2, 'game_started');
    c1.emit('join_room', { roomId, playerName: 'Uno', penaltiesPerPlayer: 3, clientId: 'cid_1' });
    await waitForEvent(c1, 'joined_room');
    c2.emit('join_room', { roomId, playerName: 'Dos', penaltiesPerPlayer: 3, clientId: 'cid_2' });
    await Promise.all([g1, g2]);

    const room = rooms.get(roomId);
    assert.ok(room);

    // Inválidas
    c1.emit('submit_choice', { row: NaN, col: 1 });
    c1.emit('submit_choice', { row: 0.5, col: 1 });
    c1.emit('submit_choice', { row: -1, col: 0 });
    c1.emit('submit_choice', { row: 2, col: 0 });
    c1.emit('submit_choice', { row: 0, col: 3 });
    c1.emit('submit_choice', { row: '0', col: 1 });
    await delay(80);
    assert.equal(room.choices.P1, null);

    // Primera elección válida
    const confirmedFirst = waitForEvent(c1, 'choice_confirmed', 2000, (d) => d.role === 'P1');
    c1.emit('submit_choice', { row: 0, col: 2 });
    await confirmedFirst;
    assert.deepEqual(room.choices.P1, { row: 0, col: 2 });

    // Segundo intento de sobrescritura debe ignorarse
    c1.emit('submit_choice', { row: 1, col: 1 });
    await delay(80);
    assert.deepEqual(room.choices.P1, { row: 0, col: 2 });
  });

  test('Reglas de tanda: victoria matemática (3 y 5 penaltis) y muerte súbita', () => {
    const origRandom = Math.random;
    Math.random = () => 0.99; // Sin palo/fuera
    try {
      // 3 penaltis: P1 mete 2 (centro raso = 1,1), P2 falla 2 -> tras turno 3 P1 gana 2-0 matemáticamente
      const room3 = createNewGameRoom('MATH-3', 3);
      room3.players = [
        { id: 'a', clientId: 'a', role: 'P1', name: 'P1', connected: true, isBot: false },
        { id: 'b', clientId: 'b', role: 'P2', name: 'P2', connected: true, isBot: false }
      ];
      room3.state = 'playing';

      const play = (r, sChoice, kChoice) => {
        const isP1Shooter = (r.turnIndex % 2 === 0);
        r.choices.P1 = isP1Shooter ? sChoice : kChoice;
        r.choices.P2 = isP1Shooter ? kChoice : sChoice;
        r.state = 'playing';
        resolveTurn(r);
      };

      // Turno 0: P1 gol (1-0)
      play(room3, { row: 1, col: 1 }, { row: 0, col: 0 });
      assert.equal(room3.state, 'resolving');
      // Turno 1: P2 falla (1-0)
      play(room3, { row: 1, col: 1 }, { row: 1, col: 1 });
      // Turno 2: P1 gol (2-0)
      play(room3, { row: 1, col: 1 }, { row: 0, col: 0 });
      assert.equal(room3.state, 'resolving');
      // Turno 3: P2 falla (2-0, solo queda 1 tiro a P2 -> máx 1 < 2 -> victoria matemática de P1)
      play(room3, { row: 1, col: 1 }, { row: 1, col: 1 });
      assert.equal(room3.state, 'game_over');
      assert.equal(room3.lastWinnerRole, 'P1');
      clearTurnTimer(room3);

      // 5 penaltis: P1 mete 3, P2 falla 3 -> tras turno 5 (rem1=2, rem2=2), 3 > 0 + 2 -> victoria matemática
      const room5 = createNewGameRoom('MATH-5', 5);
      room5.players = [...room3.players];
      room5.state = 'playing';
      for (let i = 0; i < 3; i++) {
        play(room5, { row: 1, col: 1 }, { row: 0, col: 0 }); // P1 gol
        play(room5, { row: 1, col: 1 }, { row: 1, col: 1 }); // P2 parado
      }
      assert.equal(room5.state, 'game_over');
      assert.equal(room5.lastWinnerRole, 'P1');
      clearTurnTimer(room5);

      // Muerte súbita directa (penaltiesPerPlayer = 0): empate en ronda 1 -> ronda 2 -> P1 gana
      const roomSD = createNewGameRoom('MATH-SD', 0);
      roomSD.players = [...room3.players];
      roomSD.state = 'playing';
      play(roomSD, { row: 1, col: 1 }, { row: 0, col: 0 }); // P1 gol (1-0)
      assert.equal(roomSD.state, 'resolving'); // no termina hasta pareja completa
      play(roomSD, { row: 1, col: 1 }, { row: 0, col: 0 }); // P2 gol (1-1)
      assert.equal(roomSD.suddenDeathRound, 2);
      play(roomSD, { row: 1, col: 1 }, { row: 0, col: 0 }); // P1 gol (2-1)
      play(roomSD, { row: 1, col: 1 }, { row: 1, col: 1 }); // P2 parado (2-1)
      assert.equal(roomSD.state, 'game_over');
      assert.equal(roomSD.lastWinnerRole, 'P1');
      clearTurnTimer(roomSD);

      // Empate tras 3 penaltis -> entra en muerte súbita
      const roomTie = createNewGameRoom('TIE-3', 3);
      roomTie.players = [...room3.players];
      roomTie.state = 'playing';
      for (let i = 0; i < 6; i++) {
        play(roomTie, { row: 1, col: 1 }, { row: 0, col: 0 });
      }
      assert.equal(roomTie.isSuddenDeath, true);
      assert.equal(roomTie.suddenDeathRound, 1);
      assert.equal(roomTie.state, 'resolving');
      clearTurnTimer(roomTie);
    } finally {
      Math.random = origRandom;
    }
  });

  test('A5: Rey de la Pista solo permite relevo al ganador mientras siga conectado', async () => {
    const origRandom = Math.random;
    Math.random = () => 0.99;
    try {
      const c1 = await connectClient();
      const c2 = await connectClient();
      const c3 = await connectClient();
      const roomId = 'KOTH-99';

      const g1 = waitForEvent(c1, 'game_started');
      const g2 = waitForEvent(c2, 'game_started');
      c1.emit('join_room', { roomId, playerName: 'Rey', penaltiesPerPlayer: 0, clientId: 'cid_k1' });
      await waitForEvent(c1, 'joined_room');
      c2.emit('join_room', { roomId, playerName: 'Perdedor', penaltiesPerPlayer: 0, clientId: 'cid_k2' });
      await Promise.all([g1, g2]);

      // C3 entra en cola como espectador/retador
      const j3 = waitForEvent(c3, 'joined_room');
      c3.emit('join_room', { roomId, playerName: 'Retador', penaltiesPerPlayer: 0, clientId: 'cid_k3' });
      const joined3 = await j3;
      assert.equal(joined3.role, 'spectator');

      // Ronda 1 muerte súbita: P1 (Rey) marca, P2 (Perdedor) falla -> gana P1
      const room = rooms.get(roomId);
      const t1 = waitForEvent(c1, 'turn_resolved');
      c1.emit('submit_choice', { row: 1, col: 1 });
      c2.emit('submit_choice', { row: 0, col: 0 });
      await t1;
      // Avanzar turno manualmente sin esperar 2.2s
      clearTurnTimer(room);
      room.state = 'playing';

      const t2 = waitForEvent(c1, 'turn_resolved');
      c2.emit('submit_choice', { row: 1, col: 1 });
      c1.emit('submit_choice', { row: 1, col: 1 });
      const res2 = await t2;
      assert.equal(res2.gameOver, true);
      assert.equal(res2.winner, 'P1');

      // Perdedor (P2) intenta forzar relevo -> NO debe ocurrir role_swapped
      let swappedByLoser = false;
      const onSwapLoser = () => { swappedByLoser = true; };
      c1.on('role_swapped', onSwapLoser);
      c2.emit('request_rematch');
      await delay(150);
      assert.equal(swappedByLoser, false);
      c1.off('role_swapped', onSwapLoser);

      // Ganador (P1) sí acepta defender trono -> debe ocurrir role_swapped con Retador
      const swapPromise = waitForEvent(c1, 'role_swapped');
      c1.emit('request_rematch');
      const swapData = await swapPromise;
      assert.equal(swapData.kingRole, 'P1');
      assert.equal(swapData.newChallengerName, 'Retador');
      assert.equal(swapData.p2ClientId, 'cid_k3');
    } finally {
      Math.random = origRandom;
    }
  });

  test('A4 & C3: torneo con camisetas únicas, protección contra suplantación y relevo IA tras desconexión', async () => {
    const host = await connectClient();
    const guest = await connectClient();
    const intruder = await connectClient();

    // Crear torneo de 4 jugadores (Muerte Súbita)
    const createdP = waitForEvent(host, 'tournament_joined');
    host.emit('create_tournament', {
      size: 4,
      name: 'Copa QA',
      playerName: 'Anfitrion',
      penaltiesPerPlayer: 0,
      clientId: 'cid_thost'
    });
    const created = await createdP;
    const tId = created.tournament.id;

    // Entra segundo humano
    const joinedGuestP = waitForEvent(guest, 'tournament_joined');
    guest.emit('join_tournament', {
      tournamentId: tId,
      playerName: 'Invitado',
      clientId: 'cid_tguest'
    });
    await joinedGuestP;

    // Iniciar torneo -> 2 bots rellenan las plazas
    const startedP = waitForEvent(host, 'tournament_started');
    host.emit('start_tournament', { tournamentId: tId, clientId: 'cid_thost' });
    const started = await startedP;

    const kitKeys = started.participants.map((p) => p.kitKey);
    assert.equal(kitKeys.length, 4);
    assert.equal(new Set(kitKeys).size, 4, 'Los 4 participantes deben tener camisetas distintas');

    // Buscar un cruce Humano vs Bot si existe o preparar uno determinista
    const tourneyObj = tournamentManager.getTournament(tId);
    const botParticipant = tourneyObj.participants.find((p) => p.isBot);
    const hostParticipant = tourneyObj.participants.find((p) => p.clientId === 'cid_thost');
    const guestParticipant = tourneyObj.participants.find((p) => p.clientId === 'cid_tguest');

    // Forzar ronda 0 match 0 = Anfitrion vs Bot para verificar suplantación
    const r0m0 = tourneyObj.bracket[0].matches[0];
    const r0m1 = tourneyObj.bracket[0].matches[1];
    const otherBot = tourneyObj.participants.find((p) => p.isBot && p.id !== botParticipant.id);
    r0m0.p1 = hostParticipant;
    r0m0.p2 = botParticipant;
    r0m0.status = 'ready';
    r0m1.p1 = guestParticipant;
    r0m1.p2 = otherBot;
    r0m1.status = 'ready';

    // Un tercero no autorizado intenta entrar al partido Humano vs Bot -> debe recibir 'spectator'
    const intruderJoinedP = waitForEvent(intruder, 'joined_room');
    intruder.emit('enter_tournament_match', {
      tournamentId: tId,
      roundIndex: 0,
      matchIndex: 0,
      clientId: 'cid_intruder',
      playerName: 'Intruso'
    });
    const intruderJoined = await intruderJoinedP;
    assert.equal(intruderJoined.role, 'spectator');

    // El anfitrión entra correctamente a su partido y verifica su camiseta persistente
    const hostJoinedP = waitForEvent(host, 'joined_room');
    const hostStartP = waitForEvent(host, 'game_started');
    host.emit('enter_tournament_match', {
      tournamentId: tId,
      roundIndex: 0,
      matchIndex: 0,
      clientId: 'cid_thost',
      playerName: 'Anfitrion'
    });
    const hostJoined = await hostJoinedP;
    assert.equal(hostJoined.role, 'P1');
    const hostGame = await hostStartP;
    assert.equal(
      hostGame.roomState.players.find((p) => p.role === 'P1').kitKey,
      hostParticipant.kitKey
    );

    // Invitado se desconecta -> tras 150ms de gracia, la IA toma su relevo
    const noticeP = waitForEvent(host, 'tournament_notice', 2000);
    guest.disconnect();
    const notice = await noticeP;
    assert.ok(notice.message.includes('Invitado') && notice.message.includes('IA'));
    assert.equal(guestParticipant.isBot, true);
    assert.ok(guestParticipant.name.endsWith('(IA)'));

    // Limpieza rápida: evitar que el bot simule después del test
    tourneyObj.status = 'completed';
  });

  test('B1: pruneInactiveRooms y pruneInactiveTournaments eliminan caducados y conservan activos', () => {
    const now = Date.now();
    const oldRoom = createNewGameRoom('OLD-111', 5);
    oldRoom.state = 'game_over';
    oldRoom.lastActivityAt = now - 25 * 60 * 1000;
    oldRoom.players = [{ id: 'a', role: 'P1', connected: true, isBot: false }];
    rooms.set('OLD-111', oldRoom);

    const activeRoom = createNewGameRoom('ACT-222', 5);
    activeRoom.state = 'playing';
    activeRoom.lastActivityAt = now - 1000;
    activeRoom.players = [{ id: 'b', role: 'P1', connected: true, isBot: false }];
    rooms.set('ACT-222', activeRoom);

    const prunedRooms = pruneInactiveRooms(now);
    assert.equal(prunedRooms, 1);
    assert.equal(rooms.has('OLD-111'), false);
    assert.equal(rooms.has('ACT-222'), true);

    const oldT = tournamentManager.createTournament({
      id: 'COPA-OLD-111',
      hostSocketId: 's1',
      hostName: 'Old',
      clientId: 'c1',
      size: 4,
      name: 'Vieja'
    });
    oldT.status = 'completed';
    oldT.lastActivityAt = now - 40 * 60 * 1000;

    const activeT = tournamentManager.createTournament({
      id: 'COPA-ACT-222',
      hostSocketId: 's2',
      hostName: 'Act',
      clientId: 'c2',
      size: 4,
      name: 'Activa'
    });
    activeT.lastActivityAt = now - 1000;

    const prunedT = tournamentManager.pruneInactiveTournaments(now);
    assert.equal(prunedT, 1);
    assert.equal(tournamentManager.getTournament('COPA-OLD-111'), undefined);
    assert.ok(tournamentManager.getTournament('COPA-ACT-222'));
  });

  test('A1 & C6: desafío asíncrono codifica xs/xd, admite enlaces antiguos y entra en muerte súbita', async () => {
    // Extraer helpers de encode/decode de main.js para probarlos directamente
    const mainSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'main.js'), 'utf8');
    const helperMatch = mainSrc.match(/function sanitizePlayerNickname[\s\S]*?function decodeAndSanitizeAsyncChallenge[\s\S]*?\n  \}/);
    assert.ok(helperMatch, 'Deben existir las funciones de codificación/decodificación asíncrona en main.js');
    const codecCtx = vm.createContext({ TextEncoder, TextDecoder, btoa, atob, console });
    vm.runInContext(helperMatch[0], codecCtx);

    const encoded = codecCtx.encodeAsyncChallengePayload({
      p: '<b>Mario</b>',
      s: [0, 1, 2, 3, 4],
      d: [5, 4, 3, 2, 1],
      xs: [2, 0, 5],
      xd: [1, 3, 4],
      k: 'carbayon'
    });
    const decoded = codecCtx.decodeAndSanitizeAsyncChallenge(encoded);
    assert.equal(decoded.p, 'bMario/b');
    assert.deepEqual(Array.from(decoded.s), [0, 1, 2, 3, 4]);
    assert.deepEqual(Array.from(decoded.d), [5, 4, 3, 2, 1]);
    assert.deepEqual(Array.from(decoded.xs), [2, 0, 5]);
    assert.deepEqual(Array.from(decoded.xd), [1, 3, 4]);
    assert.equal(decoded.k, 'carbayon');

    // Enlace antiguo sin xs/xd -> deriva reservas deterministas
    const legacyB64 = Buffer.from(JSON.stringify({ p: 'Ana', s: [1, 1, 1, 1, 1], d: [2, 2, 2, 2, 2] })).toString('base64');
    const legacyDecoded = codecCtx.decodeAndSanitizeAsyncChallenge(legacyB64);
    assert.equal(legacyDecoded.xs.length, 3);
    assert.equal(legacyDecoded.xd.length, 3);

    // NetworkManager entra en muerte súbita al empatar tras los 10 turnos regulares
    let nextTimerId = 1;
    const queuedTimers = [];
    const flushTimers = () => {
      while (queuedTimers.length > 0) {
        const fn = queuedTimers.shift();
        fn();
      }
    };
    const netCtx = vm.createContext({
      window: {},
      sessionStorage: { getItem: () => 'cid_test', setItem: () => {} },
      AIOpponent: class { reset() {} },
      setTimeout: (fn) => {
        const id = nextTimerId++;
        queuedTimers.push(fn);
        return id;
      },
      clearTimeout: () => {},
      Math: Object.assign(Object.create(Math), { random: () => 0.99 }),
      console
    });
    const netSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'network.js'), 'utf8');
    vm.runInContext(netSrc, netCtx);

    const net = new netCtx.window.NetworkManager();
    const resolvedEvents = [];
    net.on('turn_resolved', (d) => resolvedEvents.push(d));
    net.initAsyncChallengePlay({
      p: 'Rival',
      s: [1, 1, 1, 1, 1],
      d: [0, 0, 0, 0, 0],
      xs: [1, 1, 1],
      xd: [0, 0, 0]
    }, 'Tu');

    // Jugar los 10 turnos empatando 5-5 (P1 siempre tira a (1,1), P2 para en (0,0); P2 siempre tira a (1,1), P1 para en (0,0))
    for (let i = 0; i < 10; i++) {
      const isP1Shooter = (i % 2 === 0);
      if (isP1Shooter) {
        net.handleAsyncPlayChoice(0, 0);
      } else {
        net.handleAsyncPlayChoice(1, 1);
      }
      flushTimers();
    }
    const turn10 = resolvedEvents[9];
    assert.equal(turn10.gameOver, false, 'Un empate 5-5 debe abrir muerte súbita en vez de terminar en tie');
    assert.equal(turn10.nextIsSuddenDeath, true);
    assert.equal(turn10.nextSuddenDeathRound, 1);
    assert.equal(turn10.winner, null);

    // Ronda 1 muerte súbita: P1 mete, P2 falla -> gana P1
    net.handleAsyncPlayChoice(0, 0); // P1 mete (6-5)
    flushTimers();
    net.handleAsyncPlayChoice(0, 0); // P2 tira a (0,0) donde P1 para (6-5)
    flushTimers();
    const turn12 = resolvedEvents[11];
    assert.equal(turn12.gameOver, true);
    assert.equal(turn12.winner, 'P1');
  });

  test('Legal/Privacidad: cabeceras HTTP de seguridad y textos obligatorios RGPD/LSSI-CE', async () => {
    for (const route of ['/', '/api/health']) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, `${route} debe responder 200`);
      assert.equal(res.headers.get('x-powered-by'), null, `${route} no debe exponer x-powered-by`);
      assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
      const pp = res.headers.get('permissions-policy') || '';
      assert.ok(pp.includes('camera=()'), 'Permissions-Policy debe restringir camera');
      assert.ok(pp.includes('microphone=()'), 'Permissions-Policy debe restringir microphone');
      assert.ok(pp.includes('geolocation=()'), 'Permissions-Policy debe restringir geolocation');
    }

    const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
    const mainJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'main.js'), 'utf8');

    assert.ok(html.includes('penaltazo.the.game@gmail.com'), 'Debe aparecer el correo público de contacto');
    assert.ok(html.includes('https://www.aepd.es'), 'Debe aparecer el enlace a la AEPD');
    assert.ok(html.includes('data-legal-tab="aviso"'), 'Debe existir la pestaña aviso');
    assert.ok(html.includes('data-legal-tab="privacidad"'), 'Debe existir la pestaña privacidad');
    assert.ok(html.includes('data-legal-tab="cookies"'), 'Debe existir la pestaña cookies');
    assert.ok(html.includes('id="clear-local-data-btn"'), 'Debe existir el botón de borrado local');
    assert.ok(mainJs.includes("getElementById('clear-local-data-btn')"), 'main.js debe enlazar el botón de borrado');

    assert.ok(!html.includes('CR7'), 'No debe quedar placeholder CR7');
    assert.ok(!html.includes('Champions de Amigos'), 'No debe quedar placeholder Champions de Amigos');
    assert.ok(!html.includes('DoubleClick'), 'No debe quedar mención inexacta a DoubleClick');
    assert.ok(!html.includes('href="/ads.txt"'), 'No debe quedar enlace visible a /ads.txt en el footer');
  });

  test('Search Console y GTM: Consent Mode v2 Básico, banner AEPD y exclusión cross-origin en SW', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const liveHtml = await res.text();
    const gscTag = '<meta name="google-site-verification" content="7uKXZ9ND7u8kGgwXU3GqHpAn3bfL5cqeFR93N579O40" />';
    assert.ok(liveHtml.includes(gscTag), 'GET / debe incluir la etiqueta de Google Search Console');
    assert.ok(liveHtml.includes("analytics_storage: 'denied'"), 'Debe inicializar analytics_storage en denied');
    assert.ok(liveHtml.includes('id="cookie-consent-banner"'), 'Debe existir el banner de cookies');
    assert.ok(liveHtml.includes('id="cookie-accept-btn"'), 'Debe existir botón aceptar en el banner');
    assert.ok(liveHtml.includes('id="cookie-reject-btn"'), 'Debe existir botón rechazar en el banner');
    assert.ok(liveHtml.includes('id="cookie-config-btn"'), 'Debe existir enlace configurar en el banner');
    assert.ok(liveHtml.includes('GTM-ND5TQ7BW'), 'Debe declarar GTM-ND5TQ7BW en los textos legales');
    assert.ok(!/<script[^>]+googletagmanager\.com/i.test(liveHtml), 'No debe cargar GTM estáticamente en <script>');
    assert.ok(!/<iframe[^>]+googletagmanager\.com/i.test(liveHtml), 'No debe incluir <iframe ns.html> estático de GTM');

    const swSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'sw.js'), 'utf8');
    assert.ok(swSrc.includes('url.origin !== self.location.origin'), 'sw.js debe ignorar orígenes externos');
    assert.ok(swSrc.includes("'/js/consent.js'"), 'sw.js debe precachear /js/consent.js');

    // Simular ejecución aislada de public/js/consent.js en vm
    const consentSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'consent.js'), 'utf8');
    const storageData = new Map();
    const storageWrites = [];
    const appendedScripts = [];
    const makeClassList = (initial = []) => {
      const set = new Set(initial);
      return {
        add: (c) => set.add(c),
        remove: (c) => set.delete(c),
        toggle: (c, force) => {
          const next = typeof force === 'boolean' ? force : !set.has(c);
          if (next) set.add(c);
          else set.delete(c);
          return next;
        },
        contains: (c) => set.has(c)
      };
    };
    const makeEl = (id, classes = []) => ({
      id,
      classList: makeClassList(classes),
      textContent: '',
      attributes: {},
      setAttribute(k, v) { this.attributes[k] = String(v); },
      addEventListener() {}
    });
    const elements = {
      'cookie-consent-banner': makeEl('cookie-consent-banner', ['hidden']),
      'cookie-consent-status': makeEl('cookie-consent-status', ['status-pending']),
      'cookie-accept-btn': makeEl('cookie-accept-btn'),
      'cookie-reject-btn': makeEl('cookie-reject-btn'),
      'modal-accept-analytics-btn': makeEl('modal-accept-analytics-btn'),
      'modal-reject-analytics-btn': makeEl('modal-reject-analytics-btn')
    };
    const cookieWrites = [];
    const mockDocument = {
      readyState: 'complete',
      getElementById: (id) => elements[id] || null,
      querySelector: (sel) => {
        if (sel.includes('data-gtm-id="GTM-ND5TQ7BW"')) {
          return appendedScripts.find((s) => s.attributes['data-gtm-id'] === 'GTM-ND5TQ7BW') || null;
        }
        return null;
      },
      createElement: (tag) => ({
        tag,
        async: false,
        src: '',
        attributes: {},
        setAttribute(k, v) { this.attributes[k] = String(v); }
      }),
      head: {
        appendChild: (node) => { appendedScripts.push(node); }
      },
      addEventListener() {},
      get cookie() { return '_ga=GA1.1.123; _ga_TEST=GS1.1.999'; },
      set cookie(val) { cookieWrites.push(val); }
    };
    const mockWindow = {
      dataLayer: [],
      gtagCalls: [],
      gtag(...args) {
        this.gtagCalls.push(args);
        this.dataLayer.push(args);
      },
      location: { hostname: 'penaltazo.cloud.run' },
      dispatchEvent() {}
    };
    const ctx = vm.createContext({
      window: mockWindow,
      document: mockDocument,
      localStorage: {
        getItem: (k) => (storageData.has(k) ? storageData.get(k) : null),
        setItem: (k, v) => { storageWrites.push([k, v]); storageData.set(k, v); },
        removeItem: (k) => { storageData.delete(k); }
      },
      CustomEvent: class { constructor(name, opts) { this.name = name; this.detail = opts && opts.detail; } },
      Date,
      JSON,
      Number,
      Boolean,
      console
    });
    vm.runInContext(consentSrc, ctx);

    const consent = mockWindow.PenaltazoConsent;
    // 1. Visita limpia: pendiente, 0 escrituras en localStorage, banner visible, 0 scripts GTM
    assert.equal(consent.getConsentState(), 'pending');
    assert.equal(storageWrites.length, 0, 'No debe escribir en localStorage antes de que el usuario elija');
    assert.equal(elements['cookie-consent-banner'].classList.contains('hidden'), false, 'El banner debe mostrarse en visita limpia');
    assert.equal(appendedScripts.length, 0, 'No debe inyectar GTM antes de aceptar');

    // 2. Rechazar: persiste false, oculta banner, update denied, 0 scripts GTM
    consent.rejectAnalytics();
    assert.equal(consent.getConsentState(), 'denied');
    assert.equal(elements['cookie-consent-banner'].classList.contains('hidden'), true);
    assert.equal(appendedScripts.length, 0, 'No debe inyectar GTM tras rechazar');
    assert.equal(mockWindow.gtagCalls.at(-1)[2].analytics_storage, 'denied');
    assert.ok(cookieWrites.some((c) => c.startsWith('_ga=;')), 'Debe expirar cookie _ga al rechazar');

    // 3. Aceptar: persiste true, oculta banner, update granted, inyecta GTM exactamente 1 vez
    consent.acceptAnalytics();
    assert.equal(consent.getConsentState(), 'granted');
    assert.equal(elements['cookie-consent-banner'].classList.contains('hidden'), true);
    assert.equal(mockWindow.gtagCalls.at(-1)[2].analytics_storage, 'granted');
    assert.equal(appendedScripts.length, 1);
    assert.equal(appendedScripts[0].src, 'https://www.googletagmanager.com/gtm.js?id=GTM-ND5TQ7BW');
    consent.acceptAnalytics();
    assert.equal(appendedScripts.length, 1, 'No debe duplicar el script de GTM');

    // 4. Reset: borra clave, vuelve a pending y muestra el banner
    consent.resetConsent();
    assert.equal(storageData.has('penaltazo_cookie_consent'), false);
    assert.equal(consent.getConsentState(), 'pending');
    assert.equal(mockWindow.gtagCalls.at(-1)[2].analytics_storage, 'denied');
    assert.equal(elements['cookie-consent-banner'].classList.contains('hidden'), false);
  });

  test('Selector de tema siempre accesible en partida, con scroll y sobre modales', () => {
    const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'style.css'), 'utf8');
    assert.ok(
      !css.includes('body:has(#game-screen:not(.hidden)) .theme-selector-wrapper'),
      'No debe ocultarse .theme-selector-wrapper durante la partida en móvil'
    );
    const headerMatch = css.match(/\.app-header\s*\{[^}]*\}/);
    assert.ok(headerMatch, 'Debe existir la regla base .app-header');
    assert.ok(headerMatch[0].includes('position: sticky;'), '.app-header debe usar position: sticky');
    assert.ok(headerMatch[0].includes('z-index: 120;'), '.app-header debe usar z-index: 120 sobre .modal-overlay');
  });

  test('Torneo: inicio automático al completarse todas las plazas con jugadores humanos', async () => {
    const p1 = await connectClient();
    const p2 = await connectClient();
    const p3 = await connectClient();
    const p4 = await connectClient();
    const p5 = await connectClient();

    let earlyStart = false;
    p1.on('tournament_started', () => { earlyStart = true; });

    const createdP = waitForEvent(p1, 'tournament_joined');
    p1.emit('create_tournament', {
      size: 4,
      name: 'Copa Full',
      playerName: 'Uno',
      penaltiesPerPlayer: 3,
      clientId: 'cid_auto_1'
    });
    const created = await createdP;
    const tId = created.tournament.id;

    // Entran jugadores 2 y 3 -> el torneo debe seguir en lobby
    const j2P = waitForEvent(p2, 'tournament_joined');
    p2.emit('join_tournament', { tournamentId: tId, playerName: 'Dos', clientId: 'cid_auto_2' });
    await j2P;

    const j3P = waitForEvent(p3, 'tournament_joined');
    p3.emit('join_tournament', { tournamentId: tId, playerName: 'Tres', clientId: 'cid_auto_3' });
    await j3P;

    await delay(50);
    assert.equal(earlyStart, false, 'No debe arrancar antes de llenarse las 4 plazas');
    assert.equal(tournamentManager.getTournament(tId).status, 'lobby');

    // Entra jugador 4 -> se llenan las 4 plazas y los 4 reciben tournament_started automáticamente
    const s1P = waitForEvent(p1, 'tournament_started');
    const s2P = waitForEvent(p2, 'tournament_started');
    const s3P = waitForEvent(p3, 'tournament_started');
    const j4P = waitForEvent(p4, 'tournament_joined');
    const s4P = waitForEvent(p4, 'tournament_started');

    p4.emit('join_tournament', { tournamentId: tId, playerName: 'Cuatro', clientId: 'cid_auto_4' });

    const [joined4, started1, started2, started3, started4] = await Promise.all([j4P, s1P, s2P, s3P, s4P]);
    assert.equal(joined4.tournament.id, tId);

    for (const started of [started1, started2, started3, started4]) {
      assert.equal(started.id, tId);
      assert.equal(started.status, 'in_progress');
      assert.equal(started.autoStarted, true);
      assert.equal(started.participants.length, 4);
      assert.equal(started.participants.filter((p) => p.isBot).length, 0, 'No debe añadir bots cuando se llena con humanos');
      assert.equal(new Set(started.participants.map((p) => p.kitKey)).size, 4, 'Los 4 humanos deben conservar camisetas únicas');
      assert.equal(started.bracket[0].matches.length, 2);
      assert.ok(started.bracket[0].matches.every((m) => m.status === 'ready'));
    }

    // Un 5.º jugador intentando entrar debe ser rechazado
    const err5P = waitForEvent(p5, 'tournament_error');
    p5.emit('join_tournament', { tournamentId: tId, playerName: 'Cinco', clientId: 'cid_auto_5' });
    const err5 = await err5P;
    assert.ok(err5.message.includes('comenzado') || err5.message.includes('completo'));
  });

  test('Torneo: animación de celebración de campeón (canvas, trofeo, fanfarria y sin duplicados)', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
    const audioSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'audio.js'), 'utf8');
    const tourneySrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'tournament.js'), 'utf8');
    const kitsMod = require('../public/js/kits');

    assert.ok(html.includes('id="champion-celebration-canvas"'), 'Debe existir el canvas de celebración');
    assert.ok(audioSrc.includes('playTournamentChampionFanfare()'), 'audio.js debe incluir playTournamentChampionFanfare()');

    const makeClassList = (initial = []) => {
      const set = new Set(initial);
      return {
        add: (...cls) => cls.forEach((c) => set.add(c)),
        remove: (...cls) => cls.forEach((c) => set.delete(c)),
        contains: (c) => set.has(c)
      };
    };

    let fanfareCalls = 0;
    let rafCalls = 0;
    let cancelledRaf = false;
    const champCard = { classList: makeClassList(['modal-card', 'champ-card']), offsetWidth: 400 };
    const championModal = {
      classList: makeClassList(['modal-overlay', 'hidden']),
      querySelector: (sel) => (sel === '.champ-card' ? champCard : null)
    };
    const championNameEl = {
      innerHTML: '',
      querySelector: () => null
    };
    const championPodiumEl = { innerHTML: '' };
    const canvasCtx = {
      clearRect() {},
      setTransform() {},
      save() {},
      restore() {},
      translate() {},
      rotate() {},
      scale() {},
      fillRect() {},
      beginPath() {},
      arc() {},
      lineTo() {},
      closePath() {},
      fill() {}
    };
    const celebrationCanvas = {
      width: 0,
      height: 0,
      getContext: () => canvasCtx
    };

    const elements = {
      'tournament-champion-modal': championModal,
      'tourney-champion-name': championNameEl,
      'tourney-podium-details': championPodiumEl,
      'champion-celebration-canvas': celebrationCanvas
    };

    const mockWindow = {
      innerWidth: 1280,
      innerHeight: 800,
      devicePixelRatio: 1,
      PENALTAZO_KITS: kitsMod,
      soundEngine: {
        playTournamentChampionFanfare() { fanfareCalls++; }
      },
      matchMedia: () => ({ matches: false }),
      addEventListener() {},
      removeEventListener() {}
    };

    const ctx = vm.createContext({
      window: mockWindow,
      document: { getElementById: (id) => elements[id] || null },
      requestAnimationFrame: () => { rafCalls++; return 42; },
      cancelAnimationFrame: () => { cancelledRaf = true; },
      setTimeout: () => 99,
      clearTimeout() {},
      Math,
      Array,
      Set,
      console
    });
    vm.runInContext(tourneySrc, ctx);

    const view = new mockWindow.TournamentView({});
    view.setTournamentData(null, 's1', true, 'cid_champ', 'Legnatore');
    const finishedTourney = {
      id: 'COPA-WIN-777',
      name: 'Copa Leyendas',
      status: 'completed',
      champion: { id: 's1', clientId: 'cid_champ', name: 'Legnatore', isBot: false, kitKey: 'blaugrana' },
      runnerUp: { id: 'b1', name: 'Cristiano Rolando', isBot: true, kitKey: 'merengue' }
    };

    view.showChampionModal(finishedTourney);
    assert.equal(championModal.classList.contains('hidden'), false);
    assert.equal(champCard.classList.contains('champ-celebrating'), true);
    assert.ok(championNameEl.innerHTML.includes('champ-sunburst'), 'Debe renderizar rayos dorados detrás del trofeo');
    assert.ok(championNameEl.innerHTML.includes('¡¡ERES EL CAMPEÓN!!'), 'Debe personalizar el título si gana el jugador');
    assert.ok(championNameEl.innerHTML.includes('Copa Leyendas'), 'Debe mostrar el nombre del torneo');
    assert.ok(championPodiumEl.innerHTML.includes('kit-mini-jersey'), 'El podio debe mostrar las mini camisetas');
    assert.equal(fanfareCalls, 1);
    assert.equal(rafCalls, 1);
    assert.ok(view._celebrationParticles.length > 80, 'Debe lanzar partículas de confeti y fuegos artificiales');

    // Llamar de nuevo para el mismo torneo no debe duplicar la fanfarria ni reiniciar el bucle
    view.showChampionModal(finishedTourney);
    assert.equal(fanfareCalls, 1, 'No debe duplicar la fanfarria si ya se está celebrando el mismo torneo');
    assert.equal(rafCalls, 1);

    // Detener la celebración limpia RAF y partículas
    view.stopChampionCelebration();
    assert.equal(cancelledRaf, true);
    assert.equal(view._celebrationParticles.length, 0);
  });
});
