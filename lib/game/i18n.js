const COPY_EN = {
  title: 'Muchineko',
  brandSub: 'むちねこ',
  subtitle: 'BAUHAUS ROOFTOP RUNNER',
  tagline: 'Run the skyline, leap high, and collect every cat treat!',
  heroBlurb:
    'Dash across 10 Bauhaus rooftop stages or tackle an evolving Endless skyline packed with skybridges, clocktowers, and cat food.',
  scoreLabel: 'SCORE',
  actionsTitle: 'HOW IT PLAYS',
  actionRun: 'Run',
  actionJump: 'Jump',
  actionSnack: 'Snack!',
  itemsTitle: 'CAT FOOD',
  itemKibble: 'Kibble (+50 pts / ×2 Combo)',
  itemCan: 'Cat Can (+350 pts)',
  itemGoal: 'Goal Can (Stage Clear)',
  playStage: 'Start Game',
  playStageLabel: 'Stage',
  playEndless: 'Endless Run',
  stagesHeading: 'SELECT STAGE (1–10)',
  bestEndless: 'Endless Best',
  controlsHint: 'Space / ↑ / Click or Tap to jump · Hold briefly for higher leaps!',
  pausedTitle: 'PAUSED',
  resume: 'Resume',
  restart: 'Restart',
  backToTitle: 'Landing Page',
  clearTitle: 'PURR-FECT GOAL!',
  clearSub: 'Every treat collected with style—onward to the next rooftop!',
  nextStage: 'Next Stage',
  tryAgain: 'Leap Again',
  statKibble: 'Kibble',
  statScore: 'Score',
  statCans: 'Cat Cans',
  statDistance: 'Distance',
  endlessLabel: 'ENDLESS',
  stagePrefix: 'STAGE',
  languageLabel: 'Language',
  leaderboardTitle: 'Leaderboard',
  leaderboardButton: 'Rankings',
  boardEndless: 'Endless Run',
  boardStages: 'Total Stage Score',
  colRank: '#',
  colPlayer: 'Cat',
  colDetail: 'Info',
  colScore: 'Score',
  nicknamePlaceholder: 'Cat name (e.g. Mochi)',
  submitScore: 'Save to Leaderboard',
  submitting: 'Saving...',
  submittedRank: 'Ranked #{rank} on the board!',
  submittedOk: 'Saved to leaderboard!',
  closeBtn: 'Close',
  comboLabel: '×2 COMBO',
  personalBestLabel: 'Personal Best',
};

const COPY_JP = {
  title: 'むちねこ',
  brandSub: 'MUCHINEKO',
  subtitle: 'BAUHAUS ROOFTOP RUNNER',
  tagline: '屋根の上を駆け抜けて、おやつをぜんぶ集めよう！',
  heroBlurb:
    '全10ステージのバウハウス屋上コースや、次々と建築が変化するエンドレスランでカリカリ＆ねこ缶を集めてランキングを目指そう！',
  scoreLabel: 'SCORE',
  actionsTitle: 'あそびかた',
  actionRun: '走る',
  actionJump: '跳ぶ',
  actionSnack: '食べる！',
  itemsTitle: 'おやつ',
  itemKibble: 'カリカリ（+50点 / 連続×2）',
  itemCan: 'ねこ缶（+350点）',
  itemGoal: 'ゴール缶（ステージクリア）',
  playStage: 'ゲームスタート',
  playStageLabel: 'ステージ',
  playEndless: 'エンドレス',
  stagesHeading: 'ステージ選択（全10）',
  bestEndless: 'エンドレス最高記録',
  controlsHint: 'Space / ↑ / クリック・タップで跳ぶ（長押しで高くジャンプ！）',
  pausedTitle: 'PAUSE',
  resume: 'つづける',
  restart: 'やりなおす',
  backToTitle: 'トップへもどる',
  clearTitle: 'GOAL！ ゴール達成',
  clearSub: 'おやつもたくさん集めて、見事にゴールへたどり着いた！',
  nextStage: 'つぎのステージ',
  tryAgain: 'もういちど跳ぶ',
  statKibble: 'カリカリ',
  statScore: 'スコア',
  statCans: 'ねこ缶',
  statDistance: 'きょり',
  endlessLabel: 'ENDLESS',
  stagePrefix: 'STAGE',
  languageLabel: '言語',
  leaderboardTitle: 'ランキング',
  leaderboardButton: 'ランキング',
  boardEndless: 'エンドレス',
  boardStages: 'ステージ合計',
  colRank: '#',
  colPlayer: 'ねこ名',
  colDetail: '記録',
  colScore: 'スコア',
  nicknamePlaceholder: 'ねこの名前（例：もち）',
  submitScore: 'ランキングに登録',
  submitting: '登録中...',
  submittedRank: '第{rank}位にランクイン！',
  submittedOk: '登録しました！',
  closeBtn: 'とじる',
  comboLabel: '×2 コンボ',
  personalBestLabel: '自己ベスト',
};

export const FAIL_MESSAGES_EN = [
  {
    title: 'Soft Plop!',
    sub: 'Good thing cats are basically liquid—zero bruises, maximum fluff. Ready for another leap!',
  },
  {
    title: 'Snack Break!',
    sub: 'There was definitely a giant marshmallow cushion waiting down there. Let’s hop right back up!',
  },
  {
    title: 'Floof Landing!',
    sub: '10/10 cuteness, 10/10 whisker twitch. Those rooftops don’t stand a chance next run!',
  },
  {
    title: 'Paws & Reflect!',
    sub: 'Just admiring the architecture from street level! Shake off the dust and leap back up.',
  },
  {
    title: 'Cozy Detour!',
    sub: 'Thought you smelled fresh tuna downstairs—back to the skyline whenever you’re ready!',
  },
  {
    title: 'Zoomies Ready!',
    sub: 'Those toe beans are warmed up now. One quick hop and you’ll soar right past that gap!',
  },
  {
    title: 'Purr-sistence Wins!',
    sub: 'Nine lives means eight more excuses to grab every kibble arc in sight. You’ve got this!',
  },
  {
    title: 'Cloud Dive!',
    sub: 'Stylish form! Even a tiny detour ends with a happy tail wag. One more dash!',
  },
];

export const FAIL_MESSAGES_JP = [
  {
    title: 'ぽふっ！やわらか着地',
    sub: 'ねこは液体だからノーダメージ！ふかふか着地で元気いっぱい、もう一回いこう！',
  },
  {
    title: 'おやつタイム！',
    sub: '下には大きなマシュマロのクッションが敷いてあったみたい。楽しく再スタート！',
  },
  {
    title: 'かわいさ満点！',
    sub: 'ジャンプのフォーム100点！次のランではきっと華麗に飛び越えられるよ！',
  },
  {
    title: 'ちょこっと寄り道',
    sub: '通りのおいしい匂いに誘われちゃっただけ。さあ、屋根の上へカムバック！',
  },
  {
    title: 'ウォーミングアップ完了！',
    sub: 'にくきゅうの準備はバッチリ！次はきっと軽やかに飛び越えられるはず！',
  },
  {
    title: 'しっぽは上向き！',
    sub: 'ねこには九つの命があるから大丈夫。カリカリの夢を見て、もうひとっ飛び！',
  },
  {
    title: 'きらきらジャンプ！',
    sub: '次はタイミングばっちり！屋根の上のおやつたちが待っているよ！',
  },
  {
    title: 'ナイスチャレンジ！',
    sub: 'とっても軽やかな走りだったよ！リズムをつかんでゴールをめざそう！',
  },
];

export function pickFailMessage(lang, lastIndex = -1) {
  const pool = lang === 'jp' ? FAIL_MESSAGES_JP : FAIL_MESSAGES_EN;
  if (pool.length <= 1) return { index: 0, ...pool[0] };

  let nextIdx = Math.floor(Math.random() * pool.length);
  if (nextIdx === lastIndex) {
    nextIdx =
      (nextIdx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  return { index: nextIdx, ...pool[nextIdx] };
}

export function getCopy(lang) {
  return lang === 'jp' ? COPY_JP : COPY_EN;
}
