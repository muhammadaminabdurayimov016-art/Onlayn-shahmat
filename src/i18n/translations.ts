import type { BoardThemeId, BotDifficulty, Language, PieceStyleId } from '../types/chess';

export interface Translations {
  appName: string;
  welcome: {
    subtitle: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    usernameError: string;
    avatarSection: string;
    uploadPhoto: string;
    builtinAvatars: string;
    themeSection: string;
    languageSection: string;
    continueBtn: string;
    saving: string;
  };
  nav: {
    menu: string;
    playChess: string;
    playFriend: string;
    playLocal: string;
    playBot: string;
    onlinePlayers: string;
    profile: string;
    leaderboard: string;
    settings: string;
  };
  status: {
    online: string;
    offline: string;
    connecting: string;
    reconnecting: string;
    inGame: string;
    available: string;
  };
  menu: {
    heroTitle: string;
    heroDesc: string;
    playChessDesc: string;
    playFriendDesc: string;
    playLocalDesc: string;
    playBotDesc: string;
    onlinePlayersDesc: string;
    profileDesc: string;
    leaderboardDesc: string;
    settingsDesc: string;
    ratingLabel: string;
    winsLabel: string;
    gamesLabel: string;
  };
  chess: {
    white: string;
    black: string;
    random: string;
    yourTurn: string;
    opponentTurn: string;
    whiteTurn: string;
    blackTurn: string;
    check: string;
    checkmate: string;
    stalemate: string;
    draw: string;
    resigned: string;
    whiteWins: string;
    blackWins: string;
    youWin: string;
    youLose: string;
    drawResult: string;
    moveHistory: string;
    noMovesYet: string;
    capturedPieces: string;
    promoteTitle: string;
    restart: string;
    undo: string;
    flipBoard: string;
    autoRotate: string;
    resign: string;
    offerDraw: string;
    drawOffered: string;
    accept: string;
    decline: string;
    rematch: string;
    rematchWaiting: string;
    rematchOpponentAsked: string;
    backToMenu: string;
    newGame: string;
    soundOn: string;
    soundOff: string;
  };
  playChess: {
    title: string;
    subtitle: string;
    findMatch: string;
    cancelSearch: string;
    searchingTitle: string;
    searchingDesc: string;
    orPlayBot: string;
    orCreateRoom: string;
    onlineNow: string;
  };
  playFriend: {
    title: string;
    subtitle: string;
    createRoom: string;
    chooseSide: string;
    joinRoom: string;
    roomCodePlaceholder: string;
    joinBtn: string;
    roomCodeLabel: string;
    copyCode: string;
    copyLink: string;
    copied: string;
    waitingFriend: string;
    waitingDesc: string;
    friendJoined: string;
    opponentDisconnected: string;
    leaveRoom: string;
    chatTitle: string;
    chatPlaceholder: string;
    send: string;
    noChatYet: string;
    roomNotFound: string;
    roomFull: string;
    inviteByUsername: string;
    inviteSent: string;
  };
  playLocal: {
    title: string;
    subtitle: string;
    player1Label: string;
    player2Label: string;
    startMatch: string;
    changePlayers: string;
  };
  playBot: {
    title: string;
    subtitle: string;
    selectDifficulty: string;
    selectColor: string;
    startBotGame: string;
    botThinking: string;
    difficulties: Record<BotDifficulty, { name: string; desc: string; elo: string }>;
  };
  onlinePlayers: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    challenge: string;
    noPlayers: string;
    noPlayersDesc: string;
    youBadge: string;
    inviteModalTitle: string;
    inviteModalDesc: string;
    inviteDeclined: string;
  };
  profile: {
    title: string;
    elo: string;
    totalGames: string;
    wins: string;
    losses: string;
    draws: string;
    winRate: string;
    recentMatches: string;
    noMatches: string;
    vs: string;
    moves: string;
    modes: {
      online: string;
      bot: string;
      local: string;
    };
    results: {
      win: string;
      loss: string;
      draw: string;
    };
  };
  leaderboard: {
    title: string;
    subtitle: string;
    rank: string;
    player: string;
    rating: string;
    wins: string;
    games: string;
    empty: string;
  };
  settings: {
    title: string;
    subtitle: string;
    profileSection: string;
    username: string;
    changeAvatar: string;
    uploadNew: string;
    saveProfile: string;
    savedMsg: string;
    appearanceSection: string;
    boardColors: string;
    pieceStyle: string;
    themeMode: string;
    darkMode: string;
    lightMode: string;
    preferencesSection: string;
    soundEffects: string;
    language: string;
    boardThemes: Record<BoardThemeId, string>;
    pieceStyles: Record<PieceStyleId, string>;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  uz: {
    appName: 'CHESS',
    welcome: {
      subtitle: "Do'stlaringiz va aqlli bot bilan real vaqtda shaxmat o'ynang",
      usernameLabel: 'Foydalanuvchi nomi (nikneym)',
      usernamePlaceholder: 'Masalan: GrandmasterUz',
      usernameError: "Iltimos, kamida 2 ta belgidan iborat ism kiriting",
      avatarSection: 'Profil rasmini tanlang',
      uploadPhoto: 'Qurilmadan yuklash',
      builtinAvatars: '24 ta shaxmat avatari',
      themeSection: 'Sevimli taxta rangini tanlang',
      languageSection: 'Til',
      continueBtn: 'Davom etish',
      saving: 'Saqlanmoqda...',
    },
    nav: {
      menu: 'Asosiy menyu',
      playChess: "Shaxmat o'ynash",
      playFriend: "Do'st bilan o'ynash",
      playLocal: "Bitta qurilmada",
      playBot: 'Bot bilan (AI)',
      onlinePlayers: "Onlayn o'yinchilar",
      profile: 'Profil',
      leaderboard: 'Reyting jadvali',
      settings: 'Sozlamalar',
    },
    status: {
      online: 'Onlayn',
      offline: 'Oflayn',
      connecting: 'Ulanmoqda...',
      reconnecting: 'Qayta ulanmoqda...',
      inGame: "O'yinda",
      available: "Bo'sh",
    },
    menu: {
      heroTitle: "Shaxmat maydoniga xush kelibsiz",
      heroDesc: "Tezkor onlayn duel, do'stlar uchun xususiy xonalar va 5 bosqichli aqlli shaxmat boti.",
      playChessDesc: "Onlayn raqib bilan tezkor o'yin boshlang",
      playFriendDesc: "Xona kodi orqali do'stingiz bilan 1 vs 1 o'ynang",
      playLocalDesc: "Bitta telefon yoki kompyuterda ikki kishilik o'yin",
      playBotDesc: "5 xil qiyinlik darajasidagi aqlli botga qarshi",
      onlinePlayersDesc: "Hozir onlayn bo'lgan o'yinchilarni ko'ring va taklif qiling",
      profileDesc: "ELO reyting, g'alabalar statistikasi va o'yinlar tarixi",
      leaderboardDesc: "Eng kuchli shaxmatchilar reytingi",
      settingsDesc: "Avatar, taxta rangi, figuralar, ovoz va til sozlamalari",
      ratingLabel: 'Reyting',
      winsLabel: "G'alabalar",
      gamesLabel: "O'yinlar",
    },
    chess: {
      white: 'Oq',
      black: 'Qora',
      random: 'Tasodifiy',
      yourTurn: 'Sizning navbatingiz',
      opponentTurn: 'Raqib navbati',
      whiteTurn: 'Oqlar navbati',
      blackTurn: 'Qoralar navbati',
      check: 'Shoh!',
      checkmate: 'Mot!',
      stalemate: 'Pat!',
      draw: 'Durang',
      resigned: 'Taslim bo‘ldi',
      whiteWins: "Oqlar g'alaba qozondi",
      blackWins: "Qoralar g'alaba qozondi",
      youWin: "Siz g'alaba qozondingiz!",
      youLose: "Siz yutqazdingiz",
      drawResult: "O'yin durang bilan tugadi",
      moveHistory: 'Yurishlar',
      noMovesYet: "Hali yurish qilinmadi (masalan: 1. d4)",
      capturedPieces: 'Olingan figuralar',
      promoteTitle: 'Piyodani almashtirish',
      restart: 'Qaytadan boshlash',
      undo: 'Ortga qaytarish',
      flipBoard: 'Taxtani aylantirish',
      autoRotate: 'Avto-aylantirish',
      resign: "Taslim bo'lish",
      offerDraw: 'Durang taklif qilish',
      drawOffered: 'Raqib durang taklif qildi',
      accept: 'Qabul qilish',
      decline: 'Rad etish',
      rematch: 'Revansh',
      rematchWaiting: "Raqib javobi kutilmoqda...",
      rematchOpponentAsked: 'Raqib revansh so‘radi!',
      backToMenu: 'Menyuga qaytish',
      newGame: "Yangi o'yin",
      soundOn: 'Ovoz yoniq',
      soundOff: "Ovoz o'chiq",
    },
    playChess: {
      title: "Tezkor onlayn shaxmat",
      subtitle: "Hozir tarmoqda bo'lgan haqiqiy o'yinchi bilan avtomatik juftlashtirish",
      findMatch: "Raqib qidirish",
      cancelSearch: 'Qidiruvni to‘xtatish',
      searchingTitle: 'Raqib qidirilmoqda...',
      searchingDesc: "Boshqa onlayn o'yinchi ulanishi kutilmoqda. Xohlasangiz xususiy xona ochib do'stingizga havola yuboring.",
      orPlayBot: 'Bot bilan mashq qilish',
      orCreateRoom: "Do'st uchun xona ochish",
      onlineNow: "Hozir onlayn",
    },
    playFriend: {
      title: "Do'st bilan onlayn 1 vs 1",
      subtitle: "Xususiy xona yarating yoki do'stingiz yuborgan kodni kiriting",
      createRoom: 'Xona yaratish',
      chooseSide: 'Rangni tanlang',
      joinRoom: 'Xonaga kirish',
      roomCodePlaceholder: 'Kod (masalan: 8K4M9P)',
      joinBtn: 'Kirish',
      roomCodeLabel: 'Xona kodi',
      copyCode: 'Kodni nusxalash',
      copyLink: 'Havolani nusxalash',
      copied: 'Nusxalandi!',
      waitingFriend: "Do'stingiz kutilmoqda...",
      waitingDesc: "Yuqoridagi kodni yoki havolani do'stingizga yuboring. U kirishi bilan o'yin boshlanadi.",
      friendJoined: "Do'stingiz xonaga qo'shildi!",
      opponentDisconnected: "Raqib vaqtincha uzildi, qayta ulanishi kutilmoqda...",
      leaveRoom: 'Xonadan chiqish',
      chatTitle: 'Xona chati',
      chatPlaceholder: 'Xabar yozing...',
      send: 'Yuborish',
      noChatYet: "Xabarlar yo'q. Salomlashing!",
      roomNotFound: 'Bunday kodli xona topilmadi',
      roomFull: "Bu xona allaqachon to'lgan",
      inviteByUsername: "Onlayn o'yinchini taklif qilish",
      inviteSent: 'Taklif yuborildi',
    },
    playLocal: {
      title: 'Bitta qurilmada 1 vs 1',
      subtitle: "2 ta o'yinchi botsiz, navbat bilan (Oq va Qora) bitta telefon yoki kompyuterda o'ynaydi",
      player1Label: "1-o'yinchi (Oqlar)",
      player2Label: "2-o'yinchi (Qoralar)",
      startMatch: "O'yinni boshlash",
      changePlayers: "O'yinchilarni o'zgartirish",
    },
    playBot: {
      title: 'Kompyuter (BOT) bilan o‘ynash',
      subtitle: 'Qiyinlik darajasi va rangni tanlang',
      selectDifficulty: 'Qiyinlik darajasi',
      selectColor: 'Sizning rangingiz',
      startBotGame: "Bot bilan o'yinni boshlash",
      botThinking: 'Bot o‘ylamoqda...',
      difficulties: {
        beginner: { name: 'Boshlang‘ich', desc: 'Shaxmatni endi o‘rganayotganlar uchun', elo: '600' },
        easy: { name: 'Oson', desc: 'Oddiy taktik yurishlar', elo: '900' },
        medium: { name: "O'rtacha", desc: 'Muvozanatli pozitsion o‘yin', elo: '1250' },
        hard: { name: 'Qiyin', desc: 'Chuqur hisob-kitob va himoya', elo: '1600' },
        expert: { name: 'Ekspert', desc: 'Usta darajasidagi kuchli AI', elo: '1950' },
      },
    },
    onlinePlayers: {
      title: "Onlayn o'yinchilar",
      subtitle: "Haqiqiy ulangan shaxmatchilar ro'yxati — darhol o'yinga taklif qiling",
      searchPlaceholder: 'Nikneym bo‘yicha qidirish...',
      challenge: 'Taklif qilish',
      noPlayers: "Hozircha boshqa onlayn o'yinchilar yo'q",
      noPlayersDesc: "Boshqa qurilmadan yoki brauzer oynasidan kirganingizda o'yinchilar shu yerda paydo bo'ladi.",
      youBadge: 'Siz',
      inviteModalTitle: "O'yinga taklif!",
      inviteModalDesc: "sizni 1 vs 1 shaxmat o'yiniga taklif qildi",
      inviteDeclined: "taklifingizni rad etdi",
    },
    profile: {
      title: 'O‘yinchi profili',
      elo: 'ELO Reyting',
      totalGames: "Jami o'yinlar",
      wins: "G'alabalar",
      losses: "Mag'lubiyatlar",
      draws: 'Duranglar',
      winRate: "G'alaba foizi",
      recentMatches: "So'nggi o'yinlar tarixi",
      noMatches: "Hali yakunlangan o'yinlar yo'q. Birinchi partiyani o'ynang!",
      vs: 'qarshi',
      moves: 'yurish',
      modes: {
        online: 'Onlayn',
        bot: 'Bot',
        local: 'Mahalliy',
      },
      results: {
        win: "G'alaba",
        loss: "Mag'lubiyat",
        draw: 'Durang',
      },
    },
    leaderboard: {
      title: 'Reyting jadvali',
      subtitle: 'Eng yuqori ELO reytingiga ega shaxmatchilar',
      rank: 'O‘rin',
      player: "O'yinchi",
      rating: 'ELO',
      wins: "G'alabalar",
      games: "O'yinlar",
      empty: "Hali o'yinchilar ro'yxatdan o'tmagan",
    },
    settings: {
      title: 'Sozlamalar',
      subtitle: "Profil, taxta ko'rinishi, ovoz va tilni moslang",
      profileSection: 'Profil ma’lumotlari',
      username: 'Ismi (Nikneym)',
      changeAvatar: "Rasm qo'yish joyi",
      uploadNew: "Qurilmadan rasm qo'yish",
      saveProfile: 'Saqlash',
      savedMsg: 'O‘zgarishlar saqlandi',
      appearanceSection: 'Taxta va ko‘rinish',
      boardColors: 'Taxta ranglari',
      pieceStyle: 'Figuralar uslubi',
      themeMode: 'Mavzu rejimi',
      darkMode: 'Tungi rejim',
      lightMode: 'Kunduzgi rejim',
      preferencesSection: 'Tizim',
      soundEffects: 'Ovoz effektlari',
      language: 'Ilova tili',
      boardThemes: {
        'tournament-green': 'Turnir yashili',
        'midnight-navy': 'Tungi ko‘k',
        'walnut-wood': 'Yong‘oq yog‘ochi',
        'emerald-slate': 'Zumrad tosh',
      },
      pieceStyles: {
        classic: 'Klassik Staunton',
        neo: 'Neo Zamonaviy',
        royal: 'Qirollik yog‘och',
      },
    },
  },
  en: {
    appName: 'CHESS',
    welcome: {
      subtitle: 'Play real-time chess with friends and an intelligent chess bot',
      usernameLabel: 'Username (Nickname)',
      usernamePlaceholder: 'e.g. GrandmasterAlex',
      usernameError: 'Please enter a username with at least 2 characters',
      avatarSection: 'Choose your profile avatar',
      uploadPhoto: 'Upload photo',
      builtinAvatars: '24 chess avatars',
      themeSection: 'Choose favorite board theme',
      languageSection: 'Language',
      continueBtn: 'Continue',
      saving: 'Saving...',
    },
    nav: {
      menu: 'Main Menu',
      playChess: 'Play Chess',
      playFriend: 'Play with Friend',
      playLocal: 'Play on One Device',
      playBot: 'Play with Bot',
      onlinePlayers: 'Online Players',
      profile: 'Profile',
      leaderboard: 'Leaderboard',
      settings: 'Settings',
    },
    status: {
      online: 'Online',
      offline: 'Offline',
      connecting: 'Connecting...',
      reconnecting: 'Reconnecting...',
      inGame: 'In Game',
      available: 'Available',
    },
    menu: {
      heroTitle: 'Step up to the chessboard',
      heroDesc: 'Instant online matchmaking, private rooms with friends, and a 5-tier chess engine.',
      playChessDesc: 'Find an online opponent for a quick match',
      playFriendDesc: 'Create a private room or join by code',
      playLocalDesc: 'Two players on the same phone or computer',
      playBotDesc: 'Challenge the AI across 5 difficulty levels',
      onlinePlayersDesc: 'See who is connected right now and send invites',
      profileDesc: 'View your ELO rating, win rate, and match history',
      leaderboardDesc: 'Top players ranked by ELO rating',
      settingsDesc: 'Customize avatar, board colors, pieces, sound, and language',
      ratingLabel: 'Rating',
      winsLabel: 'Wins',
      gamesLabel: 'Games',
    },
    chess: {
      white: 'White',
      black: 'Black',
      random: 'Random',
      yourTurn: 'Your turn',
      opponentTurn: "Opponent's turn",
      whiteTurn: "White's turn",
      blackTurn: "Black's turn",
      check: 'Check!',
      checkmate: 'Checkmate!',
      stalemate: 'Stalemate!',
      draw: 'Draw',
      resigned: 'Resigned',
      whiteWins: 'White wins',
      blackWins: 'Black wins',
      youWin: 'You win!',
      youLose: 'You lost',
      drawResult: 'Game ended in a draw',
      moveHistory: 'Move History',
      noMovesYet: 'No moves yet',
      capturedPieces: 'Captured pieces',
      promoteTitle: 'Promote Pawn',
      restart: 'Restart',
      undo: 'Undo',
      flipBoard: 'Flip Board',
      autoRotate: 'Auto-rotate',
      resign: 'Resign',
      offerDraw: 'Offer Draw',
      drawOffered: 'Opponent offered a draw',
      accept: 'Accept',
      decline: 'Decline',
      rematch: 'Rematch',
      rematchWaiting: 'Waiting for opponent...',
      rematchOpponentAsked: 'Opponent wants a rematch!',
      backToMenu: 'Back to Menu',
      newGame: 'New Game',
      soundOn: 'Sound On',
      soundOff: 'Sound Off',
    },
    playChess: {
      title: 'Quick Online Match',
      subtitle: 'Pair automatically with a real connected opponent',
      findMatch: 'Find Opponent',
      cancelSearch: 'Cancel Search',
      searchingTitle: 'Searching for an opponent...',
      searchingDesc: 'Waiting for another player to join the queue. You can also create a private room for a friend.',
      orPlayBot: 'Practice vs Bot',
      orCreateRoom: 'Create Friend Room',
      onlineNow: 'Online now',
    },
    playFriend: {
      title: 'Play with Friend — 1 vs 1',
      subtitle: 'Create a private room or join using a friend’s room code',
      createRoom: 'Create Room',
      chooseSide: 'Choose Side',
      joinRoom: 'Join Room',
      roomCodePlaceholder: 'Enter code (e.g. 8K4M9P)',
      joinBtn: 'Join',
      roomCodeLabel: 'Room Code',
      copyCode: 'Copy Code',
      copyLink: 'Copy Link',
      copied: 'Copied!',
      waitingFriend: 'Waiting for your friend...',
      waitingDesc: 'Share the room code or link with your friend. The game starts as soon as they join.',
      friendJoined: 'Your friend joined the room!',
      opponentDisconnected: 'Opponent disconnected temporarily, waiting to reconnect...',
      leaveRoom: 'Leave Room',
      chatTitle: 'Room Chat',
      chatPlaceholder: 'Type a message...',
      send: 'Send',
      noChatYet: 'No messages yet. Say hello!',
      roomNotFound: 'Room not found with that code',
      roomFull: 'This room is already full',
      inviteByUsername: 'Invite an online player',
      inviteSent: 'Invite sent',
    },
    playLocal: {
      title: 'Play on One Device — 1 vs 1',
      subtitle: 'Two friends take turns on the same phone or computer',
      player1Label: 'Player 1 (White)',
      player2Label: 'Player 2 (Black)',
      startMatch: 'Start Match',
      changePlayers: 'Change Players',
    },
    playBot: {
      title: 'Play with Computer (BOT)',
      subtitle: 'Select difficulty level and your color',
      selectDifficulty: 'Difficulty Level',
      selectColor: 'Your Color',
      startBotGame: 'Start Bot Game',
      botThinking: 'Bot is thinking...',
      difficulties: {
        beginner: { name: 'Beginner', desc: 'Great for learning the basics', elo: '600' },
        easy: { name: 'Easy', desc: 'Casual tactical play', elo: '900' },
        medium: { name: 'Medium', desc: 'Balanced positional play', elo: '1250' },
        hard: { name: 'Hard', desc: 'Deep calculation and solid defense', elo: '1600' },
        expert: { name: 'Expert', desc: 'Master-level tactical engine', elo: '1950' },
      },
    },
    onlinePlayers: {
      title: 'Online Players',
      subtitle: 'Real players currently connected — send a direct challenge',
      searchPlaceholder: 'Search by username...',
      challenge: 'Invite',
      noPlayers: 'No other online players right now',
      noPlayersDesc: 'When another player opens the app on another device or tab, they will appear here.',
      youBadge: 'You',
      inviteModalTitle: 'Game Invitation!',
      inviteModalDesc: 'invited you to a 1 vs 1 chess match',
      inviteDeclined: 'declined your invitation',
    },
    profile: {
      title: 'Player Profile',
      elo: 'ELO Rating',
      totalGames: 'Total Games',
      wins: 'Wins',
      losses: 'Losses',
      draws: 'Draws',
      winRate: 'Win Percentage',
      recentMatches: 'Recent Match History',
      noMatches: 'No completed matches yet. Play your first game!',
      vs: 'vs',
      moves: 'moves',
      modes: {
        online: 'Online',
        bot: 'Bot',
        local: 'Local',
      },
      results: {
        win: 'Win',
        loss: 'Loss',
        draw: 'Draw',
      },
    },
    leaderboard: {
      title: 'Leaderboard',
      subtitle: 'Top players ranked by ELO rating',
      rank: 'Rank',
      player: 'Player',
      rating: 'ELO',
      wins: 'Wins',
      games: 'Games',
      empty: 'No registered players yet',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Personalize your profile, board, audio, and language',
      profileSection: 'Profile Details',
      username: 'Username',
      changeAvatar: 'Change Avatar',
      uploadNew: 'Upload Photo',
      saveProfile: 'Save Changes',
      savedMsg: 'Settings saved',
      appearanceSection: 'Board & Appearance',
      boardColors: 'Board Colors',
      pieceStyle: 'Piece Style',
      themeMode: 'Theme Mode',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      preferencesSection: 'System',
      soundEffects: 'Sound Effects',
      language: 'Language',
      boardThemes: {
        'tournament-green': 'Tournament Green',
        'midnight-navy': 'Midnight Navy',
        'walnut-wood': 'Walnut Wood',
        'emerald-slate': 'Emerald Slate',
      },
      pieceStyles: {
        classic: 'Classic Staunton',
        neo: 'Neo Modern',
        royal: 'Royal Wood',
      },
    },
  },
  ru: {
    appName: 'CHESS',
    welcome: {
      subtitle: 'Играйте в шахматы онлайн с друзьями и умным ботом в реальном времени',
      usernameLabel: 'Имя пользователя (никнейм)',
      usernamePlaceholder: 'Например: GrandmasterRu',
      usernameError: 'Введите имя длиной не менее 2 символов',
      avatarSection: 'Выберите аватар профиля',
      uploadPhoto: 'Загрузить фото',
      builtinAvatars: '24 шахматных аватара',
      themeSection: 'Выберите цвет доски',
      languageSection: 'Язык',
      continueBtn: 'Продолжить',
      saving: 'Сохранение...',
    },
    nav: {
      menu: 'Главное меню',
      playChess: 'Играть в шахматы',
      playFriend: 'Играть с другом',
      playLocal: 'На одном устройстве',
      playBot: 'Играть с ботом',
      onlinePlayers: 'Игроки онлайн',
      profile: 'Профиль',
      leaderboard: 'Таблица лидеров',
      settings: 'Настройки',
    },
    status: {
      online: 'Онлайн',
      offline: 'Офлайн',
      connecting: 'Подключение...',
      reconnecting: 'Переподключение...',
      inGame: 'В игре',
      available: 'Свободен',
    },
    menu: {
      heroTitle: 'Добро пожаловать за доску',
      heroDesc: 'Быстрый онлайн-матч, приватные комнаты с друзьями и умный шахматный бот 5 уровней.',
      playChessDesc: 'Найти онлайн-соперника для быстрой партии',
      playFriendDesc: 'Создайте приватную комнату или войдите по коду',
      playLocalDesc: 'Два игрока на одном телефоне или компьютере',
      playBotDesc: 'Сразитесь с ИИ на 5 уровнях сложности',
      onlinePlayersDesc: 'Смотрите кто в сети и отправляйте приглашения',
      profileDesc: 'Ваш рейтинг ELO, статистика и история матчей',
      leaderboardDesc: 'Лучшие игроки по рейтингу ELO',
      settingsDesc: 'Аватар, цвета доски, стиль фигур, звук и язык',
      ratingLabel: 'Рейтинг',
      winsLabel: 'Победы',
      gamesLabel: 'Игры',
    },
    chess: {
      white: 'Белые',
      black: 'Чёрные',
      random: 'Случайно',
      yourTurn: 'Ваш ход',
      opponentTurn: 'Ход соперника',
      whiteTurn: 'Ход белых',
      blackTurn: 'Ход чёрных',
      check: 'Шах!',
      checkmate: 'Мат!',
      stalemate: 'Пат!',
      draw: 'Ничья',
      resigned: 'Сдался',
      whiteWins: 'Победа белых',
      blackWins: 'Победа чёрных',
      youWin: 'Вы победили!',
      youLose: 'Вы проиграли',
      drawResult: 'Партия завершилась вничью',
      moveHistory: 'История ходов',
      noMovesYet: 'Ходов пока нет',
      capturedPieces: 'Взятые фигуры',
      promoteTitle: 'Превращение пешки',
      restart: 'Начать заново',
      undo: 'Отменить ход',
      flipBoard: 'Перевернуть доску',
      autoRotate: 'Авто-поворот',
      resign: 'Сдаться',
      offerDraw: 'Предложить ничью',
      drawOffered: 'Соперник предлагает ничью',
      accept: 'Принять',
      decline: 'Отклонить',
      rematch: 'Реванш',
      rematchWaiting: 'Ожидание соперника...',
      rematchOpponentAsked: 'Соперник просит реванш!',
      backToMenu: 'В меню',
      newGame: 'Новая игра',
      soundOn: 'Звук вкл',
      soundOff: 'Звук выкл',
    },
    playChess: {
      title: 'Быстрая онлайн-партия',
      subtitle: 'Автоматический подбор реального соперника в сети',
      findMatch: 'Найти соперника',
      cancelSearch: 'Отменить поиск',
      searchingTitle: 'Поиск соперника...',
      searchingDesc: 'Ожидаем подключения другого игрока. Вы также можете создать комнату для друга.',
      orPlayBot: 'Тренировка с ботом',
      orCreateRoom: 'Создать комнату',
      onlineNow: 'Сейчас онлайн',
    },
    playFriend: {
      title: 'Игра с другом — 1 на 1',
      subtitle: 'Создайте приватную комнату или введите код друга',
      createRoom: 'Создать комнату',
      chooseSide: 'Выберите цвет',
      joinRoom: 'Войти в комнату',
      roomCodePlaceholder: 'Код (напр. 8K4M9P)',
      joinBtn: 'Войти',
      roomCodeLabel: 'Код комнаты',
      copyCode: 'Копировать код',
      copyLink: 'Копировать ссылку',
      copied: 'Скопировано!',
      waitingFriend: 'Ожидание друга...',
      waitingDesc: 'Отправьте код или ссылку другу. Игра начнётся сразу после входа.',
      friendJoined: 'Друг присоединился к комнате!',
      opponentDisconnected: 'Соперник временно отключился, ожидание...',
      leaveRoom: 'Покинуть комнату',
      chatTitle: 'Чат комнаты',
      chatPlaceholder: 'Введите сообщение...',
      send: 'Отправить',
      noChatYet: 'Сообщений пока нет. Поздоровайтесь!',
      roomNotFound: 'Комната с таким кодом не найдена',
      roomFull: 'Комната уже заполнена',
      inviteByUsername: 'Пригласить игрока онлайн',
      inviteSent: 'Приглашение отправлено',
    },
    playLocal: {
      title: 'На одном устройстве — 1 на 1',
      subtitle: 'Два друга играют по очереди на одном телефоне или ПК',
      player1Label: 'Игрок 1 (Белые)',
      player2Label: 'Игрок 2 (Чёрные)',
      startMatch: 'Начать партию',
      changePlayers: 'Сменить игроков',
    },
    playBot: {
      title: 'Игра с компьютером (БОТ)',
      subtitle: 'Выберите уровень сложности и цвет фигур',
      selectDifficulty: 'Уровень сложности',
      selectColor: 'Ваш цвет',
      startBotGame: 'Начать игру с ботом',
      botThinking: 'Бот думает...',
      difficulties: {
        beginner: { name: 'Новичок', desc: 'Для изучения основ игры', elo: '600' },
        easy: { name: 'Лёгкий', desc: 'Базовая тактическая игра', elo: '900' },
        medium: { name: 'Средний', desc: 'Сбалансированная позиционная игра', elo: '1250' },
        hard: { name: 'Сложный', desc: 'Глубокий расчёт и защита', elo: '1600' },
        expert: { name: 'Эксперт', desc: 'Сильный ИИ уровня мастера', elo: '1950' },
      },
    },
    onlinePlayers: {
      title: 'Игроки онлайн',
      subtitle: 'Реальные игроки в сети — отправьте прямое приглашение',
      searchPlaceholder: 'Поиск по никнейму...',
      challenge: 'Пригласить',
      noPlayers: 'Сейчас нет других игроков онлайн',
      noPlayersDesc: 'Когда другой игрок откроет приложение на другом устройстве или вкладке, он появится здесь.',
      youBadge: 'Вы',
      inviteModalTitle: 'Приглашение в игру!',
      inviteModalDesc: 'приглашает вас на партию 1 на 1',
      inviteDeclined: 'отклонил ваше приглашение',
    },
    profile: {
      title: 'Профиль игрока',
      elo: 'Рейтинг ELO',
      totalGames: 'Всего игр',
      wins: 'Победы',
      losses: 'Поражения',
      draws: 'Ничьи',
      winRate: 'Процент побед',
      recentMatches: 'История последних игр',
      noMatches: 'Завершённых партий пока нет. Сыграйте первую игру!',
      vs: 'против',
      moves: 'ходов',
      modes: {
        online: 'Онлайн',
        bot: 'Бот',
        local: 'Локально',
      },
      results: {
        win: 'Победа',
        loss: 'Поражение',
        draw: 'Ничья',
      },
    },
    leaderboard: {
      title: 'Таблица лидеров',
      subtitle: 'Лучшие игроки по рейтингу ELO',
      rank: 'Место',
      player: 'Игрок',
      rating: 'ELO',
      wins: 'Победы',
      games: 'Игры',
      empty: 'Зарегистрированных игроков пока нет',
    },
    settings: {
      title: 'Настройки',
      subtitle: 'Настройте профиль, доску, звук и язык',
      profileSection: 'Данные профиля',
      username: 'Имя пользователя',
      changeAvatar: 'Сменить аватар',
      uploadNew: 'Загрузить фото',
      saveProfile: 'Сохранить',
      savedMsg: 'Настройки сохранены',
      appearanceSection: 'Доска и оформление',
      boardColors: 'Цвета доски',
      pieceStyle: 'Стиль фигур',
      themeMode: 'Тема оформления',
      darkMode: 'Тёмная тема',
      lightMode: 'Светлая тема',
      preferencesSection: 'Система',
      soundEffects: 'Звуковые эффекты',
      language: 'Язык приложения',
      boardThemes: {
        'tournament-green': 'Турнирный зелёный',
        'midnight-navy': 'Ночной синий',
        'walnut-wood': 'Ореховое дерево',
        'emerald-slate': 'Изумрудный сланец',
      },
      pieceStyles: {
        classic: 'Классика Staunton',
        neo: 'Нео Модерн',
        royal: 'Королевское дерево',
      },
    },
  },
};
