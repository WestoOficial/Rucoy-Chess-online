<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Xadrez</title>
  <style>
    :root {
      --bg: #10151c;
      --panel: #1b242e;
      --text: #f3f5f7;
      --muted: #aab6c2;
      --light: #e8d7b5;
      --dark: #79916f;
      --accent: #e4b85b;
      --select: #f3d35c;
      --legal: #9bd27e;
      --danger: #e57474;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-height: 100vh;
      background: radial-gradient(ellipse at top, #263440, var(--bg) 65%);
      color: var(--text);
      font: 16px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;
      padding: 24px;
    }

    main {
      width: min(100%, 980px);
      margin: auto;
    }

    .top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 18px;
    }

    h1 {
      font-size: clamp(1.5rem, 4vw, 2.15rem);
      margin: 0;
      letter-spacing: .02em;
    }

    .sub {
      color: var(--muted);
      font-size: .92rem;
      margin-top: 4px;
    }

    .actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    button {
      font: inherit;
      color: var(--text);
      background: #2a3743;
      border: 1px solid #445362;
      border-radius: 9px;
      padding: 9px 13px;
      cursor: pointer;
    }

    button:hover {
      background: #354655;
    }

    button:focus-visible,
    .sq:focus-visible {
      outline: 3px solid var(--accent);
      outline-offset: 2px;
    }

    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 260px;
      gap: 20px;
      align-items: start;
    }

    .board-wrap {
      width: 100%;
      max-width: 680px;
      margin: auto;
    }

    .board {
      width: 100%;
      aspect-ratio: 1 / 1;
      display: grid;
      grid-template-columns: repeat(8, minmax(0, 1fr));
      grid-template-rows: repeat(8, minmax(0, 1fr));
      border: 6px solid #29343e;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 14px 40px #0006;
      touch-action: manipulation;
      contain: layout paint;
    }

    /* Enquanto uma animação de lance está rodando, o tabuleiro ignora cliques */
    .board.busy {
      pointer-events: none;
    }

    .sq {
      position: relative;
      display: grid;
      place-items: center;
      min-width: 0;
      min-height: 0;
      width: 100%;
      height: 100%;
      border: 0;
      border-radius: 0;
      padding: 0;
      color: #10151c;
    }

    .sq.light { background: var(--light); }
    .sq.dark { background: var(--dark); }
    .sq.selected { background: var(--select); }
    .sq.last { box-shadow: inset 0 0 0 4px #f0c84e99; }
    .sq.check { background: var(--danger); }

    .sq.legal:after {
      content: "";
      position: absolute;
      width: 23%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: #24491e66;
    }

    .sq.capture:after {
      content: "";
      position: absolute;
      inset: 5%;
      border: 5px solid #c9463d99;
      border-radius: 50%;
    }

    /* Peça: ocupa a casa inteira, para que translate(%) equivalha ao tamanho de uma casa */
    .piece {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      pointer-events: none;
      user-select: none;
      will-change: transform;
    }

    .piece img {
      width: 84%;
      height: 84%;
      object-fit: contain;
      filter: drop-shadow(0 2px 2px #0005);
      pointer-events: none;
      user-select: none;
      -webkit-user-drag: none;
    }

    .piece.flying {
      z-index: 3;
    }

    .piece.ghost {
      z-index: 2;
    }

    .piece.fallback {
      font-size: min(7.5vw, 58px);
      line-height: 1;
      color: #10151c;
    }

    .coords {
      position: absolute;
      left: 4px;
      top: 2px;
      font: 600 10px system-ui;
      opacity: .65;
      pointer-events: none;
    }

    .rank {
      left: auto;
      right: 4px;
      top: auto;
      bottom: 2px;
    }

    .foot {
      color: var(--muted);
      font-size: .8rem;
      text-align: center;
      margin-top: 12px;
    }

    .side {
      background: var(--panel);
      border: 1px solid #33414d;
      border-radius: 13px;
      padding: 17px;
    }

    .status {
      font-weight: 700;
      font-size: 1.1rem;
      margin-bottom: 12px;
    }

    .turn {
      color: var(--muted);
      font-size: .92rem;
      margin-bottom: 16px;
    }

    .legend {
      font-size: .86rem;
      color: var(--muted);
      border-top: 1px solid #35424d;
      padding-top: 13px;
    }

    .legend p {
      margin: 7px 0;
    }

    .history-title {
      margin: 22px 0 8px;
      font-size: .95rem;
    }

    .history {
      max-height: 190px;
      overflow: auto;
      color: var(--muted);
      font-size: .9rem;
    }

    .history-row {
      display: grid;
      grid-template-columns: 30px 1fr 1fr;
      gap: 8px;
      padding: 5px 2px;
      border-bottom: 1px solid #303b45;
    }

    .history-row span:first-child {
      color: #738493;
    }

    .promotion {
      position: fixed;
      inset: 0;
      background: #0009;
      display: none;
      place-items: center;
      z-index: 3;
      padding: 18px;
    }

    .promotion.show {
      display: grid;
    }

    .dialog {
      background: #202b35;
      border: 1px solid #566572;
      border-radius: 14px;
      padding: 20px;
      text-align: center;
      box-shadow: 0 15px 60px #0009;
    }

    .choices {
      display: flex;
      gap: 10px;
      margin-top: 14px;
      justify-content: center;
    }

    .choices button {
      width: 62px;
      height: 62px;
      padding: 4px;
      background: #344450;
      display: grid;
      place-items: center;
    }

    .choices .piece {
      width: 100%;
      height: 100%;
    }


    .online-box {
      border-top: 1px solid #35424d;
      padding: 13px 0;
      font-size: .9rem;
    }

    .online-title {
      font-weight: 700;
      margin-bottom: 9px;
    }

    .online-box [hidden] {
      display: none !important;
    }

    .online-box button {
      width: 100%;
      margin-bottom: 8px;
    }

    .join-row {
      display: flex;
      gap: 6px;
    }

    .join-row input {
      flex: 1;
      min-width: 0;
      font: inherit;
      letter-spacing: .15em;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid #445362;
      background: #101820;
      color: var(--text);
    }

    .join-row button {
      width: auto;
      margin-bottom: 0;
    }

    .room-code {
      font-size: 1.6rem;
      font-weight: 800;
      letter-spacing: .2em;
      color: var(--accent);
      margin: 4px 0 8px;
    }

    .online-status {
      color: var(--muted);
      margin-top: 8px;
      min-height: 1.2em;
    }

    @media (max-width: 720px) {
      body {
        padding: 14px;
      }

      .layout {
        grid-template-columns: 1fr;
        gap: 14px;
      }

      .board-wrap {
        max-width: min(100%, 620px);
      }

      .side {
        padding: 13px;
      }

      .history-title {
        margin-top: 14px;
      }

      .history {
        max-height: 110px;
      }

      .top {
        align-items: flex-start;
        flex-direction: column;
      }

      .actions {
        width: 100%;
      }

      .actions button {
        flex: 1;
      }
    }

    @media (max-width: 380px) {
      body {
        padding: 9px;
      }

      .board {
        border-width: 4px;
      }
    }
  </style>
</head>
<body>
  <main>
    <header class="top">
      <div>
        <h1>Xadrez</h1>
        <div class="sub">Partida local para dois jogadores</div>
      </div>
      <div class="actions">
        <button id="undo" type="button">↶ Desfazer</button>
        <button id="reset" type="button">Nova partida</button>
      </div>
    </header>

    <section class="layout">
      <div class="board-wrap">
        <div id="board" class="board" role="grid" aria-label="Tabuleiro de xadrez"></div>
        <div class="foot">Toque ou clique numa peça e depois na casa de destino.</div>
      </div>

      <aside class="side">
        <div id="status" class="status" aria-live="polite">Vez das brancas</div>
        <div id="turn" class="turn">Brancas jogam</div>
        <div class="legend">
          <p>Brancas &nbsp;·&nbsp; Pretas</p>
          <p>As jogadas legais, roque, en passant, promoção, xeque e empate por afogamento são verificados.</p>
        </div>
        <div class="online-box">
          <div class="online-title">Jogar online</div>
          <div id="onlineIdle">
            <button id="createRoom" type="button">Criar sala</button>
            <div class="join-row">
              <input id="roomCode" type="text" inputmode="numeric" maxlength="6" placeholder="Código de 6 dígitos" autocomplete="off">
              <button id="joinRoom" type="button">Entrar</button>
            </div>
          </div>
          <div id="onlineInfo" hidden>
            <div>Código da sala:</div>
            <div id="roomShown" class="room-code"></div>
            <button id="leaveRoom" type="button">Sair da sala</button>
          </div>
          <div id="onlineStatus" class="online-status"></div>
        </div>

        <h2 class="history-title">Lances</h2>
        <div id="history" class="history">A partida ainda não começou.</div>
      </aside>
    </section>
  </main>

  <div id="promotion" class="promotion" role="dialog" aria-modal="true" aria-label="Escolha uma peça">
    <div class="dialog">
      <strong>Escolha a peça da promoção</strong>
      <div class="choices" id="choices"></div>
    </div>
  </div>

  <script>
  (() => {
    'use strict';

const CONFIG = {
  pieceDir: './',
  pieceExt: 'png',
  moveMs: 260,
  captureMs: 260
};


    /* Peças do tabuleiro (cada uma é carregada de um PNG) */
    const PIECE_KEYS = ['wk', 'wq', 'wr', 'wb', 'wn', 'wp', 'bk', 'bq', 'br', 'bb', 'bn', 'bp'];
    const PROMO_NAMES = { q: 'Dama', r: 'Torre', b: 'Bispo', n: 'Cavalo' };
    const FILES = 'abcdefgh';

    const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    const ORTHO = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const ALL_DIRS = [...DIAG, ...ORTHO];
    const KNIGHT_STEPS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

    /* ================= ELEMENTOS ================= */
    const boardEl = document.getElementById('board');
    const statusEl = document.getElementById('status');
    const turnEl = document.getElementById('turn');
    const historyEl = document.getElementById('history');
    const promoEl = document.getElementById('promotion');
    const choicesEl = document.getElementById('choices');

    /* ================= ESTADO DA UI ================= */
    let state;
    let selected = null;
    let legal = [];
    let pending = null;       // [from, to] aguardando escolha de promoção
    let pendingAnim = null;   // animação a ser tocada no próximo render

    /* ================= UTILITÁRIOS ================= */
    const color = p => p && p[0];
    const type = p => p && p[1];
    const row = i => i >> 3;
    const col = i => i & 7;
    const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const at = (r, c) => r * 8 + c;
    const squareName = i => FILES[col(i)] + (8 - row(i));

    /* ================= PEÇAS (PNG) ================= */
    /* Cria o elemento visual de uma peça a partir do seu PNG */
    function createPiece(key, extraClass) {
      const span = document.createElement('span');
      span.className = 'piece' + (extraClass ? ' ' + extraClass : '');

      const img = document.createElement('img');
      img.src = `${CONFIG.pieceDir}${key}.${CONFIG.pieceExt}`;
      img.alt = '';
      img.draggable = false;
      // Se o PNG não existir, mostra o emoji correspondente
      img.onerror = () => {
        img.remove();
        span.classList.add('fallback');
        span.textContent = ICONS[key] || '';
      };
      span.append(img);
      return span;
    }

    /* ================= REGRAS ================= */
    function initial() {
      const b = Array(64).fill(null);
      const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
      for (let c = 0; c < 8; c++) {
        b[c] = 'b' + back[c];
        b[8 + c] = 'bp';
        b[48 + c] = 'wp';
        b[56 + c] = 'w' + back[c];
      }
      return {
        b,
        turn: 'w',
        castle: { K: true, Q: true, k: true, q: true },
        ep: -1,
        half: 0,
        full: 1,
        history: [],
        last: null,
        over: false
      };
    }

    /* A casa `sq` é atacada por alguma peça da cor `by`? */
    function attacked(b, sq, by) {
      const r = row(sq), c = col(sq);

      // Peões
      const pawnDir = by === 'w' ? 1 : -1;
      for (const dc of [-1, 1]) {
        const rr = r + pawnDir, cc = c + dc;
        if (inside(rr, cc) && b[at(rr, cc)] === by + 'p') return true;
      }

      // Cavalos
      for (const [dr, dc] of KNIGHT_STEPS) {
        const rr = r + dr, cc = c + dc;
        if (inside(rr, cc) && b[at(rr, cc)] === by + 'n') return true;
      }

      // Bispos, torres e damas (varredura em linha)
      for (const [dr, dc] of ALL_DIRS) {
        let rr = r + dr, cc = c + dc;
        while (inside(rr, cc)) {
          const p = b[at(rr, cc)];
          if (p) {
            if (color(p) === by) {
              const t = type(p);
              const straight = dr === 0 || dc === 0;
              if (t === 'q' || (straight ? t === 'r' : t === 'b')) return true;
            }
            break;
          }
          rr += dr;
          cc += dc;
        }
      }

      // Rei
      for (const [dr, dc] of ALL_DIRS) {
        const rr = r + dr, cc = c + dc;
        if (inside(rr, cc) && b[at(rr, cc)] === by + 'k') return true;
      }

      return false;
    }

    function king(b, side) {
      return b.indexOf(side + 'k');
    }

    function inCheck(s, side) {
      return attacked(s.b, king(s.b, side), side === 'w' ? 'b' : 'w');
    }

    function castlingMoves(s, from, side) {
      const b = s.b;
      const enemy = side === 'w' ? 'b' : 'w';
      const out = [];

      if (side === 'w' && from === 60) {
        if (s.castle.K && !b[61] && !b[62] && b[63] === 'wr' &&
            !attacked(b, 60, enemy) && !attacked(b, 61, enemy) && !attacked(b, 62, enemy)) {
          out.push(62);
        }
        if (s.castle.Q && !b[59] && !b[58] && !b[57] && b[56] === 'wr' &&
            !attacked(b, 60, enemy) && !attacked(b, 59, enemy) && !attacked(b, 58, enemy)) {
          out.push(58);
        }
      }

      if (side === 'b' && from === 4) {
        if (s.castle.k && !b[5] && !b[6] && b[7] === 'br' &&
            !attacked(b, 4, enemy) && !attacked(b, 5, enemy) && !attacked(b, 6, enemy)) {
          out.push(6);
        }
        if (s.castle.q && !b[3] && !b[2] && !b[1] && b[0] === 'br' &&
            !attacked(b, 4, enemy) && !attacked(b, 3, enemy) && !attacked(b, 2, enemy)) {
          out.push(2);
        }
      }

      return out;
    }

    /* Lances pseudo-legais (ainda podem deixar o próprio rei em xeque) */
    function pseudoMoves(s, from) {
      const b = s.b;
      const piece = b[from];
      const side = color(piece);
      const t = type(piece);
      const r = row(from), c = col(from);
      const out = [];
      const add = (rr, cc) => { if (inside(rr, cc)) out.push(at(rr, cc)); };

      if (t === 'p') {
        const d = side === 'w' ? -1 : 1;
        const startRow = side === 'w' ? 6 : 1;

        if (inside(r + d, c) && !b[at(r + d, c)]) {
          out.push(at(r + d, c));
          if (r === startRow && !b[at(r + 2 * d, c)]) out.push(at(r + 2 * d, c));
        }

        for (const dc of [-1, 1]) {
          const rr = r + d, cc = c + dc;
          if (inside(rr, cc)) {
            const to = at(rr, cc);
            if ((b[to] && color(b[to]) !== side) || to === s.ep) out.push(to);
          }
        }
      } else if (t === 'n') {
        for (const [dr, dc] of KNIGHT_STEPS) add(r + dr, c + dc);
      } else if (t === 'k') {
        for (const [dr, dc] of ALL_DIRS) add(r + dr, c + dc);
        out.push(...castlingMoves(s, from, side));
      } else {
        const dirs = t === 'b' ? DIAG : t === 'r' ? ORTHO : ALL_DIRS;
        for (const [dr, dc] of dirs) {
          let rr = r + dr, cc = c + dc;
          while (inside(rr, cc)) {
            const to = at(rr, cc);
            out.push(to);
            if (b[to]) break;
            rr += dr;
            cc += dc;
          }
        }
      }

      return out.filter(to => !b[to] || color(b[to]) !== side);
    }

    /* Aplica um lance e devolve um novo estado (não altera o original) */
    function apply(s, from, to, prom = 'q') {
      const n = {
        ...s,
        b: s.b.slice(),
        castle: { ...s.castle },
        history: s.history.slice(),
        last: [from, to]
      };

      const p = n.b[from];
      let capt = n.b[to];

      // En passant
      if (type(p) === 'p' && to === s.ep && col(from) !== col(to)) {
        const capIdx = to + (color(p) === 'w' ? 8 : -8);
        capt = n.b[capIdx];
        n.b[capIdx] = null;
      }

      // Roque: move também a torre
      if (type(p) === 'k' && Math.abs(to - from) === 2) {
        const rookFrom = to > from ? from + 3 : from - 4;
        const rookTo = to > from ? from + 1 : from - 1;
        n.b[rookTo] = n.b[rookFrom];
        n.b[rookFrom] = null;
      }

      n.b[to] = p;
      n.b[from] = null;

      const promotes = type(p) === 'p' && (row(to) === 0 || row(to) === 7);
      if (promotes) n.b[to] = color(p) + prom;

      // Direitos de roque
      if (p === 'wk') n.castle.K = n.castle.Q = false;
      if (p === 'bk') n.castle.k = n.castle.q = false;
      if (from === 63 || to === 63) n.castle.K = false;
      if (from === 56 || to === 56) n.castle.Q = false;
      if (from === 7 || to === 7) n.castle.k = false;
      if (from === 0 || to === 0) n.castle.q = false;

      // Casa de en passant
      n.ep = type(p) === 'p' && Math.abs(to - from) === 16 ? (from + to) >> 1 : -1;

      n.half = type(p) === 'p' || capt ? 0 : s.half + 1;
      if (s.turn === 'b') n.full++;
      n.turn = s.turn === 'w' ? 'b' : 'w';

      n.history.push({
        p,
        from,
        to,
        capture: capt,
        prom: promotes ? prom : null
      });

      return n;
    }

    /* Lances legais de uma peça (não deixam o próprio rei em xeque) */
    function movesFrom(s, from) {
      return pseudoMoves(s, from).filter(to => !inCheck(apply(s, from, to), color(s.b[from])));
    }

    function allMoves(s, side = s.turn) {
      const out = [];
      for (let i = 0; i < 64; i++) {
        if (color(s.b[i]) === side) {
          for (const to of movesFrom(s, i)) out.push([i, to]);
        }
      }
      return out;
    }

    /* ================= ANIMAÇÃO ================= */

    /* Descreve o que deve se mover e o que deve desaparecer em um lance */
    function buildAnimation(before, from, to) {
      const piece = before.b[from];
      const moves = [{ from, to }];

      // Roque: a torre também desliza
      if (type(piece) === 'k' && Math.abs(to - from) === 2) {
        moves.push({
          from: to > from ? from + 3 : from - 4,
          to: to > from ? from + 1 : from - 1
        });
      }

      // Peças capturadas (inclusive en passant)
      const ghosts = [];
      if (before.b[to]) {
        ghosts.push({ at: to, key: before.b[to] });
      }
      if (type(piece) === 'p' && to === before.ep && col(from) !== col(to)) {
        const capAt = to + (color(piece) === 'w' ? 8 : -8);
        ghosts.push({ at: capAt, key: before.b[capAt] });
      }

      return { moves, ghosts };
    }

    /* Toca a animação no tabuleiro já renderizado */
    function playAnimation({ moves, ghosts }) {
      const reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) return;

      const squares = boardEl.children;
      const movers = [];
      const ghostEls = [];

      // 1) Coloca cada peça que se move na casa de origem (via transform)
      for (const m of moves) {
        const pieceEl = squares[m.to] && squares[m.to].querySelector('.piece');
        if (!pieceEl) continue;

        // Como .piece ocupa a casa inteira, 100% = uma casa
        const dx = (col(m.from) - col(m.to)) * 100;
        const dy = (row(m.from) - row(m.to)) * 100;

        pieceEl.classList.add('flying');
        pieceEl.style.transition = 'none';
        pieceEl.style.transform = `translate(${dx}%, ${dy}%)`;
        movers.push(pieceEl);
      }

      // 2) Peças capturadas aparecem sobre a casa e encolhem/somem
      for (const g of ghosts) {
        if (!g.key || !squares[g.at]) continue;
        const ghostEl = createPiece(g.key, 'ghost');
        ghostEl.style.transition = 'none';
        squares[g.at].append(ghostEl);
        ghostEls.push(ghostEl);
      }

      boardEl.classList.add('busy');

      // Força o navegador a aplicar o estado inicial antes da transição
      void boardEl.offsetWidth;

      requestAnimationFrame(() => {
        for (const el of movers) {
          el.style.transition = `transform ${CONFIG.moveMs}ms ease-out`;
          el.style.transform = '';
        }
        for (const el of ghostEls) {
          el.style.transition = `opacity ${CONFIG.captureMs}ms ease-in, transform ${CONFIG.captureMs}ms ease-in`;
          el.style.opacity = '0';
          el.style.transform = 'scale(.4)';
        }
      });

      const total = Math.max(CONFIG.moveMs, CONFIG.captureMs) + 40;
      setTimeout(() => {
        boardEl.classList.remove('busy');
        for (const el of movers) {
          el.classList.remove('flying');
          el.style.transition = '';
          el.style.transform = '';
        }
        for (const el of ghostEls) el.remove();
      }, total);
    }

    /* ================= RENDERIZAÇÃO ================= */
    function render() {
      boardEl.innerHTML = '';

      const check = inCheck(state, state.turn);
      const checkSq = check ? king(state.b, state.turn) : -1;

      for (let i = 0; i < 64; i++) {
        const r = row(i), c = col(i);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sq ' + ((r + c) % 2 ? 'dark' : 'light');
        btn.setAttribute('role', 'gridcell');
        btn.setAttribute('aria-label', squareName(i) + (state.b[i] ? ' ' + state.b[i] : ''));

        if (selected === i) btn.classList.add('selected');
        if (state.last && state.last.includes(i)) btn.classList.add('last');
        if (i === checkSq) btn.classList.add('check');
        if (legal.includes(i)) btn.classList.add(state.b[i] ? 'capture' : 'legal');

        if (state.b[i]) btn.append(createPiece(state.b[i]));

        if (c === 0) {
          const x = document.createElement('span');
          x.className = 'coords';
          x.textContent = 8 - r;
          btn.append(x);
        }
        if (r === 7) {
          const x = document.createElement('span');
          x.className = 'coords rank';
          x.textContent = FILES[c];
          btn.append(x);
        }

        btn.addEventListener('click', () => clickSquare(i));
        boardEl.append(btn);
      }

      const possible = allMoves(state);
      if (!possible.length) {
        state.over = true;
        statusEl.textContent = check ? 'Xeque-mate!' : 'Empate por afogamento';
        turnEl.textContent = check
          ? `Vitória das ${state.turn === 'w' ? 'pretas' : 'brancas'}`
          : 'Nenhum lance legal';
      } else if (state.half >= 100) {
        state.over = true;
        statusEl.textContent = 'Empate pela regra dos 50 lances';
        turnEl.textContent = 'Partida encerrada';
      } else {
        statusEl.textContent = check ? 'Xeque!' : `Vez das ${state.turn === 'w' ? 'brancas' : 'pretas'}`;
        turnEl.textContent = `${state.turn === 'w' ? 'Brancas' : 'Pretas'} jogam`;
      }

      showHistory();

      if (pendingAnim) {
        const anim = pendingAnim;
        pendingAnim = null;
        playAnimation(anim);
      }
    }

    function showHistory() {
      if (!state.history.length) {
        historyEl.textContent = 'A partida ainda não começou.';
        return;
      }

      historyEl.innerHTML = '';
      for (let i = 0; i < state.history.length; i += 2) {
        const rowEl = document.createElement('div');
        rowEl.className = 'history-row';

        const num = document.createElement('span');
        num.textContent = (i / 2 + 1) + '.';

        const w = document.createElement('span');
        w.textContent = notation(state.history[i]);

        const b = document.createElement('span');
        b.textContent = state.history[i + 1] ? notation(state.history[i + 1]) : '';

        rowEl.append(num, w, b);
        historyEl.append(rowEl);
      }
      historyEl.scrollTop = historyEl.scrollHeight;
    }

    function notation(m) {
      return m.p[1].toUpperCase()
        + (m.capture ? '×' : '–')
        + squareName(m.to)
        + (m.prom ? '=' + m.prom.toUpperCase() : '');
    }

    /* ================= INTERAÇÃO ================= */
    function clickSquare(i) {
      if (state.over) return;

      const p = state.b[i];

      if (selected !== null && legal.includes(i)) {
        if (type(state.b[selected]) === 'p' && (row(i) === 0 || row(i) === 7)) {
          pending = [selected, i];
          showPromotion();
        } else {
          commit(selected, i);
        }
        return;
      }

      if (p && color(p) === state.turn && myTurn()) {
        selected = i;
        legal = movesFrom(state, i);
      } else {
        selected = null;
        legal = [];
      }
      render();
    }

    function commit(from, to, prom = 'q') {
      const before = state;
      state = apply(state, from, to, prom);
      selected = null;
      legal = [];
      pendingAnim = buildAnimation(before, from, to);
      if (online.code) sendOnline({ type: 'move', from, to, prom });
      render();
    }

    function showPromotion() {
      const side = color(state.b[pending[0]]);
      choicesEl.innerHTML = '';

      for (const t of ['q', 'r', 'b', 'n']) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-label', PROMO_NAMES[t]);
        btn.append(createPiece(side + t));
        btn.addEventListener('click', () => {
          const [from, to] = pending;
          pending = null;
          promoEl.classList.remove('show');
          commit(from, to, t);
        });
        choicesEl.append(btn);
      }

      promoEl.classList.add('show');
    }

    function newGame(fromRemote = false) {
      if (online.code && !fromRemote) sendOnline({ type: 'reset' });
      state = initial();
      selected = null;
      legal = [];
      pending = null;
      pendingAnim = null;
      promoEl.classList.remove('show');
      render();
    }

    function undo() {
      if (online.code) {
        setOnlineStatus('Desfazer não está disponível no modo online.');
        return;
      }
      if (!state.history.length) return;

      const moves = state.history.slice(0, -1);
      let fresh = initial();
      for (const m of moves) {
        fresh = apply(fresh, m.from, m.to, m.prom || 'q');
      }

      state = fresh;
      selected = null;
      legal = [];
      pendingAnim = null; // sem animação ao desfazer
      render();
    }

    document.getElementById('reset').addEventListener('click', () => newGame());
    document.getElementById('undo').addEventListener('click', undo);

    /* ================= ONLINE ================= */
    const online = {
      ws: null,      // conexão WebSocket atual
      code: null,    // código de 6 dígitos da sala
      color: null,   // 'w' ou 'b': cor deste jogador
      ready: false   // true quando os dois jogadores estão na sala
    };
    const onlineIdleEl = document.getElementById('onlineIdle');
    const onlineInfoEl = document.getElementById('onlineInfo');
    const roomShownEl = document.getElementById('roomShown');
    const onlineStatusEl = document.getElementById('onlineStatus');
    const roomInputEl = document.getElementById('roomCode');

    function setOnlineStatus(text) {
      onlineStatusEl.textContent = text;
    }

    function showOnlineView() {
      onlineIdleEl.hidden = !!online.code;
      onlineInfoEl.hidden = !online.code;
      roomShownEl.textContent = online.code || '';
    }

    /* No modo online, só é possível mover na sua vez e com o adversário presente */
    function myTurn() {
      return !online.code || (online.ready && state.turn === online.color);
    }

    function sendOnline(msg) {
      if (online.ws && online.ws.readyState === WebSocket.OPEN) {
        online.ws.send(JSON.stringify(msg));
      }
    }

    /* Abre a conexão (se necessário) e executa a ação assim que estiver aberta */
    function withSocket(action) {
      if (online.ws && online.ws.readyState === WebSocket.OPEN) {
        action();
        return;
      }
      if (location.protocol === 'file:') {
        setOnlineStatus('Para jogar online, abra o jogo pelo servidor (http://localhost:3000).');
        return;
      }
      if (online.ws) online.ws.close();

      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(`${proto}://${location.host}/ws`);
      online.ws = ws;
      ws.onopen = () => action();
      ws.onmessage = e => handleOnline(JSON.parse(e.data));
      ws.onclose = () => {
        if (online.ws !== ws) return; // conexão antiga, já substituída
        online.ws = null;
        online.ready = false;
        if (online.code) {
          setOnlineStatus('Conexão perdida. Clique em "Sair da sala" e entre novamente.');
        } else {
          setOnlineStatus('Não foi possível conectar ao servidor.');
        }
      };
    }

    function createRoom() {
      setOnlineStatus('Criando sala...');
      withSocket(() => sendOnline({ type: 'create' }));
    }

    function joinRoom() {
      const code = roomInputEl.value.trim();
      if (!/^\d{6}$/.test(code)) {
        setOnlineStatus('Digite um código com 6 números.');
        return;
      }
      setOnlineStatus('Entrando na sala...');
      withSocket(() => sendOnline({ type: 'join', code }));
    }

    function leaveOnline(message) {
      const ws = online.ws;
      online.ws = null;
      online.code = null;
      online.color = null;
      online.ready = false;
      if (ws) {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'leave' }));
        ws.close();
      }
      showOnlineView();
      setOnlineStatus(message || '');
      render();
    }

    /* Reconstrói a partida a partir da lista de lances guardada pelo servidor */
    function loadMoves(list) {
      state = initial();
      for (const [from, to, prom] of list) {
        state = apply(state, from, to, prom || 'q');
      }
    }

    /* Aplica o lance do adversário, conferindo se é legal nesta posição */
    function applyRemoteMove(from, to, prom) {
      const piece = state.b[from];
      const valid = color(piece) === state.turn &&
        color(piece) !== online.color &&
        movesFrom(state, from).includes(to);
      if (!valid) {
        setOnlineStatus('Lance recebido não é válido. Saia da sala e entre novamente.');
        return;
      }
      const before = state;
      state = apply(state, from, to, prom || 'q');
      selected = null;
      legal = [];
      pendingAnim = buildAnimation(before, from, to);
      render();
    }

    function handleOnline(msg) {
      switch (msg.type) {
        case 'created':
          online.code = msg.code;
          online.color = msg.color;
          online.ready = false;
          newGame(true);
          showOnlineView();
          setOnlineStatus('Sala criada. Envie o código ao outro jogador. Aguardando adversário...');
          break;
        case 'joined':
          online.code = msg.code;
          online.color = msg.color;
          online.ready = !!msg.ready;
          newGame(true);
          loadMoves(msg.moves || []);
          render();
          showOnlineView();
          setOnlineStatus(online.ready
            ? `Conectado. Você joga com as ${msg.color === 'w' ? 'brancas' : 'pretas'}.`
            : 'Você entrou na sala. Aguardando adversário...');
          break;
        case 'opponent-joined':
          online.ready = true;
          setOnlineStatus('Adversário conectado. Boa partida!');
          render();
          break;
        case 'opponent-left':
          online.ready = false;
          setOnlineStatus('O adversário saiu da sala. Aguardando alguém entrar com o código.');
          render();
          break;
        case 'move':
          applyRemoteMove(msg.from, msg.to, msg.prom);
          break;
        case 'reset':
          newGame(true);
          break;
        case 'error':
          setOnlineStatus(msg.message);
          break;
      }
    }

    document.getElementById('createRoom').addEventListener('click', createRoom);
    document.getElementById('joinRoom').addEventListener('click', joinRoom);
    document.getElementById('leaveRoom').addEventListener('click', () => leaveOnline('Você saiu da sala.'));
    roomInputEl.addEventListener('keydown', e => { if (e.key === 'Enter') joinRoom(); });
    roomInputEl.addEventListener('input', () => {
      roomInputEl.value = roomInputEl.value.replace(/\D/g, '').slice(0, 6);
    });
    showOnlineView();

    /* ================= INÍCIO ================= */
    state = initial();
    render();
  })();
  </script>
</body>
</html>

  </script>
</body>
</html>

