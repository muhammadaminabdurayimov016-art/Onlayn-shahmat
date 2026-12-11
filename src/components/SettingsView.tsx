import React, { useRef, useState } from 'react';
import { Check, Moon, Sun, Upload, Volume2, VolumeX } from 'lucide-react';
import { BUILTIN_AVATARS } from '../data/avatars';
import { BOARD_THEMES, PIECE_STYLES } from '../data/themes';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  BoardThemeId,
  Language,
  PieceStyleId,
  PlayerProfile,
  ThemeMode,
} from '../types/chess';
import { compressAvatarImage } from '../utils/imageUpload';
import { ChessPieceSvg } from './ChessPieceSvg';
import { PlayerAvatar } from './PlayerAvatar';

interface SettingsViewProps {
  profile: PlayerProfile;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => Promise<void>;
  onBack: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  onUpdateProfile,
  onBack,
}) => {
  const t = TRANSLATIONS[profile.language];
  const [username, setUsername] = useState(profile.username);
  const [savedToast, setSavedToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const flashSaved = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = username.trim();
    if (cleaned.length < 2) return;
    await onUpdateProfile({ username: cleaned });
    flashSaved();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressAvatarImage(file);
      await onUpdateProfile({ avatarType: 'upload', avatarValue: dataUrl });
      flashSaved();
    } catch {
      // ignore invalid file
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.settings.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.settings.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {savedToast && (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {t.settings.savedMsg}
            </span>
          )}
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            {t.chess.backToMenu}
          </button>
        </div>
      </div>

      {/* Profile section */}
      <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-6">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          {t.settings.profileSection}
        </h2>

        <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {t.settings.username}
            </label>
            <input
              type="text"
              maxLength={24}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B121E] border border-slate-300 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            disabled={username.trim().length < 2}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-sm font-bold cursor-pointer whitespace-nowrap"
          >
            {t.settings.saveProfile}
          </button>
        </form>

        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70 border border-dashed border-slate-300 dark:border-white/20">
            <div className="flex items-center gap-3.5">
              <PlayerAvatar
                avatarType={profile.avatarType}
                avatarValue={profile.avatarValue}
                username={profile.username}
                size="lg"
              />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.settings.changeAvatar}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.welcome.builtinAvatars}
                </div>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4" />
              {t.settings.uploadNew}
            </button>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-12 gap-2 pt-2">
            {BUILTIN_AVATARS.map((av) => {
              const selected =
                profile.avatarType === 'builtin' && profile.avatarValue === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={async () => {
                    await onUpdateProfile({ avatarType: 'builtin', avatarValue: av.id });
                    flashSaved();
                  }}
                  title={av.label}
                  className={`relative aspect-square rounded-xl p-0.5 cursor-pointer transition-transform ${
                    selected
                      ? 'ring-2 ring-emerald-500 scale-105'
                      : 'opacity-85 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  <PlayerAvatar
                    avatarType="builtin"
                    avatarValue={av.id}
                    size="sm"
                    className="!w-full !h-full"
                  />
                  {selected && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Board & Piece Styles */}
      <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-6">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          {t.settings.appearanceSection}
        </h2>

        <div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
            {t.settings.boardColors}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((id) => {
              const cfg = BOARD_THEMES[id];
              const active = profile.boardTheme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={async () => {
                    await onUpdateProfile({ boardTheme: id });
                    flashSaved();
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    active
                      ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500'
                      : 'border-slate-200 dark:border-white/10 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden grid grid-cols-2 grid-rows-2 shrink-0 border border-black/15">
                    <div style={{ backgroundColor: cfg.lightSquare }} />
                    <div style={{ backgroundColor: cfg.darkSquare }} />
                    <div style={{ backgroundColor: cfg.darkSquare }} />
                    <div style={{ backgroundColor: cfg.lightSquare }} />
                  </div>
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {t.settings.boardThemes[id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
            {t.settings.pieceStyle}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(Object.keys(PIECE_STYLES) as PieceStyleId[]).map((id) => {
              const active = profile.pieceStyle === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={async () => {
                    await onUpdateProfile({ pieceStyle: id });
                    flashSaved();
                  }}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    active
                      ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500'
                      : 'border-slate-200 dark:border-white/10 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {t.settings.pieceStyles[id]}
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="w-7 h-7">
                      <ChessPieceSvg type="n" color="w" styleId={id} />
                    </div>
                    <div className="w-7 h-7">
                      <ChessPieceSvg type="q" color="b" styleId={id} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sound, Language & Theme Mode */}
      <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          {t.settings.preferencesSection}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={async () => {
              await onUpdateProfile({ soundEnabled: !profile.soundEnabled });
              flashSaved();
            }}
            className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70 border border-slate-200 dark:border-white/10 cursor-pointer"
          >
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t.settings.soundEffects}
            </span>
            {profile.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-emerald-500" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {/* Dark / Light Mode */}
          <div className="flex items-center gap-1 p-1.5 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70 border border-slate-200 dark:border-white/10">
            {(['dark', 'light'] as ThemeMode[]).map((mode) => {
              const active = profile.themeMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={async () => {
                    await onUpdateProfile({ themeMode: mode });
                    flashSaved();
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mode === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                  {mode === 'dark' ? t.settings.darkMode : t.settings.lightMode}
                </button>
              );
            })}
          </div>

          {/* Language */}
          <div className="flex items-center gap-1 p-1.5 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70 border border-slate-200 dark:border-white/10">
            {(['uz', 'en', 'ru'] as Language[]).map((lang) => {
              const active = profile.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={async () => {
                    await onUpdateProfile({ language: lang });
                    flashSaved();
                  }}
                  className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lang === 'uz' ? "O'zb" : lang === 'en' ? 'Eng' : 'Рус'}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
