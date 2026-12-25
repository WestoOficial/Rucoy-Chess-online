// server.js — serve o jogo e conecta dois jogadores por um código de 6 dígitos
// Como usar:  npm install ws   e depois   node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const BLOCKED = new Set(['server.js', 'package.json', 'package-lock.json']);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

// Salas: código -> { code, players: { w, b }, moves: [[from, to, prom], ...] }
const rooms = new Map();

/* ---------- Arquivos estáticos (index.html, pieces/...) ---------- */
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const file = path.join(ROOT, rel);

  // Impede acessar arquivos fora da pasta e o próprio código do servidor
  if (!file.startsWith(ROOT + path.sep) || BLOCKED.has(rel) || rel.startsWith('node_modules')) {
    res.writeHead(404);
    return res.end('Não encontrado');
  }

  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Não encontrado');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});

/* ---------- WebSocket (modo online) ---------- */
const wss = new WebSocketServer({ server, path: '/ws' });

function send(ws, msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function newCode() {
  let code;
  do {
    code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  } while (rooms.has(code));
  return code;
}

function leave(ws) {
  const room = ws.room;
  if (!room) return;
  const side = ws.side;
  ws.room = null;
  ws.side = null;
  if (room.players[side] === ws) room.players[side] = null;

  const other = room.players[side === 'w' ? 'b' : 'w'];
  send(other, { type: 'opponent-left' });

  if (!room.players.w && !room.players.b) rooms.delete(room.code);
}

wss.on('connection', ws => {
  ws.room = null;
  ws.side = null;
  ws.on('error', () => {});

  ws.on('message', raw => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return send(ws, { type: 'error', message: 'Mensagem inválida.' });
    }

    switch (msg.type) {
      case 'create': {
        leave(ws);
        const code = newCode();
        const room = { code, players: { w: ws, b: null }, moves: [] };
        rooms.set(code, room);
        ws.room = room;
        ws.side = 'w';
        send(ws, { type: 'created', code, color: 'w' });
        break;
      }

      case 'join': {
        leave(ws);
        const code = String(msg.code || '');
        const room = rooms.get(code);
        if (!room) return send(ws, { type: 'error', message: 'Sala não encontrada. Confira o código.' });
        if (room.players.w && room.players.b) {
          return send(ws, { type: 'error', message: 'Esta sala já está cheia.' });
        }

        // Ocupa a cor livre (se o criador saiu, a vaga de brancas fica livre)
        const side = room.players.w ? 'b' : 'w';
        room.players[side] = ws;
        ws.room = room;
        ws.side = side;

        const ready = !!(room.players.w && room.players.b);
        send(ws, { type: 'joined', code, color: side, moves: room.moves, ready });
        send(room.players[side === 'w' ? 'b' : 'w'], { type: 'opponent-joined' });
        break;
      }

      case 'move': {
        const room = ws.room;
        if (!room || !room.players.w || !room.players.b) {
          return send(ws, { type: 'error', message: 'Aguardando o adversário entrar.' });
        }

        const turn = room.moves.length % 2 === 0 ? 'w' : 'b';
        if (ws.side !== turn) return send(ws, { type: 'error', message: 'Não é a sua vez.' });

        const from = Number(msg.from);
        const to = Number(msg.to);
        if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from > 63 || to < 0 || to > 63) {
          return send(ws, { type: 'error', message: 'Lance inválido.' });
        }
        const prom = ['q', 'r', 'b', 'n'].includes(msg.prom) ? msg.prom : 'q';

        room.moves.push([from, to, prom]);
        send(room.players[ws.side === 'w' ? 'b' : 'w'], { type: 'move', from, to, prom });
        break;
      }

      case 'reset': {
        const room = ws.room;
        if (!room) break;
        room.moves = [];
        send(room.players[ws.side === 'w' ? 'b' : 'w'], { type: 'reset' });
        break;
      }

      case 'leave':
        leave(ws);
        break;
    }
  });

  ws.on('close', () => leave(ws));
});

server.listen(PORT, () => {
  console.log(`Xadrez rodando em http://localhost:${PORT}`);
  console.log('Em outro dispositivo da mesma rede, use o IP deste computador, ex.: http://192.168.0.10:' + PORT);
});
