/* 开窍 App 注入脚本：把网页里的 speechSynthesis 接到安卓原生 TextToSpeech 上。
   只在 App 内注入；同一页面只生效一次。 */
(function () {
  if (window.__kqTtsShim) return;
  window.__kqTtsShim = true;

  var queue = [];
  var current = null;
  var speaking = false;
  var paused = false;
  var seq = 0;

  function fire(u, name, ev) {
    try {
      if (u && typeof u[name] === 'function') {
        u[name](ev || { type: name.slice(2).toLowerCase(), charIndex: 0, elapsedTime: 0 });
      }
    } catch (e) { /* 网页回调异常不影响播放 */ }
  }

  function Utterance(text) {
    this.text = text == null ? '' : String(text);
    this.lang = 'zh-CN';
    this.rate = 1;
    this.pitch = 1;
    this.volume = 1;
    this.voice = null;
    this.onstart = null;
    this.onend = null;
    this.onerror = null;
    this.onpause = null;
    this.onresume = null;
  }

  function next() {
    if (paused || speaking) return;
    var u = queue.shift();
    if (!u) { speaking = false; current = null; return; }
    speaking = true;
    current = u;
    var id = 'u' + (++seq);
    u.__kqId = id;
    fire(u, 'onstart', {});
    var ok = false;
    try {
      ok = !!(window.KaiqiaoTTS && window.KaiqiaoTTS.speak(String(u.text || ''), String(u.lang || 'zh-CN'), Number(u.rate) || 1, id));
    } catch (e) { ok = false; }
    if (!ok) {
      current = null;
      speaking = false;
      fire(u, 'onerror', { error: 'not-allowed' });
      next();
    }
  }

  var synth = {
    get speaking() { return speaking; },
    get pending() { return queue.length > 0; },
    get paused() { return paused; },
    getVoices: function () { return []; },
    speak: function (u) {
      if (!(u instanceof Utterance)) {
        var t = u && typeof u === 'object' && u.text != null ? u : u;
        if (typeof t === 'string' || t == null) u = new Utterance(t == null ? '' : t);
      }
      queue.push(u);
      if (!speaking) next();
    },
    cancel: function () {
      queue.length = 0;
      var u = current;
      current = null;
      speaking = false;
      try { if (window.KaiqiaoTTS) window.KaiqiaoTTS.stop(); } catch (e) {}
      if (u) fire(u, 'onerror', { error: 'interrupted' });
    },
    pause: function () {
      paused = true;
      try { if (window.KaiqiaoTTS) window.KaiqiaoTTS.stop(); } catch (e) {}
    },
    resume: function () {
      paused = false;
      if (!speaking && queue.length) next();
    },
    addEventListener: function () {},
    removeEventListener: function () {},
    dispatchEvent: function () { return true; }
  };

  try {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: function () { return synth; } });
  } catch (e) {
    try { window.speechSynthesis = synth; } catch (e2) {}
  }
  try {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, writable: true, value: Utterance });
  } catch (e) {
    try { window.SpeechSynthesisUtterance = Utterance; } catch (e2) {}
  }

  /* 原生 TTS 播完一段后回调 */
  window.__kqTtsDone = function (id) {
    var u = current;
    if (!u) return;
    if (id && u.__kqId && String(id) !== String(u.__kqId)) return;
    current = null;
    speaking = false;
    fire(u, 'onend', {});
    next();
  };
})();
