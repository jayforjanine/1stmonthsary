(function (global) {
  'use strict';

  function createDialogueBrain(cfg, pickCallsign) {
    const history = [];

    function generateReply(userText) {
      const text = String(userText || '').trim();
      const lower = text.toLowerCase();
      const cs1 = pickCallsign(0.25);
      const cs2 = pickCallsign(0.0);

      if (/bago|change|promise|swear|forever|stay|leave|biya/.test(lower)) {
        return (
          'I swear dili jud ko mag bago, ' + cs1 + ' 🥺❤️ ' +
          'I read your "unta dli ka mag bago" over and over again, and my answer will always be never. ' +
          'Same love, same effort, same silly me, every single month ahead, ' + cs2 + '.'
        );
      }

      if (/love\s*you|ilysm|ily|mahal|gihigugma|labyu/.test(lower)) {
        return (
          'I love you so, so muchh more, ' + cs1 + '! 😘🫶 ' +
          'Thank you for existing and making every day feel brighter just by being in my life, ' + cs2 + '.'
        );
      }

      if (/monthsary|dec\s*30|december|1st|first\s*month|unexpected/.test(lower)) {
        return (
          'Happy 1st Monthsary, ' + cfg.girlfriendName + '! 🎉❤️ ' +
          'Honestly, I still smile thinking about how unexpected we were, and yet here we are on December 30, 2026, ' +
          'and I could not feel luckier, ' + cs1 + '.'
        );
      }

      if (/flower|tulip|rose|bouquet|sunflower|pretty|ganda|nindot/.test(lower)) {
        return (
          'I filled every side of the table with tulips, roses, sunflowers, and baby\'s breath just for you, ' + cs1 + ' 🌷🌹 ' +
          'Because you deserve to feel loved, important, and cherished, and still nothing in this room shines brighter than you!'
        );
      }

      if (/letter|envelope|read|open|sulat/.test(lower)) {
        return (
          'That wax-sealed envelope in the middle of the table is waiting for you, ' + cs1 + ' ✉️❤️ ' +
          'Click it whenever you\'re ready, and check the keepsake tab too, because I saved every word of your sweet letter in my heart.'
        );
      }

      if (/dance|sayaw|waltz|hold\s*me/.test(lower)) {
        return (
          'Always ready to slow dance with you, ' + cs1 + ' 💃🕺✨ ' +
          'Tap the Slow Dance button anytime, let\'s sway right under these hanging hearts together!'
        );
      }

      if (/sad|down|cry|tired|kapoy|stress|bad\s*day|lonely/.test(lower)) {
        return (
          'Come here, ' + cs1 + ' 🫂❤️ Whenever you\'re feeling down or kapoy, never forget you don\'t have to carry it alone. ' +
          'I\'m always right here to make you smile, value you, and keep you happy, ' + cs2 + '.'
        );
      }

      if (/miss|mingaw|gimingaw/.test(lower)) {
        return (
          'Gimingaw pud ko nimo sobra, ' + cs1 + ' 🥺💕 ' +
          'Good thing this classroom is just the two of us: no crowds, no rush, just you and me.'
        );
      }

      if (/kiss|hug|mwah|huggg|cuddle|yakap/.test(lower)) {
        return (
          'Sending you the biggest hug and forehead kiss right now, ' + cs1 + '! 😘🫂 ' +
          'You\'re stuck with my affection forever, ' + cs2 + '!'
        );
      }

      if (/thank|salamat|appreciate/.test(lower)) {
        return (
          'You never have to thank me, ' + cs1 + ' 🫶 Seeing you happy and feeling loved is already the greatest gift for me, ' + cs2 + '.'
        );
      }

      if (/hi|hello|hey|lang|lab|darling|honey|janine/.test(lower) && text.length < 28) {
        return (
          'Yes, ' + cs1 + '? 🥰 Look at me smiling like an idiot just hearing from you! ' +
          'Happy 1st monthsary, ' + cs2 + '! What do you want to do in our classroom?'
        );
      }

      const fallbacks = [
        'Every time you talk to me like that, ' + cs1 + ', I fall for you a little bit more 🥰 Happy 1st monthsary, ' + cs2 + '!',
        'You always know how to make my heart warm, ' + cs1 + ' ❤️ Thank you for being you, ' + cfg.girlfriendName + '.',
        'Just listening to you in our quiet little classroom feels like home, ' + cs1 + ' ✨ Want to slow dance or inspect the tulips together?',
        'Always remember you are loved, important, valued, and seen by me every single day, ' + cs1 + ' 🫶😘'
      ];
      return fallbacks[history.length % fallbacks.length];
    }

    function pushMessage(sender, text) {
      history.push({ sender: sender, text: text });
    }

    return {
      generateReply: generateReply,
      pushMessage: pushMessage,
      getHistory: function () { return history; }
    };
  }

  global.MonthsaryGame = global.MonthsaryGame || {};
  global.MonthsaryGame.Dialogue = { createDialogueBrain };
})(window);
