/**
 * Gestor de torneos eliminatorios (4, 8 y 16 participantes).
 * Genera cuadros, rellena huecos vacíos con bots de nombres cómicos
 * y gestiona el avance de rondas hasta coronar al campeón.
 */

const { TEAM_KITS, pickDistinctKit, isValidKitKey } = require('./public/js/kits');

const FUNNY_BOT_NAMES = [
  'Cristiano Rolando 🇵🇹',
  'Leo Missi 🇦🇷',
  'Kylian Empapé 🇫🇷',
  'Erling Jamón 🇳🇴',
  'Dibu Martillo 🧤',
  'Iker Casi-llas 🧤',
  'Luka Modricito 🇭🇷',
  'Zidán con Pelazo 🇫🇷',
  'Vini con Queso 🇧🇷',
  'Lewandogski 🇵🇱',
  'Cholo Furioso 🇦🇷',
  'Karim Benzemago 🇫🇷',
  'Pedri Pan 🇪🇸',
  'Gaviota Gavi 🇪🇸',
  'Cortois de Palo 🧤',
  'Neymar Rodando 🇧🇷',
  'Puyol de Piedra 🇪🇸',
  'Ronalgordito 🇧🇷',
  'Bekam Gomina 🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'Iniesta Pelón 🇪🇸',
  'Ramos Roja 🟥',
  'Griezmann Chef 🇫🇷',
  'Suárez Bocado 🇺🇾',
  'Ter Stegen Muro 🧤',
  'Fede Halcón 🇺🇾',
  'Kroos Cartabón 🇩🇪',
  'Lamine Tamal 🇪🇸',
  'Bellingjamón 🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'Julián Arañita 🕷️',
  'Drogba-uette 🇨🇮'
];

function sanitizeText(raw, fallback = '', maxLen = 15) {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[<>"'&\x00-\x1F\x7F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
}

class TournamentManager {
  constructor() {
    this.tournaments = new Map();
  }

  sanitizeText(raw, fallback = '', maxLen = 15) {
    return sanitizeText(raw, fallback, maxLen);
  }

  assignUniqueTournamentKit(tournament) {
    const usedKeys = [];
    const usedFamilies = [];
    if (tournament && Array.isArray(tournament.participants)) {
      for (const p of tournament.participants) {
        if (p && isValidKitKey(p.kitKey)) {
          usedKeys.push(p.kitKey);
          usedFamilies.push(TEAM_KITS[p.kitKey].colorFamily);
        }
      }
    }
    return pickDistinctKit(usedKeys, usedFamilies);
  }

  generateTournamentId() {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const numbers = '23456789';
    let code = '';
    do {
      code = 'COPA-';
      for (let i = 0; i < 3; i++) code += letters.charAt(Math.floor(Math.random() * letters.length));
      code += '-';
      for (let i = 0; i < 3; i++) code += numbers.charAt(Math.floor(Math.random() * numbers.length));
    } while (this.tournaments.has(code));
    return code;
  }

  createTournament({ id, hostSocketId, hostName, clientId, size = 8, name = 'Copa Penaltazo', penaltiesPerPlayer = 5 }) {
    const tournamentId = id || this.generateTournamentId();
    const tournamentSize = [4, 8, 16].includes(Number(size)) ? Number(size) : 8;
    const basePenalties = [0, 3, 5].includes(Number(penaltiesPerPlayer)) ? Number(penaltiesPerPlayer) : 5;
    const hostEffectiveClientId = clientId || hostSocketId;
    const safeTournamentName = sanitizeText(name, `Copa Penaltazo #${Math.floor(100 + Math.random() * 900)}`, 22);
    const safeHostName = sanitizeText(hostName, 'Anfitrión', 15);
    const now = Date.now();

    const tournament = {
      id: tournamentId,
      name: safeTournamentName,
      size: tournamentSize,
      penaltiesPerPlayer: basePenalties,
      status: 'lobby', // 'lobby' | 'in_progress' | 'completed'
      hostSocketId,
      hostClientId: hostEffectiveClientId,
      lastActivityAt: now,
      participants: [
        {
          id: hostSocketId,
          socketId: hostSocketId,
          clientId: hostEffectiveClientId,
          name: safeHostName,
          isBot: false,
          isHost: true,
          connected: true,
          kitKey: pickDistinctKit()
        }
      ],
      bracket: [], // rondas con partidos
      currentRoundIndex: 0,
      champion: null,
      runnerUp: null
    };

    this.tournaments.set(tournamentId, tournament);
    return tournament;
  }

  getTournament(id) {
    return this.tournaments.get(id);
  }

  joinTournament({ tournamentId, socketId, playerName, clientId }) {
    const tournament = this.tournaments.get(tournamentId);
    if (!tournament) return { success: false, error: 'Torneo no encontrado' };

    const cleanName = sanitizeText(playerName, '', 15);
    const effectiveClientId = clientId || null;
    tournament.lastActivityAt = Date.now();

    // 1. Comprobar si ya estaba dentro por clientId, por socketId o por nombre personalizado no genérico
    const isGenericName = !cleanName || /^jugador\s*\d*$/i.test(cleanName);
    const existing = tournament.participants.find(p => {
      if (p.isBot) return false;
      // Si ambos tienen clientId asignado, la comparación por clientId es unívoca y definitiva
      if (effectiveClientId && p.clientId) {
        return p.clientId === effectiveClientId;
      }
      if (p.socketId === socketId) return true;
      if (!isGenericName && cleanName && p.name && p.name.toLowerCase() === cleanName.toLowerCase()) return true;
      return false;
    });

    if (existing) {
      const oldId = existing.id;
      existing.id = socketId;
      existing.socketId = socketId;
      if (effectiveClientId) existing.clientId = effectiveClientId;
      if (cleanName && (!existing.name || existing.name.startsWith('Jugador '))) {
        existing.name = cleanName;
      }
      if (!isValidKitKey(existing.kitKey)) {
        existing.kitKey = this.assignUniqueTournamentKit(tournament);
      }
      existing.connected = true;

      // Si el anfitrión reconectó, actualizar hostSocketId para que pueda iniciar el torneo sin trabas
      if (existing.isHost) {
        tournament.hostSocketId = socketId;
        if (effectiveClientId) tournament.hostClientId = effectiveClientId;
      }

      // Actualizar también las referencias dentro del cuadro (bracket) si el torneo ya ha empezado
      if (tournament.bracket) {
        for (const round of tournament.bracket) {
          for (const match of round.matches) {
            if (match.p1 && !match.p1.isBot) {
              const matchP1ClientId = match.p1.clientId && effectiveClientId && match.p1.clientId === effectiveClientId;
              const matchP1OldId = match.p1.id === oldId;
              const matchP1Name = !isGenericName && match.p1.name && match.p1.name.toLowerCase() === existing.name.toLowerCase();
              if (matchP1ClientId || matchP1OldId || matchP1Name) {
                match.p1.id = socketId;
                match.p1.socketId = socketId;
                if (effectiveClientId) match.p1.clientId = effectiveClientId;
                match.p1.kitKey = existing.kitKey;
                match.p1.connected = true;
              }
            }
            if (match.p2 && !match.p2.isBot) {
              const matchP2ClientId = match.p2.clientId && effectiveClientId && match.p2.clientId === effectiveClientId;
              const matchP2OldId = match.p2.id === oldId;
              const matchP2Name = !isGenericName && match.p2.name && match.p2.name.toLowerCase() === existing.name.toLowerCase();
              if (matchP2ClientId || matchP2OldId || matchP2Name) {
                match.p2.id = socketId;
                match.p2.socketId = socketId;
                if (effectiveClientId) match.p2.clientId = effectiveClientId;
                match.p2.kitKey = existing.kitKey;
                match.p2.connected = true;
              }
            }
          }
        }
      }

      return { success: true, tournament, isRejoin: true };
    }

    if (tournament.status !== 'lobby') {
      return { success: false, error: 'El torneo ya ha comenzado y no quedan plazas para nuevos jugadores' };
    }

    if (tournament.participants.length >= tournament.size) {
      return { success: false, error: 'El torneo ya está completo' };
    }

    // Asegurar que el nombre no colisione con otro jugador humano ya presente
    let assignedName = cleanName || `Jugador ${tournament.participants.length + 1}`;
    let nameCollisionCount = 1;
    let uniqueCandidate = assignedName;
    while (tournament.participants.some(p => p.name.toLowerCase() === uniqueCandidate.toLowerCase())) {
      nameCollisionCount++;
      uniqueCandidate = `${assignedName} (${nameCollisionCount})`;
    }
    assignedName = uniqueCandidate;

    tournament.participants.push({
      id: socketId,
      socketId,
      clientId: effectiveClientId || socketId,
      name: assignedName,
      isBot: false,
      isHost: false,
      connected: true,
      kitKey: this.assignUniqueTournamentKit(tournament)
    });

    return { success: true, tournament };
  }

  leaveTournament({ tournamentId, socketId, clientId }) {
    const tournament = this.tournaments.get(tournamentId);
    if (!tournament) return { success: false, error: 'Torneo no encontrado' };
    tournament.lastActivityAt = Date.now();

    if (tournament.status === 'lobby') {
      const idx = tournament.participants.findIndex(p =>
        !p.isBot && ((clientId && p.clientId === clientId) || p.socketId === socketId)
      );

      if (idx !== -1) {
        const wasHost = tournament.participants[idx].isHost;
        tournament.participants.splice(idx, 1);

        if (wasHost) {
          const nextHuman = tournament.participants.find(p => !p.isBot);
          if (nextHuman) {
            nextHuman.isHost = true;
            tournament.hostSocketId = nextHuman.socketId;
            tournament.hostClientId = nextHuman.clientId;
          }
        }

        // Si ya no queda ningún humano en la sala de espera, eliminar torneo para no acumular basura en memoria
        const remainingHumans = tournament.participants.filter(p => !p.isBot);
        if (remainingHumans.length === 0) {
          this.tournaments.delete(tournamentId);
          return { success: true, tournamentDeleted: true };
        }

        return { success: true, tournament, removed: true };
      }
    }

    return { success: true, tournament };
  }

  handleDisconnect(socketId) {
    for (const [id, tournament] of this.tournaments) {
      const p = tournament.participants.find(part => part.socketId === socketId);
      if (p) {
        p.connected = false;
        tournament.lastActivityAt = Date.now();
        return { tournamentId: id, participant: p };
      }
    }
    return null;
  }

  startTournament(tournamentId) {
    const tournament = this.tournaments.get(tournamentId);
    if (!tournament || tournament.status !== 'lobby') return null;
    tournament.lastActivityAt = Date.now();

    // Asegurar que todos los participantes humanos tengan una camiseta válida y única
    const seenKits = new Set();
    for (const p of tournament.participants) {
      if (!isValidKitKey(p.kitKey) || seenKits.has(p.kitKey)) {
        p.kitKey = this.assignUniqueTournamentKit(tournament);
      }
      seenKits.add(p.kitKey);
    }

    // 1. Rellenar huecos vacíos con bots de nombres cómicos
    const currentCount = tournament.participants.length;
    const neededBots = tournament.size - currentCount;

    if (neededBots > 0) {
      // Barajar nombres de bots para que no se repitan
      const shuffledBotNames = [...FUNNY_BOT_NAMES].sort(() => 0.5 - Math.random());
      for (let i = 0; i < neededBots; i++) {
        const botName = shuffledBotNames[i % shuffledBotNames.length];
        const botId = `bot_${Math.random().toString(36).substring(2, 8)}`;
        tournament.participants.push({
          id: botId,
          socketId: null,
          name: botName,
          isBot: true,
          isHost: false,
          connected: true,
          kitKey: this.assignUniqueTournamentKit(tournament)
        });
      }
    }

    // 2. Barajar emparejamientos iniciales para que sea emocionante
    // Mantener al anfitrión en una posición visible o barajar a todos
    const shuffledParticipants = [...tournament.participants].sort(() => 0.5 - Math.random());

    // 3. Crear el cuadro eliminatorio según el tamaño
    tournament.bracket = this.buildEmptyBracket(tournament.size);

    // Asignar participantes a la Primera Ronda (Ronda 0)
    const round0 = tournament.bracket[0];
    for (let i = 0; i < round0.matches.length; i++) {
      const p1 = shuffledParticipants[i * 2];
      const p2 = shuffledParticipants[i * 2 + 1];
      round0.matches[i].p1 = p1;
      round0.matches[i].p2 = p2;
      round0.matches[i].status = 'ready';
    }

    tournament.status = 'in_progress';
    tournament.currentRoundIndex = 0;

    return tournament;
  }

  buildEmptyBracket(size) {
    const bracket = [];
    let roundCount;
    let roundNames;

    if (size === 4) {
      roundCount = 2;
      roundNames = ['Semifinales', 'Gran Final'];
    } else if (size === 8) {
      roundCount = 3;
      roundNames = ['Cuartos de Final', 'Semifinales', 'Gran Final'];
    } else { // 16
      roundCount = 4;
      roundNames = ['Octavos de Final', 'Cuartos de Final', 'Semifinales', 'Gran Final'];
    }

    let matchesInRound = size / 2;
    for (let r = 0; r < roundCount; r++) {
      const matches = [];
      for (let m = 0; m < matchesInRound; m++) {
        matches.push({
          id: `match_r${r}_m${m}`,
          roundIndex: r,
          matchIndex: m,
          p1: null,
          p2: null,
          winner: null,
          score: { p1: null, p2: null },
          status: 'pending' // 'pending' | 'ready' | 'playing' | 'finished'
        });
      }
      bracket.push({
        roundIndex: r,
        name: roundNames[r],
        matches
      });
      matchesInRound /= 2;
    }

    return bracket;
  }

  recordMatchResult(tournamentId, roundIndex, matchIndex, winnerPlayer, score) {
    const tournament = this.tournaments.get(tournamentId);
    if (!tournament) return null;

    const round = tournament.bracket[roundIndex];
    if (!round) return null;

    const match = round.matches[matchIndex];
    if (!match || match.winner) return null;

    tournament.lastActivityAt = Date.now();
    match.winner = winnerPlayer;
    match.score = score;
    match.status = 'finished';

    // Determinar si era la Gran Final
    const isFinal = (roundIndex === tournament.bracket.length - 1);
    if (isFinal) {
      tournament.status = 'completed';
      tournament.champion = winnerPlayer;
      tournament.runnerUp = (winnerPlayer.id === match.p1.id) ? match.p2 : match.p1;
      return { tournament, roundCompleted: true, tournamentCompleted: true };
    }

    // Avanzar al ganador a la siguiente ronda
    const nextRoundIndex = roundIndex + 1;
    const nextMatchIndex = Math.floor(matchIndex / 2);
    const nextMatch = tournament.bracket[nextRoundIndex].matches[nextMatchIndex];

    if (matchIndex % 2 === 0) {
      nextMatch.p1 = winnerPlayer;
    } else {
      nextMatch.p2 = winnerPlayer;
    }

    // Si ambos participantes de la siguiente ronda ya están definidos, marcar listo
    if (nextMatch.p1 && nextMatch.p2) {
      nextMatch.status = 'ready';
    }

    // Comprobar si todos los partidos de la ronda actual han finalizado
    const allMatchesFinished = round.matches.every(m => m.status === 'finished');
    if (allMatchesFinished) {
      tournament.currentRoundIndex = nextRoundIndex;
      const nextRound = tournament.bracket[nextRoundIndex];
      if (nextRound && nextRound.matches) {
        for (const nm of nextRound.matches) {
          if (nm.p1 && nm.p2 && nm.status === 'pending') {
            nm.status = 'ready';
          }
        }
      }
    }

    return {
      tournament,
      roundCompleted: allMatchesFinished,
      tournamentCompleted: false
    };
  }

  /**
   * Simula un partido entre dos bots de la IA con resultados de tanda realistas
   */
  simulateBotMatch(match, penaltiesPerPlayer = 5) {
    let s1 = 0;
    let s2 = 0;
    const base = [0, 3, 5].includes(Number(penaltiesPerPlayer)) ? Number(penaltiesPerPlayer) : 5;

    // Simular los tiros reglamentarios comprobando victoria matemática anticipada
    if (base > 0) {
      for (let i = 0; i < base; i++) {
        // Tira P1
        if (Math.random() < 0.72) s1++;
        const rem1AfterP1 = base - (i + 1);
        const rem2AfterP1 = base - i;
        if (s1 > s2 + rem2AfterP1 || s2 > s1 + rem1AfterP1) break;

        // Tira P2
        if (Math.random() < 0.72) s2++;
        const rem1AfterP2 = base - (i + 1);
        const rem2AfterP2 = base - (i + 1);
        if (s1 > s2 + rem2AfterP2 || s2 > s1 + rem1AfterP2) break;
      }
    }

    // Si empatan (o si empezó en muerte súbita directa), decidir en rondas de muerte súbita
    while (s1 === s2) {
      if (Math.random() < 0.72) s1++;
      if (Math.random() < 0.72) s2++;
    }

    const winner = s1 > s2 ? match.p1 : match.p2;
    return {
      winner,
      score: { p1: s1, p2: s2 }
    };
  }

  convertDisconnectedToBot(tournamentId, clientId) {
    const tournament = this.tournaments.get(tournamentId);
    if (!tournament || tournament.status !== 'in_progress') return null;

    const p = tournament.participants.find(part =>
      !part.isBot && !part.connected && (part.clientId === clientId || part.id === clientId)
    );
    if (!p) return null;

    p.isBot = true;
    p.connected = true;
    p.socketId = null;
    if (!/\(IA\)$/i.test(p.name)) {
      p.name = `${p.name} (IA)`;
    }

    if (Array.isArray(tournament.bracket)) {
      for (const round of tournament.bracket) {
        if (!Array.isArray(round.matches)) continue;
        for (const match of round.matches) {
          if (match.status === 'finished') continue;
          if (match.p1 && ((match.p1.clientId && match.p1.clientId === p.clientId) || match.p1.id === p.id)) {
            match.p1.isBot = true;
            match.p1.connected = true;
            match.p1.socketId = null;
            match.p1.name = p.name;
          }
          if (match.p2 && ((match.p2.clientId && match.p2.clientId === p.clientId) || match.p2.id === p.id)) {
            match.p2.isBot = true;
            match.p2.connected = true;
            match.p2.socketId = null;
            match.p2.name = p.name;
          }
        }
      }
    }

    tournament.lastActivityAt = Date.now();
    return { tournament, participant: p };
  }

  pruneInactiveTournaments(now = Date.now(), {
    completedTtlMs = 30 * 60 * 1000,
    abandonedTtlMs = 60 * 60 * 1000
  } = {}) {
    let pruned = 0;
    for (const [id, tournament] of this.tournaments) {
      const age = now - (tournament.lastActivityAt || 0);
      const hasConnectedHuman = Array.isArray(tournament.participants) &&
        tournament.participants.some(p => !p.isBot && p.connected);
      const shouldPrune =
        (tournament.status === 'completed' && age > completedTtlMs) ||
        (!hasConnectedHuman && age > abandonedTtlMs);
      if (shouldPrune) {
        this.tournaments.delete(id);
        pruned++;
      }
    }
    return pruned;
  }

  sanitizeTournament(tournament) {
    if (!tournament) return null;
    return {
      id: tournament.id,
      name: tournament.name,
      size: tournament.size,
      penaltiesPerPlayer: tournament.penaltiesPerPlayer !== undefined ? tournament.penaltiesPerPlayer : 5,
      status: tournament.status,
      hostSocketId: tournament.hostSocketId,
      hostClientId: tournament.hostClientId || tournament.hostSocketId,
      participants: tournament.participants.map(p => ({
        id: p.id,
        socketId: p.socketId,
        clientId: p.clientId || p.id,
        name: p.name,
        isBot: p.isBot,
        isHost: p.isHost,
        connected: p.connected,
        kitKey: p.kitKey || null
      })),
      bracket: tournament.bracket,
      currentRoundIndex: tournament.currentRoundIndex,
      champion: tournament.champion,
      runnerUp: tournament.runnerUp
    };
  }
}

module.exports = new TournamentManager();
