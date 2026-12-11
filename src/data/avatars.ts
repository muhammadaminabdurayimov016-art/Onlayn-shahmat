export type AvatarPieceIcon = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn' | 'crown' | 'shield';

export interface BuiltinAvatar {
  id: string;
  label: string;
  piece: AvatarPieceIcon;
  bgFrom: string;
  bgTo: string;
  fg: string;
  ring: string;
}

export const BUILTIN_AVATARS: BuiltinAvatar[] = [
  { id: 'king-emerald', label: 'Emerald King', piece: 'king', bgFrom: '#064E3B', bgTo: '#10B981', fg: '#ECFDF5', ring: '#34D399' },
  { id: 'queen-gold', label: 'Royal Queen', piece: 'queen', bgFrom: '#78350F', bgTo: '#F59E0B', fg: '#FFFBEB', ring: '#FBBF24' },
  { id: 'knight-obsidian', label: 'Obsidian Knight', piece: 'knight', bgFrom: '#0F172A', bgTo: '#334155', fg: '#F8FAFC', ring: '#94A3B8' },
  { id: 'rook-crimson', label: 'Fortress Rook', piece: 'rook', bgFrom: '#7F1D1D', bgTo: '#EF4444', fg: '#FEF2F2', ring: '#F87171' },
  { id: 'bishop-azure', label: 'Sage Bishop', piece: 'bishop', bgFrom: '#1E3A8A', bgTo: '#3B82F6', fg: '#EFF6FF', ring: '#60A5FA' },
  { id: 'pawn-jade', label: 'Vanguard Pawn', piece: 'pawn', bgFrom: '#14532D', bgTo: '#22C55E', fg: '#F0FDF4', ring: '#4ADE80' },
  { id: 'crown-imperial', label: 'Imperial Crown', piece: 'crown', bgFrom: '#3B0764', bgTo: '#9333EA', fg: '#FAF5FF', ring: '#C084FC' },
  { id: 'shield-steel', label: 'Steel Shield', piece: 'shield', bgFrom: '#1E293B', bgTo: '#475569', fg: '#F1F5F9', ring: '#CBD5E1' },
  { id: 'king-navy', label: 'Admiral King', piece: 'king', bgFrom: '#0A192F', bgTo: '#1D4ED8', fg: '#E0F2FE', ring: '#38BDF8' },
  { id: 'queen-rose', label: 'Crimson Queen', piece: 'queen', bgFrom: '#881337', bgTo: '#E11D48', fg: '#FFF1F2', ring: '#FB7185' },
  { id: 'knight-amber', label: 'Golden Charger', piece: 'knight', bgFrom: '#713F12', bgTo: '#D97706', fg: '#FEFCE8', ring: '#FACC15' },
  { id: 'rook-teal', label: 'Bastion Rook', piece: 'rook', bgFrom: '#134E4A', bgTo: '#14B8A6', fg: '#F0FDFA', ring: '#2DD4BF' },
  { id: 'bishop-indigo', label: 'Mystic Bishop', piece: 'bishop', bgFrom: '#312E81', bgTo: '#6366F1', fg: '#EEF2FF', ring: '#818CF8' },
  { id: 'pawn-bronze', label: 'Bronze Pawn', piece: 'pawn', bgFrom: '#431407', bgTo: '#EA580C', fg: '#FFF7ED', ring: '#FB923C' },
  { id: 'crown-forest', label: 'Forest Crest', piece: 'crown', bgFrom: '#1A2E05', bgTo: '#65A30D', fg: '#F7FEE7', ring: '#A3E635' },
  { id: 'shield-cyan', label: 'Glacier Guard', piece: 'shield', bgFrom: '#164E63', bgTo: '#06B6D4', fg: '#ECFEFF', ring: '#22D3EE' },
  { id: 'king-mahogany', label: 'Grandmaster Wood', piece: 'king', bgFrom: '#3E2723', bgTo: '#8D6E63', fg: '#FFF8E1', ring: '#D7CCC8' },
  { id: 'queen-violet', label: 'Velvet Queen', piece: 'queen', bgFrom: '#4C1D95', bgTo: '#7C3AED', fg: '#F5F3FF', ring: '#A78BFA' },
  { id: 'knight-emerald', label: 'Emerald Steed', piece: 'knight', bgFrom: '#065F46', bgTo: '#059669', fg: '#ECFDF5', ring: '#6EE7B7' },
  { id: 'rook-slate', label: 'Iron Tower', piece: 'rook', bgFrom: '#27272A', bgTo: '#52525B', fg: '#FAFAFA', ring: '#A1A1AA' },
  { id: 'bishop-amber', label: 'Sun Bishop', piece: 'bishop', bgFrom: '#92400E', bgTo: '#F59E0B', fg: '#FFFBEB', ring: '#FDE68A' },
  { id: 'pawn-sky', label: 'Sky Striker', piece: 'pawn', bgFrom: '#0C4A6E', bgTo: '#0284C7', fg: '#F0F9FF', ring: '#7DD3FC' },
  { id: 'crown-midnight', label: 'Midnight Star', piece: 'crown', bgFrom: '#020617', bgTo: '#1E293B', fg: '#FDE047', ring: '#FACC15' },
  { id: 'shield-olive', label: 'Tournament Crest', piece: 'shield', bgFrom: '#365314', bgTo: '#739552', fg: '#F7FEE7', ring: '#BEF264' },
];

export function getBuiltinAvatar(id: string): BuiltinAvatar {
  return BUILTIN_AVATARS.find((a) => a.id === id) || BUILTIN_AVATARS[0];
}
