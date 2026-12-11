export type Language = 'uz' | 'en' | 'ru';

export type ThemeMode = 'dark' | 'light';

export type BoardThemeId = 'tournament-green' | 'midnight-navy' | 'walnut-wood' | 'emerald-slate';

export type PieceStyleId = 'classic' | 'neo' | 'royal';

export type BotDifficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export type PieceColor = 'w' | 'b';

export type AppView =
  | 'menu'
  | 'play-chess'
  | 'play-friend'
  | 'play-local'
  | 'play-bot'
  | 'online-players'
  | 'profile'
  | 'leaderboard'
  | 'settings';

export interface PlayerProfile {
  id: string;
  username: string;
  avatarType: 'builtin' | 'upload';
  avatarValue: string; // builtin avatar ID or compressed data URL
  boardTheme: BoardThemeId;
  pieceStyle: PieceStyleId;
  language: Language;
  themeMode: ThemeMode;
  soundEnabled: boolean;
  elo: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  createdAt: number;
  updatedAt: number;
}

export interface MatchRecord {
  id: string;
  playerId: string;
  opponentName: string;
  opponentAvatarType: 'builtin' | 'upload';
  opponentAvatarValue: string;
  opponentElo: number;
  mode: 'online' | 'bot' | 'local';
  difficulty?: BotDifficulty;
  playerColor: PieceColor;
  result: 'win' | 'loss' | 'draw';
  reason: string;
  eloBefore: number;
  eloAfter: number;
  eloDelta: number;
  movesCount: number;
  playedAt: number;
}

export interface OnlinePlayerInfo {
  id: string;
  username: string;
  avatarType: 'builtin' | 'upload';
  avatarValue: string;
  elo: number;
  wins: number;
  inGame: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface MoveEntry {
  san: string;
  from: string;
  to: string;
  color: PieceColor;
  piece: string;
  captured?: string;
  promotion?: string;
}

export interface RoomPlayerSeat {
  id: string;
  username: string;
  avatarType: 'builtin' | 'upload';
  avatarValue: string;
  elo: number;
  connected: boolean;
}

export interface OnlineRoomState {
  code: string;
  status: 'waiting' | 'playing' | 'finished';
  fen: string;
  turn: PieceColor;
  moves: MoveEntry[];
  lastMove: { from: string; to: string } | null;
  inCheck: boolean;
  winner: PieceColor | 'draw' | null;
  endReason: 'checkmate' | 'stalemate' | 'draw' | 'resign' | 'agreement' | 'abandon' | null;
  white: RoomPlayerSeat | null;
  black: RoomPlayerSeat | null;
  drawOfferBy: PieceColor | null;
  rematchVotes: string[];
  chat: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface GameInvite {
  inviteId: string;
  roomCode: string;
  fromPlayer: OnlinePlayerInfo;
  createdAt: number;
}
