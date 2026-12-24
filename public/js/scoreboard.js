/**
 * Componente del marcador visual de la tanda de penaltis.
 * Muestra los 5 intentos de cada jugador, goles en verde, paradas en rojo,
 * y se expande dinámicamente en muerte súbita.
 */
class Scoreboard {
  constructor(containerElement) {
    this.container = containerElement;
    this.p1ScoreEl = document.getElementById('p1-score');
    this.p2ScoreEl = document.getElementById('p2-score');
    this.p1NameEl = document.getElementById('p1-name');
    this.p2NameEl = document.getElementById('p2-name');
    this.p1RoleEl = document.getElementById('p1-role-badge');
    this.p2RoleEl = document.getElementById('p2-role-badge');
    this.p1DotsContainer = document.getElementById('p1-dots');
    this.p2DotsContainer = document.getElementById('p2-dots');
    this.roundInfoEl = document.getElementById('round-info-text');
    this.suddenDeathBanner = document.getElementById('sudden-death-banner');
  }

  updatePlayerNames(p1Name, p2Name) {
    if (this.p1NameEl) this.p1NameEl.textContent = p1Name || 'Jugador 1';
    if (this.p2NameEl) this.p2NameEl.textContent = p2Name || 'Jugador 2';
  }

  render({
    scores = { P1: 0, P2: 0 },
    history = { P1: [], P2: [] },
    currentTurnIndex = 0,
    shooterRole = 'P1',
    keeperRole = 'P2',
    isSuddenDeath = false,
    suddenDeathRound = 0,
    penaltiesPerPlayer = 5,
    myRole = 'P1',
    showActiveDot = true,
    isAsyncChallenge = false,
    isAsyncRecording = false
  }) {
    // 1. Actualizar números del marcador
    if (this.p1ScoreEl) {
      this.p1ScoreEl.textContent = isAsyncRecording ? `${scores.P1}/5` : scores.P1;
    }
    if (this.p2ScoreEl) {
      this.p2ScoreEl.textContent = isAsyncRecording ? `${scores.P2}/5` : scores.P2;
    }

    // 2. Actualizar insignias de rol de cada jugador
    if (this.p1RoleEl) {
      const isShooter = shooterRole === 'P1';
      this.p1RoleEl.className = `role-badge ${isShooter ? 'role-shooter' : 'role-keeper'}`;
      this.p1RoleEl.innerHTML = isShooter
        ? '<span class="role-icon">⚽</span><span class="role-text"> Tirador</span>'
        : '<span class="role-icon">🧤</span><span class="role-text"> Portero</span>';
    }

    if (this.p2RoleEl) {
      const isShooter = shooterRole === 'P2';
      this.p2RoleEl.className = `role-badge ${isShooter ? 'role-shooter' : 'role-keeper'}`;
      this.p2RoleEl.innerHTML = isShooter
        ? '<span class="role-icon">⚽</span><span class="role-text"> Tirador</span>'
        : '<span class="role-icon">🧤</span><span class="role-text"> Portero</span>';
    }

    // 3. Determinar número total de intentos a mostrar:
    // Conserva los tiros regulares (ej. 5 o 3) y añade dinámicamente cada ronda de muerte súbita
    const baseAttempts = penaltiesPerPlayer > 0 ? penaltiesPerPlayer : 1;
    const totalSlots = Math.max(
      baseAttempts,
      history.P1.length + (showActiveDot && shooterRole === 'P1' ? 1 : 0),
      history.P2.length + (showActiveDot && shooterRole === 'P2' ? 1 : 0)
    );

    // 4. Renderizar puntos de P1 y P2
    this.renderDots(this.p1DotsContainer, history.P1, totalSlots, showActiveDot && shooterRole === 'P1', penaltiesPerPlayer, isAsyncRecording ? '🎯' : null);
    this.renderDots(this.p2DotsContainer, history.P2, totalSlots, showActiveDot && shooterRole === 'P2', penaltiesPerPlayer, isAsyncRecording ? '🧤' : null);

    // 5. Banner de muerte súbita
    if (this.suddenDeathBanner) {
      if (isSuddenDeath && !isAsyncRecording) {
        this.suddenDeathBanner.classList.remove('hidden');
        this.suddenDeathBanner.innerHTML = `
          <span class="sd-flame">🔥</span>
          <strong>¡MUERTE SÚBITA!</strong> Ronda #${suddenDeathRound || 1}
        `;
      } else {
        this.suddenDeathBanner.classList.add('hidden');
      }
    }

    // 6. Texto de información del turno
    if (this.roundInfoEl) {
      if (isAsyncRecording) {
        const currentStep = Math.min(10, currentTurnIndex + 1);
        this.roundInfoEl.innerHTML = `<span class="round-text-full">✍️ Grabando tanda &bull; Paso ${currentStep}/10</span><span class="round-text-short">✍️ ${currentStep}/10</span>`;
      } else if (isAsyncChallenge) {
        if (isSuddenDeath) {
          this.roundInfoEl.innerHTML = `<span class="round-text-full">⚔️ Desafío &bull; Muerte Súbita R#${suddenDeathRound || 1}</span><span class="round-text-short">⚔️ SÚB R#${suddenDeathRound || 1}</span>`;
        } else {
          const roundNum = Math.min(penaltiesPerPlayer, Math.floor(currentTurnIndex / 2) + 1);
          this.roundInfoEl.innerHTML = `<span class="round-text-full">⚔️ Desafío &bull; Ronda ${roundNum} de ${penaltiesPerPlayer} (Tiro #${currentTurnIndex + 1}/10)</span><span class="round-text-short">⚔️ R${roundNum}/${penaltiesPerPlayer}</span>`;
        }
      } else if (isSuddenDeath) {
        this.roundInfoEl.innerHTML = `<span class="round-text-full">Muerte Súbita (Ronda #${suddenDeathRound || 1}) &bull; Tiro #${currentTurnIndex + 1}</span><span class="round-text-short">SÚBITA R#${suddenDeathRound || 1}</span>`;
      } else {
        const roundNum = Math.floor(currentTurnIndex / 2) + 1;
        this.roundInfoEl.innerHTML = `<span class="round-text-full">Ronda ${roundNum} de ${penaltiesPerPlayer} &bull; Penalti #${currentTurnIndex + 1}</span><span class="round-text-short">R${roundNum}/${penaltiesPerPlayer}</span>`;
      }
    }
  }

  renderDots(container, historyArray, totalSlots, isCurrentShooter, penaltiesPerPlayer = 5, customIcon = null) {
    if (!container) return;
    container.innerHTML = '';
    container.classList.toggle('dots-compact', totalSlots > 5 && totalSlots <= 8);
    container.classList.toggle('dots-ultra-compact', totalSlots > 8);

    for (let i = 0; i < totalSlots; i++) {
      const dot = document.createElement('div');
      dot.className = 'penalty-dot';

      if (i < historyArray.length) {
        const result = historyArray[i];
        if (customIcon) {
          dot.classList.add('dot-goal');
          dot.innerHTML = customIcon;
          dot.setAttribute('title', `Paso ${i + 1}: Grabado`);
        } else if (result.isGoal) {
          dot.classList.add('dot-goal');
          dot.innerHTML = '⚽';
          dot.setAttribute('title', `Tiro ${i + 1}: ¡Gol!`);
        } else {
          dot.classList.add('dot-saved');
          dot.innerHTML = '✕';
          const missReason = result.isPost ? '¡Al palo!' : (result.isOut ? '¡Fuera!' : '¡Parada!');
          dot.setAttribute('title', `Tiro ${i + 1}: ${missReason}`);
        }
      } else if (i === historyArray.length && isCurrentShooter) {
        dot.classList.add('dot-active');
        dot.innerHTML = '•';
        dot.setAttribute('title', customIcon ? `Paso ${i + 1}: En curso` : `Tiro ${i + 1}: En curso`);
      } else {
        dot.classList.add('dot-pending');
        dot.innerHTML = '';
        dot.setAttribute('title', customIcon ? `Paso ${i + 1}: Pendiente` : `Tiro ${i + 1}: Pendiente`);
      }

      // Si es de muerte súbita (más allá de los tiros base), añadir indicador especial
      if (i >= penaltiesPerPlayer) {
        dot.classList.add('dot-sudden-death');
      }

      container.appendChild(dot);
    }
  }
}

window.Scoreboard = Scoreboard;
