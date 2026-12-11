import React, { useRef, useState } from 'react';
import { Globe, Moon, Sun, Upload, Check } from 'lucide-react';
import { BUILTIN_AVATARS } from '../data/avatars';
import { BOARD_THEMES } from '../data/themes';
import { TRANSLATIONS } from '../i18n/translations';
import type { BoardThemeId, Language, PlayerProfile, ThemeMode } from '../types/chess';
import { compressAvatarImage } from '../utils/imageUpload';
import { PlayerAvatar } from './PlayerAvatar';

interface WelcomeScreenProps {
  initialLanguage: Language;
  initialThemeMode: ThemeMode;
  onLanguageChange: (lang: Language) => void;
  onThemeModeChange: (mode: ThemeMode) => void;
  onComplete: (profileData: {
    username: string;
    avatarType: 'builtin' | 'upload';
    avatarValue: string;
    boardTheme: BoardThemeId;
    language: Language;
    themeMode: ThemeMode;
  }) => Promise<void>;
  existingProfile?: PlayerProfile | null;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  initialLanguage,
  initialThemeMode,
  onLanguageChange,
  onThemeModeChange,
  onComplete,
}) => {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialThemeMode);
  const [username, setUsername] = useState('');
  const [avatarType, setAvatarType] = useState<'builtin' | 'upload'>('builtin');
  const [avatarValue, setAvatarValue] = useState<string>(BUILTIN_AVATARS[0].id);
  const [boardTheme, setBoardTheme] = useState<BoardThemeId>('tournament-green');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[language];

  const handleLangSelect = (lang: Language) => {
    setLanguage(lang);
    onLanguageChange(lang);
  };

  const handleThemeToggle = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    onThemeModeChange(next);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarImage(file);
      setAvatarType('upload');
      setAvatarValue(compressed);
      setError(null);
    } catch {
      setError('Could not process image');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = username.trim();
    if (cleaned.length < 2) {
      setError(t.welcome.usernameError);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onComplete({
        username: cleaned,
        avatarType,
        avatarValue,
        boardTheme,
        language,
        themeMode,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B121E] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top utility bar */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/aistudio/images_283edc02.jpg"
            alt="CHESS"
            className="w-12 h-8 rounded-lg object-cover border border-black/15 dark:border-white/15 shadow-sm"
          />
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 dark:bg-slate-800/90 border border-slate-300/60 dark:border-white/10">
            <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 ml-1.5 mr-0.5 hidden sm:block" />
            {(['uz', 'en', 'ru'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleLangSelect(lang)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  language === lang
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleThemeToggle}
            className="p-2 rounded-lg bg-slate-200/80 dark:bg-slate-800/90 border border-slate-300/60 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-300/70 dark:hover:bg-slate-700 transition-colors"
            aria-label="Toggle theme"
          >
            {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main registration container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-10 pt-2 flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="w-full bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* Left column: Username + Preview + Theme + Continue */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="w-full h-36 sm:h-40 rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-sm">
                  <img
                    src="/assets/aistudio/images_283edc02.jpg"
                    alt="CHESS"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                    {t.appName}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t.welcome.subtitle}
                  </p>
                </div>
              </div>

              {/* Selected avatar + username preview */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-100 dark:bg-[#0B121E]/70 border border-slate-200 dark:border-white/10">
                <PlayerAvatar
                  avatarType={avatarType}
                  avatarValue={avatarValue}
                  username={username || t.appName}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.welcome.usernameLabel}
                  </div>
                  <div className="font-display text-lg font-semibold truncate text-slate-900 dark:text-white mt-0.5">
                    {username.trim() || t.welcome.usernamePlaceholder.split(': ')[1] || 'Grandmaster'}
                  </div>
                </div>
              </div>

              {/* Username input */}
              <div>
                <label
                  htmlFor="cf-username"
                  className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2"
                >
                  {t.welcome.usernameLabel}
                </label>
                <input
                  id="cf-username"
                  type="text"
                  maxLength={24}
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t.welcome.usernamePlaceholder}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B121E] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  autoFocus
                />
                {error && (
                  <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                )}
              </div>

              {/* Favorite board color theme */}
              <div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2.5">
                  {t.welcome.themeSection}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((themeId) => {
                    const cfg = BOARD_THEMES[themeId];
                    const active = boardTheme === themeId;
                    return (
                      <button
                        key={themeId}
                        type="button"
                        onClick={() => setBoardTheme(themeId)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                          active
                            ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/15 ring-1 ring-emerald-500'
                            : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg overflow-hidden grid grid-cols-2 grid-rows-2 shrink-0 border border-black/15">
                          <div style={{ backgroundColor: cfg.lightSquare }} />
                          <div style={{ backgroundColor: cfg.darkSquare }} />
                          <div style={{ backgroundColor: cfg.darkSquare }} />
                          <div style={{ backgroundColor: cfg.lightSquare }} />
                        </div>
                        <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                          {t.settings.boardThemes[themeId]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-60 text-white font-display font-bold text-base shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {submitting ? t.welcome.saving : t.welcome.continueBtn}
            </button>
          </div>

          {/* Right column: Upload + 24 built-in chess avatars */}
          <div className="lg:col-span-7 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-white/10 pt-6 lg:pt-0 lg:pl-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t.welcome.avatarSection}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.welcome.builtinAvatars}
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#0B121E] border border-slate-300 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {t.welcome.uploadPhoto}
              </button>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 max-h-[360px] overflow-y-auto p-1">
              {BUILTIN_AVATARS.map((av) => {
                const selected = avatarType === 'builtin' && avatarValue === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      setAvatarType('builtin');
                      setAvatarValue(av.id);
                    }}
                    title={av.label}
                    className={`relative aspect-square rounded-xl p-1 flex items-center justify-center transition-all cursor-pointer ${
                      selected
                        ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-white dark:ring-offset-[#131D2E] scale-105'
                        : 'hover:scale-105 opacity-90 hover:opacity-100'
                    }`}
                  >
                    <PlayerAvatar
                      avatarType="builtin"
                      avatarValue={av.id}
                      username={av.label}
                      size="lg"
                      className="!w-full !h-full"
                    />
                    {selected && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};
