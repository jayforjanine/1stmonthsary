(function (global) {
  'use strict';

  const DEFAULT_CONFIG = {
    girlfriendName: 'Janine',
    yourName: 'Jay',
    dateText: 'December 30, 2026',
    milestoneTitle: 'Happy 1st Monthsary',
    callsigns: ['lang', 'lab', 'langlang', 'lablab', 'darling', 'honey'],
    hisLetterTitle: 'For My Langlang, Janine',
    hisLetterBody: [
      'Happy 1st Monthsary, my langlang ❤️',
      'If you only knew how lucky and thankful I am that our paths crossed. Sometimes I still think about how unexpected all of this was, and yet here we are, celebrating our very first month together on December 30, 2026.',
      'I made this quiet little classroom just for the two of us, surrounded by tulips, roses, warm lights, and hanging hearts, so you always remember how loved, important, valued, and seen you are to me.',
      'Ever since you came into my life, my days have felt lighter, warmer, and so much happier. Thank you for every smile, every moment, and just for existing, honey.',
      'And about your wish ("unta dli ka mag bago"), I swear to you, lablab: dili jud ko mag bago. Same care, same effort, same silly me, loving you more every single month ahead.',
      'I love you very, very much, my darling, my lab, my lang, my Janine. 😘🫶❤️'
    ],
    hisLetterSign: 'Forever yours,\nJay',
    herLetterQuote:
      'Happy 1st monthsary my darling,I hope you know how lucky and thankful I am that i have met you, I never thought we would get to this point, but it was so unexpected, you make me feel loved, important, valued, and seen. i see and appreciate all of your love and effort, ever since you came into my life, things have gotten better, you always make me smile, especially when im feeling down, you always keep me happy, thankyou for existing i love you very muchh, my lablab.......unta dli ka mag bago😘😘😘🫶🫶🫶'
  };

  function loadConfig() {
    const cfg = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    try {
      const saved = localStorage.getItem('janine_monthsary_cfg_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.yourName) cfg.yourName = String(parsed.yourName);
        if (parsed.hisLetterTitle) cfg.hisLetterTitle = String(parsed.hisLetterTitle);
        if (Array.isArray(parsed.hisLetterBody) && parsed.hisLetterBody.length) {
          cfg.hisLetterBody = parsed.hisLetterBody.map(String);
        }
        if (parsed.hisLetterSign) cfg.hisLetterSign = String(parsed.hisLetterSign);
      }
    } catch (_) {}

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('to')) cfg.girlfriendName = params.get('to');
      if (params.get('from')) {
        cfg.yourName = params.get('from');
        cfg.hisLetterSign = 'Forever yours,\n' + params.get('from');
      }
    } catch (_) {}

    return cfg;
  }

  function saveConfigOverrides(overrides) {
    try {
      localStorage.setItem('janine_monthsary_cfg_v2', JSON.stringify(overrides));
    } catch (_) {}
  }

  function pickCallsign(extendChance) {
    const list = DEFAULT_CONFIG.callsigns;
    const base = list[Math.floor(Math.random() * list.length)];
    const chance = typeof extendChance === 'number' ? extendChance : 0.2;
    if (Math.random() >= chance) return base;
    const last = base[base.length - 1];
    const extraCount = 2 + Math.floor(Math.random() * 2);
    return base + last.repeat(extraCount);
  }

  global.MonthsaryGame = global.MonthsaryGame || {};
  global.MonthsaryGame.DEFAULT_CONFIG = DEFAULT_CONFIG;
  global.MonthsaryGame.CONFIG = loadConfig();
  global.MonthsaryGame.saveConfigOverrides = saveConfigOverrides;
  global.MonthsaryGame.pickCallsign = pickCallsign;
})(window);
