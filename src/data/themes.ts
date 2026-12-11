import type { BoardThemeId, PieceStyleId } from '../types/chess';

export interface BoardThemeConfig {
  id: BoardThemeId;
  lightSquare: string;
  darkSquare: string;
  highlightLastLight: string;
  highlightLastDark: string;
  highlightSelected: string;
  coordLight: string;
  coordDark: string;
  accentBg: string;
}

export const BOARD_THEMES: Record<BoardThemeId, BoardThemeConfig> = {
  'tournament-green': {
    id: 'tournament-green',
    lightSquare: '#EBECD0',
    darkSquare: '#739552',
    highlightLastLight: '#F5F682',
    highlightLastDark: '#B9CA43',
    highlightSelected: 'rgba(245, 246, 130, 0.78)',
    coordLight: '#739552',
    coordDark: '#EBECD0',
    accentBg: '#739552',
  },
  'midnight-navy': {
    id: 'midnight-navy',
    lightSquare: '#DEE3E6',
    darkSquare: '#4B7399',
    highlightLastLight: '#9CC7E8',
    highlightLastDark: '#6999C2',
    highlightSelected: 'rgba(156, 199, 232, 0.78)',
    coordLight: '#4B7399',
    coordDark: '#DEE3E6',
    accentBg: '#4B7399',
  },
  'walnut-wood': {
    id: 'walnut-wood',
    lightSquare: '#F0D9B5',
    darkSquare: '#B58863',
    highlightLastLight: '#F6E896',
    highlightLastDark: '#CDB453',
    highlightSelected: 'rgba(246, 232, 150, 0.75)',
    coordLight: '#B58863',
    coordDark: '#F0D9B5',
    accentBg: '#B58863',
  },
  'emerald-slate': {
    id: 'emerald-slate',
    lightSquare: '#D8EBE0',
    darkSquare: '#2D6A4F',
    highlightLastLight: '#A8E6C3',
    highlightLastDark: '#52B788',
    highlightSelected: 'rgba(168, 230, 195, 0.75)',
    coordLight: '#2D6A4F',
    coordDark: '#D8EBE0',
    accentBg: '#2D6A4F',
  },
};

export interface PieceStyleConfig {
  id: PieceStyleId;
  whiteFill: string;
  whiteStroke: string;
  whiteAccent: string;
  blackFill: string;
  blackStroke: string;
  blackAccent: string;
}

export const PIECE_STYLES: Record<PieceStyleId, PieceStyleConfig> = {
  classic: {
    id: 'classic',
    whiteFill: '#FFFFFF',
    whiteStroke: '#1E293B',
    whiteAccent: '#CBD5E1',
    blackFill: '#1E293B',
    blackStroke: '#090D16',
    blackAccent: '#64748B',
  },
  neo: {
    id: 'neo',
    whiteFill: '#F8FAFC',
    whiteStroke: '#334155',
    whiteAccent: '#94A3B8',
    blackFill: '#0F172A',
    blackStroke: '#020617',
    blackAccent: '#38BDF8',
  },
  royal: {
    id: 'royal',
    whiteFill: '#FFF6E5',
    whiteStroke: '#5C3A21',
    whiteAccent: '#E2C08D',
    blackFill: '#422817',
    blackStroke: '#1F1108',
    blackAccent: '#C69749',
  },
};
