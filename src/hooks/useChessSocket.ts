import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  GameInvite,
  OnlinePlayerInfo,
  OnlineRoomState,
  PlayerProfile,
} from '../types/chess';
import { soundEngine } from '../utils/sound';

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

interface SocketNotice {
  id: number;
  kind: 'info' | 'error' | 'success';
  code?: string;
  text: string;
}

export function useChessSocket(
  profile: PlayerProfile | null,
  onProfileSync: (player: PlayerProfile) => void
) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');
  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayerInfo[]>([]);
  const [activeRoom, setActiveRoom] = useState<OnlineRoomState | null>(null);
  const [isQueued, setIsQueued] = useState(false);
  const [incomingInvites, setIncomingInvites] = useState<GameInvite[]>([]);
  const [notice, setNotice] = useState<SocketNotice | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const profileRef = useRef<PlayerProfile | null>(profile);
  const reconnectTimerRef = useRef<number | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const retryCountRef = useRef(0);
  const prevMovesLenRef = useRef(0);
  const prevStatusRef = useRef<string | null>(null);

  profileRef.current = profile;

  const pushNotice = useCallback(
    (kind: SocketNotice['kind'], text: string, code?: string) => {
      setNotice({ id: Date.now(), kind, text, code });
    },
    []
  );

  const sendPayload = useCallback((data: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    if (!profile) {
      setConnectionStatus('disconnected');
      return;
    }

    let disposed = false;

    const connect = () => {
      if (disposed) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws`;
      setConnectionStatus(retryCountRef.current > 0 ? 'reconnecting' : 'connecting');

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (disposed) {
          ws.close();
          return;
        }
        retryCountRef.current = 0;
        setConnectionStatus('connected');
        const p = profileRef.current;
        if (p) {
          ws.send(
            JSON.stringify({
              type: 'auth',
              playerId: p.id,
              username: p.username,
              avatarType: p.avatarType,
              avatarValue: p.avatarValue,
              elo: p.elo,
            })
          );
        }
        if (pingIntervalRef.current) window.clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 20000);
      };

      ws.onmessage = (event) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(event.data)) as Record<string, unknown>;
        } catch {
          return;
        }

        const type = String(msg.type || '');
        if (type === 'pong') return;

        if (type === 'auth_ok') {
          if (msg.player) {
            onProfileSync(msg.player as PlayerProfile);
          }
          if (msg.activeRoom) {
            const room = msg.activeRoom as OnlineRoomState;
            prevMovesLenRef.current = room.moves.length;
            prevStatusRef.current = room.status;
            setActiveRoom(room);
          }
          return;
        }

        if (type === 'profile_updated' && msg.player) {
          onProfileSync(msg.player as PlayerProfile);
          return;
        }

        if (type === 'online_players' && Array.isArray(msg.players)) {
          setOnlinePlayers(msg.players as OnlinePlayerInfo[]);
          return;
        }

        if (type === 'queue_status') {
          setIsQueued(Boolean(msg.queued));
          return;
        }

        if (type === 'room_state' && msg.room) {
          const room = msg.room as OnlineRoomState;
          const eventName = typeof msg.event === 'string' ? msg.event : '';

          if (eventName === 'match_found' || eventName === 'player_joined' || eventName === 'rematch_started') {
            setIsQueued(false);
            soundEngine.playGameStart();
          } else if (eventName === 'move_made') {
            const last = room.moves[room.moves.length - 1];
            if (room.status === 'finished') {
              soundEngine.playCheckmate();
            } else if (room.inCheck) {
              soundEngine.playCheck();
            } else if (last?.captured) {
              soundEngine.playCapture();
            } else {
              soundEngine.playMove();
            }
          } else if (
            (eventName === 'resigned' || eventName === 'draw_accepted') &&
            prevStatusRef.current !== 'finished'
          ) {
            soundEngine.playCheckmate();
          }

          prevMovesLenRef.current = room.moves.length;
          prevStatusRef.current = room.status;
          setActiveRoom(room);
          return;
        }

        if (type === 'room_closed') {
          setActiveRoom(null);
          return;
        }

        if (type === 'game_invite' && msg.invite) {
          const inv = msg.invite as GameInvite;
          setIncomingInvites((prev) => {
            if (prev.some((i) => i.inviteId === inv.inviteId)) return prev;
            return [inv, ...prev];
          });
          soundEngine.playGameStart();
          return;
        }

        if (type === 'invite_declined') {
          const by = String(msg.byUsername || 'Player');
          pushNotice('info', `${by}`, 'INVITE_DECLINED');
          return;
        }

        if (type === 'error_msg') {
          const code = typeof msg.code === 'string' ? msg.code : 'ERROR';
          const text = typeof msg.message === 'string' ? msg.message : 'Error';
          pushNotice('error', text, code);
        }
      };

      ws.onclose = () => {
        if (pingIntervalRef.current) {
          window.clearInterval(pingIntervalRef.current);
          pingIntervalRef.current = null;
        }
        if (disposed) return;
        setConnectionStatus('reconnecting');
        const delay = Math.min(8000, 1000 * Math.pow(1.5, retryCountRef.current));
        retryCountRef.current += 1;
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (pingIntervalRef.current) window.clearInterval(pingIntervalRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [profile?.id]);

  // Keep server auth metadata fresh when user updates username/avatar
  useEffect(() => {
    if (!profile || connectionStatus !== 'connected') return;
    sendPayload({
      type: 'auth',
      playerId: profile.id,
      username: profile.username,
      avatarType: profile.avatarType,
      avatarValue: profile.avatarValue,
      elo: profile.elo,
    });
  }, [profile?.username, profile?.avatarType, profile?.avatarValue, connectionStatus, sendPayload]);

  const actions = {
    createRoom: (preferredColor: 'w' | 'b' | 'random' = 'random') =>
      sendPayload({ type: 'create_room', preferredColor }),
    joinRoom: (code: string) => sendPayload({ type: 'join_room', code }),
    leaveRoom: (code: string) => {
      sendPayload({ type: 'leave_room', code });
      setActiveRoom(null);
    },
    makeMove: (code: string, move: { from: string; to: string; promotion?: string }) =>
      sendPayload({ type: 'make_move', code, ...move }),
    sendChat: (code: string, text: string) => sendPayload({ type: 'send_chat', code, text }),
    resign: (code: string) => sendPayload({ type: 'resign', code }),
    offerDraw: (code: string) => sendPayload({ type: 'offer_draw', code }),
    respondDraw: (code: string, accept: boolean) =>
      sendPayload({ type: 'respond_draw', code, accept }),
    requestRematch: (code: string) => sendPayload({ type: 'request_rematch', code }),
    joinQueue: () => sendPayload({ type: 'queue_join' }),
    leaveQueue: () => {
      sendPayload({ type: 'queue_leave' });
      setIsQueued(false);
    },
    sendInvite: (targetPlayerId: string, roomCode?: string) =>
      sendPayload({ type: 'send_invite', targetPlayerId, roomCode }),
    respondInvite: (invite: GameInvite, accept: boolean) => {
      sendPayload({
        type: 'respond_invite',
        inviteId: invite.inviteId,
        accept,
        roomCode: invite.roomCode,
        fromPlayerId: invite.fromPlayer.id,
      });
      setIncomingInvites((prev) => prev.filter((i) => i.inviteId !== invite.inviteId));
    },
    dismissNotice: () => setNotice(null),
  };

  return {
    connectionStatus,
    onlinePlayers,
    activeRoom,
    isQueued,
    incomingInvites,
    notice,
    actions,
  };
}
