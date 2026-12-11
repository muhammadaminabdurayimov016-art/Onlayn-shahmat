import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { Chess } from 'chess.js';
import type {
  BotDifficulty,
  ChatMessage,
  MatchRecord,
  MoveEntry,
  OnlinePlayerInfo,
  OnlineRoomState,
  PieceColor,
  PlayerProfile,
  RoomPlayerSeat,
} from './src/types/chess.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'chess-friend-db.json');

interface DatabaseSchema {
  players: Record<string, PlayerProfile>;
  matches: MatchRecord[];
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadDatabase(): DatabaseSchema {
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      return {
        players: parsed.players && typeof parsed.players === 'object' ? parsed.players : {},
        matches: Array.isArray(parsed.matches) ? parsed.matches : [],
      };
    } catch (err) {
      console.error('Failed to read DB file, starting fresh:', err);
    }
  }
  return { players: {}, matches: [] };
}

let db: DatabaseSchema = loadDatabase();
let saveTimeout: NodeJS.Timeout | null = null;

function scheduleSave() {
  if (saveTimeout) return;
  saveTimeout = setTimeout(() => {
    saveTimeout = null;
    try {
      ensureDataDir();
      const tmp = `${DB_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf-8');
      fs.renameSync(tmp, DB_FILE);
    } catch (err) {
      console.error('Failed to persist DB:', err);
    }
  }, 250);
}

function calculateEloDelta(playerElo: number, opponentElo: number, score: number, kFactor = 32): number {
  const expected = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  return Math.round(kFactor * (score - expected));
}

const BOT_ELO: Record<BotDifficulty, number> = {
  beginner: 600,
  easy: 900,
  medium: 1250,
  hard: 1600,
  expert: 1950,
};

const BOT_NAMES: Record<BotDifficulty, string> = {
  beginner: 'Bot · Beginner',
  easy: 'Bot · Easy',
  medium: 'Bot · Medium',
  hard: 'Bot · Hard',
  expert: 'Bot · Expert',
};

// Active real-time state
interface ServerRoom extends OnlineRoomState {
  chess: Chess;
}

const rooms = new Map<string, ServerRoom>();
const playerSockets = new Map<string, Set<WebSocket>>();
const socketToPlayer = new Map<WebSocket, string>();
const matchmakingQueue: string[] = [];
const disconnectTimers = new Map<string, NodeJS.Timeout>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

function sendToSocket(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function sendToPlayer(playerId: string, payload: unknown) {
  const sockets = playerSockets.get(playerId);
  if (!sockets) return;
  const serialized = JSON.stringify(payload);
  for (const ws of sockets) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(serialized);
    }
  }
}

function serializeRoom(room: ServerRoom): OnlineRoomState {
  return {
    code: room.code,
    status: room.status,
    fen: room.fen,
    turn: room.turn,
    moves: room.moves,
    lastMove: room.lastMove,
    inCheck: room.inCheck,
    winner: room.winner,
    endReason: room.endReason,
    white: room.white,
    black: room.black,
    drawOfferBy: room.drawOfferBy,
    rematchVotes: room.rematchVotes,
    chat: room.chat,
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
  };
}

function broadcastRoom(room: ServerRoom, extra?: Record<string, unknown>) {
  const payload = {
    type: 'room_state',
    room: serializeRoom(room),
    ...extra,
  };
  if (room.white) sendToPlayer(room.white.id, payload);
  if (room.black && room.black.id !== room.white?.id) {
    sendToPlayer(room.black.id, payload);
  }
}

function getOnlinePlayersList(): OnlinePlayerInfo[] {
  const list: OnlinePlayerInfo[] = [];
  for (const [playerId, sockets] of playerSockets.entries()) {
    let hasOpen = false;
    for (const s of sockets) {
      if (s.readyState === WebSocket.OPEN) {
        hasOpen = true;
        break;
      }
    }
    if (!hasOpen) continue;
    const p = db.players[playerId];
    if (!p) continue;
    let inGame = false;
    for (const r of rooms.values()) {
      if (
        r.status === 'playing' &&
        (r.white?.id === playerId || r.black?.id === playerId)
      ) {
        inGame = true;
        break;
      }
    }
    list.push({
      id: p.id,
      username: p.username,
      avatarType: p.avatarType,
      avatarValue: p.avatarValue,
      elo: p.elo,
      wins: p.wins,
      inGame,
    });
  }
  return list.sort((a, b) => b.elo - a.elo);
}

function broadcastOnlinePlayers() {
  const players = getOnlinePlayersList();
  const msg = JSON.stringify({ type: 'online_players', players });
  for (const sockets of playerSockets.values()) {
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(msg);
      }
    }
  }
}

function findActiveRoomForPlayer(playerId: string): ServerRoom | null {
  let latest: ServerRoom | null = null;
  for (const r of rooms.values()) {
    if (r.white?.id === playerId || r.black?.id === playerId) {
      if (r.status !== 'finished') return r;
      if (!latest || r.updatedAt > latest.updatedAt) {
        latest = r;
      }
    }
  }
  return latest;
}

function toSeat(player: PlayerProfile, connected = true): RoomPlayerSeat {
  return {
    id: player.id,
    username: player.username,
    avatarType: player.avatarType,
    avatarValue: player.avatarValue,
    elo: player.elo,
    connected,
  };
}

function recordOnlineGameResult(
  room: ServerRoom,
  winner: PieceColor | 'draw',
  reason: OnlineRoomState['endReason']
) {
  if (!room.white || !room.black) return;
  const whiteProfile = db.players[room.white.id];
  const blackProfile = db.players[room.black.id];
  if (!whiteProfile || !blackProfile) return;

  const whiteScore = winner === 'w' ? 1 : winner === 'b' ? 0 : 0.5;
  const blackScore = 1 - whiteScore;

  const whiteDelta = calculateEloDelta(whiteProfile.elo, blackProfile.elo, whiteScore, 32);
  const blackDelta = calculateEloDelta(blackProfile.elo, whiteProfile.elo, blackScore, 32);

  const whiteBefore = whiteProfile.elo;
  const blackBefore = blackProfile.elo;

  whiteProfile.elo = Math.max(100, whiteProfile.elo + whiteDelta);
  blackProfile.elo = Math.max(100, blackProfile.elo + blackDelta);

  whiteProfile.gamesPlayed += 1;
  blackProfile.gamesPlayed += 1;

  if (winner === 'w') {
    whiteProfile.wins += 1;
    blackProfile.losses += 1;
  } else if (winner === 'b') {
    blackProfile.wins += 1;
    whiteProfile.losses += 1;
  } else {
    whiteProfile.draws += 1;
    blackProfile.draws += 1;
  }

  const now = Date.now();
  whiteProfile.updatedAt = now;
  blackProfile.updatedAt = now;

  // Update seats so UI shows updated ELO
  room.white.elo = whiteProfile.elo;
  room.black.elo = blackProfile.elo;

  const movesCount = Math.ceil(room.moves.length / 2);

  const whiteMatch: MatchRecord = {
    id: `m_${now}_w_${Math.random().toString(36).slice(2, 7)}`,
    playerId: whiteProfile.id,
    opponentName: blackProfile.username,
    opponentAvatarType: blackProfile.avatarType,
    opponentAvatarValue: blackProfile.avatarValue,
    opponentElo: blackBefore,
    mode: 'online',
    playerColor: 'w',
    result: winner === 'w' ? 'win' : winner === 'b' ? 'loss' : 'draw',
    reason: reason || 'completed',
    eloBefore: whiteBefore,
    eloAfter: whiteProfile.elo,
    eloDelta: whiteProfile.elo - whiteBefore,
    movesCount,
    playedAt: now,
  };

  const blackMatch: MatchRecord = {
    id: `m_${now}_b_${Math.random().toString(36).slice(2, 7)}`,
    playerId: blackProfile.id,
    opponentName: whiteProfile.username,
    opponentAvatarType: whiteProfile.avatarType,
    opponentAvatarValue: whiteProfile.avatarValue,
    opponentElo: whiteBefore,
    mode: 'online',
    playerColor: 'b',
    result: winner === 'b' ? 'win' : winner === 'w' ? 'loss' : 'draw',
    reason: reason || 'completed',
    eloBefore: blackBefore,
    eloAfter: blackProfile.elo,
    eloDelta: blackProfile.elo - blackBefore,
    movesCount,
    playedAt: now,
  };

  db.matches.unshift(whiteMatch, blackMatch);
  if (db.matches.length > 500) {
    db.matches = db.matches.slice(0, 500);
  }
  scheduleSave();

  sendToPlayer(whiteProfile.id, { type: 'profile_updated', player: whiteProfile });
  sendToPlayer(blackProfile.id, { type: 'profile_updated', player: blackProfile });
}

function createNewRoom(creator: PlayerProfile, preferredColor: 'w' | 'b' | 'random' = 'random'): ServerRoom {
  const code = generateRoomCode();
  const chess = new Chess();
  const assignWhite =
    preferredColor === 'w' ? true : preferredColor === 'b' ? false : Math.random() < 0.5;
  const now = Date.now();
  const room: ServerRoom = {
    code,
    status: 'waiting',
    fen: chess.fen(),
    turn: 'w',
    moves: [],
    lastMove: null,
    inCheck: false,
    winner: null,
    endReason: null,
    white: assignWhite ? toSeat(creator, true) : null,
    black: assignWhite ? null : toSeat(creator, true),
    drawOfferBy: null,
    rematchVotes: [],
    chat: [],
    createdAt: now,
    updatedAt: now,
    chess,
  };
  rooms.set(code, room);
  return room;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  app.post('/api/profile', (req, res) => {
    const body = req.body as Partial<PlayerProfile>;
    const rawUsername = typeof body.username === 'string' ? body.username.trim() : '';
    if (rawUsername.length < 2 || rawUsername.length > 24) {
      res.status(400).json({ error: 'Username must be between 2 and 24 characters.' });
      return;
    }

    const id =
      typeof body.id === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(body.id)
        ? body.id
        : `cf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

    const existing = db.players[id];
    const now = Date.now();

    const avatarType = body.avatarType === 'upload' ? 'upload' : 'builtin';
    let avatarValue =
      typeof body.avatarValue === 'string' && body.avatarValue.length > 0
        ? body.avatarValue
        : existing?.avatarValue || 'king-emerald';

    if (avatarType === 'upload' && avatarValue.length > 250000) {
      res.status(400).json({ error: 'Uploaded image is too large.' });
      return;
    }

    const player: PlayerProfile = {
      id,
      username: rawUsername,
      avatarType,
      avatarValue,
      boardTheme: body.boardTheme || existing?.boardTheme || 'tournament-green',
      pieceStyle: body.pieceStyle || existing?.pieceStyle || 'classic',
      language: body.language || existing?.language || 'uz',
      themeMode: body.themeMode || existing?.themeMode || 'dark',
      soundEnabled:
        typeof body.soundEnabled === 'boolean'
          ? body.soundEnabled
          : existing?.soundEnabled ?? true,
      elo: existing?.elo ?? 1200,
      gamesPlayed: existing?.gamesPlayed ?? 0,
      wins: existing?.wins ?? 0,
      losses: existing?.losses ?? 0,
      draws: existing?.draws ?? 0,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    db.players[id] = player;
    scheduleSave();
    broadcastOnlinePlayers();
    res.json({ player });
  });

  app.get('/api/profile/:id', (req, res) => {
    const player = db.players[req.params.id];
    if (!player) {
      res.status(404).json({ error: 'Player not found' });
      return;
    }
    const matches = db.matches
      .filter((m) => m.playerId === player.id)
      .slice(0, 30);
    res.json({ player, matches });
  });

  app.post('/api/matches/record', (req, res) => {
    const body = req.body as {
      playerId?: string;
      mode?: 'bot' | 'local';
      difficulty?: BotDifficulty;
      opponentName?: string;
      opponentAvatarType?: 'builtin' | 'upload';
      opponentAvatarValue?: string;
      playerColor?: PieceColor;
      result?: 'win' | 'loss' | 'draw';
      reason?: string;
      movesCount?: number;
    };

    if (!body.playerId || !db.players[body.playerId]) {
      res.status(404).json({ error: 'Player not found' });
      return;
    }
    const player = db.players[body.playerId];
    const mode = body.mode === 'local' ? 'local' : 'bot';
    const result = body.result === 'win' || body.result === 'loss' ? body.result : 'draw';
    const difficulty = body.difficulty || 'medium';
    const now = Date.now();

    const eloBefore = player.elo;
    let eloDelta = 0;

    if (mode === 'bot') {
      const botRating = BOT_ELO[difficulty] || 1200;
      const score = result === 'win' ? 1 : result === 'loss' ? 0 : 0.5;
      eloDelta = calculateEloDelta(eloBefore, botRating, score, 16);
      player.elo = Math.max(100, eloBefore + eloDelta);
      player.gamesPlayed += 1;
      if (result === 'win') player.wins += 1;
      else if (result === 'loss') player.losses += 1;
      else player.draws += 1;
      player.updatedAt = now;
    }

    const match: MatchRecord = {
      id: `m_${now}_${Math.random().toString(36).slice(2, 7)}`,
      playerId: player.id,
      opponentName:
        mode === 'bot'
          ? BOT_NAMES[difficulty]
          : (body.opponentName || 'Player 2').slice(0, 24),
      opponentAvatarType: body.opponentAvatarType === 'upload' ? 'upload' : 'builtin',
      opponentAvatarValue:
        body.opponentAvatarValue || (mode === 'bot' ? 'knight-obsidian' : 'queen-gold'),
      opponentElo: mode === 'bot' ? BOT_ELO[difficulty] : 1200,
      mode,
      difficulty: mode === 'bot' ? difficulty : undefined,
      playerColor: body.playerColor === 'b' ? 'b' : 'w',
      result,
      reason: body.reason || 'completed',
      eloBefore,
      eloAfter: player.elo,
      eloDelta: player.elo - eloBefore,
      movesCount: Math.max(0, Number(body.movesCount || 0)),
      playedAt: now,
    };

    db.matches.unshift(match);
    if (db.matches.length > 500) {
      db.matches = db.matches.slice(0, 500);
    }
    scheduleSave();

    const matches = db.matches.filter((m) => m.playerId === player.id).slice(0, 30);
    res.json({ player, match, matches });
  });

  app.get('/api/leaderboard', (_req, res) => {
    const players = Object.values(db.players)
      .sort((a, b) => {
        if (b.elo !== a.elo) return b.elo - a.elo;
        return b.wins - a.wins;
      })
      .slice(0, 50)
      .map((p) => ({
        id: p.id,
        username: p.username,
        avatarType: p.avatarType,
        avatarValue: p.avatarValue,
        elo: p.elo,
        wins: p.wins,
        losses: p.losses,
        draws: p.draws,
        gamesPlayed: p.gamesPlayed,
      }));
    res.json({ players });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = String(msg.type || '');

      if (type === 'ping') {
        sendToSocket(ws, { type: 'pong' });
        return;
      }

      if (type === 'auth') {
        const playerId = String(msg.playerId || '');
        if (!playerId) return;

        // Ensure profile exists in memory if client already registered earlier
        if (!db.players[playerId] && typeof msg.username === 'string' && msg.username.trim().length >= 2) {
          const now = Date.now();
          db.players[playerId] = {
            id: playerId,
            username: msg.username.trim().slice(0, 24),
            avatarType: msg.avatarType === 'upload' ? 'upload' : 'builtin',
            avatarValue: typeof msg.avatarValue === 'string' ? msg.avatarValue : 'king-emerald',
            boardTheme: 'tournament-green',
            pieceStyle: 'classic',
            language: 'uz',
            themeMode: 'dark',
            soundEnabled: true,
            elo: typeof msg.elo === 'number' ? msg.elo : 1200,
            gamesPlayed: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            createdAt: now,
            updatedAt: now,
          };
          scheduleSave();
        }

        const pendingTimer = disconnectTimers.get(playerId);
        if (pendingTimer) {
          clearTimeout(pendingTimer);
          disconnectTimers.delete(playerId);
        }

        socketToPlayer.set(ws, playerId);
        let set = playerSockets.get(playerId);
        if (!set) {
          set = new Set();
          playerSockets.set(playerId, set);
        }
        set.add(ws);

        // Update connected state in any active room
        for (const r of rooms.values()) {
          let changed = false;
          if (r.white?.id === playerId && !r.white.connected) {
            r.white.connected = true;
            changed = true;
          }
          if (r.black?.id === playerId && !r.black.connected) {
            r.black.connected = true;
            changed = true;
          }
          if (changed) broadcastRoom(r);
        }

        const activeRoom = findActiveRoomForPlayer(playerId);
        sendToSocket(ws, {
          type: 'auth_ok',
          player: db.players[playerId] || null,
          activeRoom: activeRoom && activeRoom.status !== 'finished' ? serializeRoom(activeRoom) : null,
        });
        broadcastOnlinePlayers();
        return;
      }

      const playerId = socketToPlayer.get(ws);
      if (!playerId || !db.players[playerId]) {
        sendToSocket(ws, { type: 'error_msg', code: 'UNAUTHORIZED', message: 'Not authenticated' });
        return;
      }
      const player = db.players[playerId];

      if (type === 'get_online_players') {
        sendToSocket(ws, { type: 'online_players', players: getOnlinePlayersList() });
        return;
      }

      if (type === 'queue_join') {
        if (!matchmakingQueue.includes(playerId)) {
          matchmakingQueue.push(playerId);
        }
        // Try to match two distinct online players
        while (matchmakingQueue.length >= 2) {
          const p1Id = matchmakingQueue.shift()!;
          const p2Id = matchmakingQueue.shift()!;
          if (p1Id === p2Id) {
            matchmakingQueue.unshift(p1Id);
            break;
          }
          const p1 = db.players[p1Id];
          const p2 = db.players[p2Id];
          const p1Online = (playerSockets.get(p1Id)?.size || 0) > 0;
          const p2Online = (playerSockets.get(p2Id)?.size || 0) > 0;
          if (!p1 || !p1Online) {
            if (p2 && p2Online) matchmakingQueue.unshift(p2Id);
            continue;
          }
          if (!p2 || !p2Online) {
            matchmakingQueue.unshift(p1Id);
            continue;
          }

          const room = createNewRoom(p1, 'random');
          if (!room.white) room.white = toSeat(p2, true);
          else room.black = toSeat(p2, true);
          room.status = 'playing';
          room.updatedAt = Date.now();
          broadcastRoom(room, { event: 'match_found' });
          broadcastOnlinePlayers();
          return;
        }
        sendToSocket(ws, { type: 'queue_status', queued: true });
        return;
      }

      if (type === 'queue_leave') {
        const idx = matchmakingQueue.indexOf(playerId);
        if (idx !== -1) matchmakingQueue.splice(idx, 1);
        sendToSocket(ws, { type: 'queue_status', queued: false });
        return;
      }

      if (type === 'create_room') {
        const preferred =
          msg.preferredColor === 'w' || msg.preferredColor === 'b' ? msg.preferredColor : 'random';
        const room = createNewRoom(player, preferred);
        broadcastRoom(room, { event: 'room_created' });
        return;
      }

      if (type === 'join_room') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendToSocket(ws, { type: 'error_msg', code: 'ROOM_NOT_FOUND', message: 'Room not found' });
          return;
        }
        // Rejoin if already seated
        if (room.white?.id === playerId) {
          room.white.connected = true;
          room.white.username = player.username;
          room.white.avatarType = player.avatarType;
          room.white.avatarValue = player.avatarValue;
          broadcastRoom(room);
          return;
        }
        if (room.black?.id === playerId) {
          room.black.connected = true;
          room.black.username = player.username;
          room.black.avatarType = player.avatarType;
          room.black.avatarValue = player.avatarValue;
          broadcastRoom(room);
          return;
        }
        if (room.white && room.black) {
          sendToSocket(ws, { type: 'error_msg', code: 'ROOM_FULL', message: 'Room is full' });
          return;
        }
        if (!room.white) room.white = toSeat(player, true);
        else room.black = toSeat(player, true);
        room.status = 'playing';
        room.updatedAt = Date.now();
        broadcastRoom(room, { event: 'player_joined', joinedPlayerName: player.username });
        broadcastOnlinePlayers();
        return;
      }

      if (type === 'leave_room') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) return;
        if (room.status === 'waiting') {
          rooms.delete(code);
          sendToSocket(ws, { type: 'room_closed', code });
        } else if (room.status === 'playing') {
          if (room.white?.id === playerId) room.white.connected = false;
          if (room.black?.id === playerId) room.black.connected = false;
          broadcastRoom(room);
        }
        broadcastOnlinePlayers();
        return;
      }

      if (type === 'send_invite') {
        const targetId = String(msg.targetPlayerId || '');
        if (!targetId || targetId === playerId) return;
        const targetSockets = playerSockets.get(targetId);
        if (!targetSockets || targetSockets.size === 0) {
          sendToSocket(ws, { type: 'error_msg', code: 'PLAYER_OFFLINE', message: 'Player is offline' });
          return;
        }
        let code = typeof msg.roomCode === 'string' ? msg.roomCode.trim().toUpperCase() : '';
        let room = code ? rooms.get(code) : undefined;
        if (!room) {
          room = createNewRoom(player, 'random');
          code = room.code;
          broadcastRoom(room, { event: 'room_created' });
        }
        const inviteId = `inv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        sendToPlayer(targetId, {
          type: 'game_invite',
          invite: {
            inviteId,
            roomCode: code,
            fromPlayer: {
              id: player.id,
              username: player.username,
              avatarType: player.avatarType,
              avatarValue: player.avatarValue,
              elo: player.elo,
              wins: player.wins,
              inGame: false,
            },
            createdAt: Date.now(),
          },
        });
        sendToSocket(ws, { type: 'invite_sent', targetPlayerId: targetId, roomCode: code });
        return;
      }

      if (type === 'respond_invite') {
        const accept = Boolean(msg.accept);
        const code = String(msg.roomCode || '').trim().toUpperCase();
        const fromId = String(msg.fromPlayerId || '');
        if (!accept) {
          if (fromId) {
            sendToPlayer(fromId, {
              type: 'invite_declined',
              byUsername: player.username,
            });
          }
          return;
        }
        const room = rooms.get(code);
        if (!room) {
          sendToSocket(ws, { type: 'error_msg', code: 'ROOM_NOT_FOUND', message: 'Room expired' });
          return;
        }
        if (room.white && room.black && room.white.id !== playerId && room.black.id !== playerId) {
          sendToSocket(ws, { type: 'error_msg', code: 'ROOM_FULL', message: 'Room is full' });
          return;
        }
        if (room.white?.id !== playerId && room.black?.id !== playerId) {
          if (!room.white) room.white = toSeat(player, true);
          else room.black = toSeat(player, true);
          room.status = 'playing';
          room.updatedAt = Date.now();
        }
        broadcastRoom(room, { event: 'player_joined', joinedPlayerName: player.username });
        broadcastOnlinePlayers();
        return;
      }

      if (type === 'make_move') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room || room.status !== 'playing') return;

        const turn = room.chess.turn();
        const expectedPlayerId = turn === 'w' ? room.white?.id : room.black?.id;
        if (expectedPlayerId !== playerId) {
          sendToSocket(ws, {
            type: 'move_rejected',
            fen: room.fen,
            reason: 'Not your turn',
          });
          return;
        }

        const from = String(msg.from || '');
        const to = String(msg.to || '');
        const promotion = typeof msg.promotion === 'string' ? msg.promotion : undefined;

        try {
          const move = room.chess.move({ from, to, promotion });
          if (!move) {
            sendToSocket(ws, { type: 'move_rejected', fen: room.fen, reason: 'Illegal move' });
            return;
          }

          const entry: MoveEntry = {
            san: move.san,
            from: move.from,
            to: move.to,
            color: move.color,
            piece: move.piece,
            captured: move.captured,
            promotion: move.promotion,
          };

          room.moves.push(entry);
          room.fen = room.chess.fen();
          room.turn = room.chess.turn();
          room.lastMove = { from: move.from, to: move.to };
          room.inCheck = room.chess.inCheck();
          room.drawOfferBy = null;
          room.updatedAt = Date.now();

          if (room.chess.isCheckmate()) {
            room.status = 'finished';
            room.winner = move.color;
            room.endReason = 'checkmate';
            recordOnlineGameResult(room, move.color, 'checkmate');
            broadcastOnlinePlayers();
          } else if (room.chess.isStalemate()) {
            room.status = 'finished';
            room.winner = 'draw';
            room.endReason = 'stalemate';
            recordOnlineGameResult(room, 'draw', 'stalemate');
            broadcastOnlinePlayers();
          } else if (room.chess.isDraw()) {
            room.status = 'finished';
            room.winner = 'draw';
            room.endReason = 'draw';
            recordOnlineGameResult(room, 'draw', 'draw');
            broadcastOnlinePlayers();
          }

          broadcastRoom(room, { event: 'move_made', lastEntry: entry });
        } catch {
          sendToSocket(ws, { type: 'move_rejected', fen: room.fen, reason: 'Illegal move' });
        }
        return;
      }

      if (type === 'send_chat') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) return;
        if (room.white?.id !== playerId && room.black?.id !== playerId) return;
        const text = String(msg.text || '').trim().slice(0, 300);
        if (!text) return;

        const chatMsg: ChatMessage = {
          id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          senderId: player.id,
          senderName: player.username,
          text,
          timestamp: Date.now(),
        };
        room.chat.push(chatMsg);
        if (room.chat.length > 100) room.chat = room.chat.slice(-100);
        room.updatedAt = Date.now();
        broadcastRoom(room, { event: 'chat_message', chatMessage: chatMsg });
        return;
      }

      if (type === 'resign') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room || room.status !== 'playing') return;
        let winner: PieceColor | null = null;
        if (room.white?.id === playerId) winner = 'b';
        else if (room.black?.id === playerId) winner = 'w';
        if (!winner) return;

        room.status = 'finished';
        room.winner = winner;
        room.endReason = 'resign';
        room.drawOfferBy = null;
        room.updatedAt = Date.now();
        recordOnlineGameResult(room, winner, 'resign');
        broadcastRoom(room, { event: 'resigned' });
        broadcastOnlinePlayers();
        return;
      }

      if (type === 'offer_draw') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room || room.status !== 'playing') return;
        const color: PieceColor | null =
          room.white?.id === playerId ? 'w' : room.black?.id === playerId ? 'b' : null;
        if (!color) return;
        room.drawOfferBy = color;
        room.updatedAt = Date.now();
        broadcastRoom(room, { event: 'draw_offered' });
        return;
      }

      if (type === 'respond_draw') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room || room.status !== 'playing' || !room.drawOfferBy) return;
        const myColor: PieceColor | null =
          room.white?.id === playerId ? 'w' : room.black?.id === playerId ? 'b' : null;
        if (!myColor || myColor === room.drawOfferBy) return;

        if (msg.accept) {
          room.status = 'finished';
          room.winner = 'draw';
          room.endReason = 'agreement';
          room.drawOfferBy = null;
          room.updatedAt = Date.now();
          recordOnlineGameResult(room, 'draw', 'agreement');
          broadcastRoom(room, { event: 'draw_accepted' });
          broadcastOnlinePlayers();
        } else {
          room.drawOfferBy = null;
          room.updatedAt = Date.now();
          broadcastRoom(room, { event: 'draw_declined' });
        }
        return;
      }

      if (type === 'request_rematch') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room || room.status !== 'finished') return;
        if (room.white?.id !== playerId && room.black?.id !== playerId) return;

        if (!room.rematchVotes.includes(playerId)) {
          room.rematchVotes.push(playerId);
        }

        if (
          room.white &&
          room.black &&
          room.rematchVotes.includes(room.white.id) &&
          room.rematchVotes.includes(room.black.id)
        ) {
          // Swap colors and reset board
          const prevWhite = room.white;
          const prevBlack = room.black;
          room.white = prevBlack;
          room.black = prevWhite;
          room.chess = new Chess();
          room.fen = room.chess.fen();
          room.turn = 'w';
          room.moves = [];
          room.lastMove = null;
          room.inCheck = false;
          room.winner = null;
          room.endReason = null;
          room.drawOfferBy = null;
          room.rematchVotes = [];
          room.status = 'playing';
          room.updatedAt = Date.now();
          broadcastRoom(room, { event: 'rematch_started' });
          broadcastOnlinePlayers();
        } else {
          room.updatedAt = Date.now();
          broadcastRoom(room, { event: 'rematch_requested' });
        }
      }
    });

    ws.on('close', () => {
      const playerId = socketToPlayer.get(ws);
      socketToPlayer.delete(ws);
      if (!playerId) return;
      const set = playerSockets.get(playerId);
      if (set) {
        set.delete(ws);
        if (set.size === 0) {
          playerSockets.delete(playerId);
          // Remove from matchmaking queue
          const qIdx = matchmakingQueue.indexOf(playerId);
          if (qIdx !== -1) matchmakingQueue.splice(qIdx, 1);

          // Mark temporarily disconnected in rooms immediately
          for (const r of rooms.values()) {
            let changed = false;
            if (r.white?.id === playerId && r.white.connected) {
              r.white.connected = false;
              changed = true;
            }
            if (r.black?.id === playerId && r.black.connected) {
              r.black.connected = false;
              changed = true;
            }
            if (changed) broadcastRoom(r);
          }

          const timer = setTimeout(() => {
            disconnectTimers.delete(playerId);
            broadcastOnlinePlayers();
          }, 3000);
          disconnectTimers.set(playerId, timer);
          broadcastOnlinePlayers();
        }
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`CHESS FRIEND server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
