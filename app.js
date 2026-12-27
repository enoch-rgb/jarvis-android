
const $ = id => document.getElementById(id);

const chat = $('chat');
let recognition = null;
let listening = false;
let wakeMode = false;

const JARVIS_WORKER = 'https://jarvis-ai.enochdoep3.workers.dev/';

function say(text) {
  addMsg('jarvis', text);

  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 1;
    speechSynthesis.speak(u);
  }
}

function addMsg(who, text) {
  const d = document.createElement('div');
  d.className = 'msg ' + who;
  d.textContent = text;
  chat.appendChild(d);
  chat.scrollTop = chat.scrollHeight;
}

function status(s) {
  $('status').textContent = s;
}

function initSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SR) {
    say('Speech recognition is not supported in this browser. Please use Chrome or type your request.');
    return false;
  }

  recognition = new SR();
  recognition.lang = 'en-US';
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onresult = e => {
    const t = e.results[e.results.length - 1][0].transcript.trim();

    if (wakeMode) {
      if (/hey jarvis/i.test(t)) {
        const rest = t.replace(/hey jarvis/i, '').trim();
        status('AWAKE');
        say('Yes? I am listening.');
        if (rest) handle(rest);
      }
    } else {
      handle(t);
    }
  };

  recognition.onerror = e => {
    if (e.error === 'not-allowed') {
      listening = false;
      status('MIC BLOCKED');
      $('wakeText').textContent = 'Allow microphone access in Chrome settings.';
    }
  };

  recognition.onend = () => {
    if (listening) {
      try {
        recognition.start();
      } catch (_) {}
    }
  };

  return true;
}

function startWake() {
  if (!recognition && !initSpeech()) return;

  wakeMode = true;
  listening = true;

  try {
    recognition.start();
    status('LISTENING');
    $('wakeText').textContent = 'Listening for Hey Jarvis — keep this page open.';
    $('mic').querySelector('b').textContent = 'STOP LISTENING';
  } catch (e) {
    status('MIC ERROR');
  }
}

function stopWake() {
  listening = false;
  wakeMode = false;

  if (recognition) recognition.stop();

  status('STANDBY');
  $('wakeText').textContent = 'Wake-word listener is off';
  $('mic').querySelector('b').textContent = 'ACTIVATE JARVIS';
}

$('mic').onclick = () => listening ? stopWake() : startWake();

function localAnswer(q) {
  const s = q.toLowerCase();

  if (/\b(time|clock)\b/.test(s)) {
    return 'The time is ' + new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  if (/\b(date|today)\b/.test(s)) {
    return 'Today is ' + new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  if (s.includes('open google')) {
    window.open('https://www.google.com', '_blank');
    return 'Opening Google.';
  }

  if (s.includes('open youtube')) {
    window.open('https://www.youtube.com', '_blank');
    return 'Opening YouTube.';
  }

  if (s.startsWith('search ')) {
    window.open(
      'https://www.google.com/search?q=' + encodeURIComponent(q.slice(7)),
      '_blank'
    );
    return 'Searching the web for ' + q.slice(7);
  }

  if (s.startsWith('calculate ')) {
    try {
      const expr = q.slice(10).replace(/[^0-9+\-*/().% ]/g, '');
      if (!expr) return 'I could not read that calculation.';
      return 'The answer is ' + Function('"use strict";return (' + expr + ')')();
    } catch (e) {
      return 'I could not calculate that.';
    }
  }

  if (s.startsWith('remember ')) {
    const n = q.slice(9);
    const a = JSON.parse(localStorage.getItem('jarvisNotes') || '[]');
    a.unshift(n);
    localStorage.setItem('jarvisNotes', JSON.stringify(a));
    renderNotes();
    return 'I saved that note.';
  }

  if (s.includes('help')) {
    return 'You can ask me questions, ask for the time or date, search the web, calculate sums, open Google or YouTube, or save notes.';
  }

  return null;
}

// JARVIS AI CONNECTION — uses your private Cloudflare Worker
async function aiAnswer(q) {
  try {
    const r = await fetch(JARVIS_WORKER, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: q }]
        }]
      })
    });

    const data = await r.json();

    if (!r.ok) {
      throw new Error(data.error || 'AI request failed');
    }

    return data.text || 'I could not generate a response.';

  } catch (e) {
    return 'AI connection error: ' + e.message;
  }
}

async function handle(q) {
  if (!q) return;

  addMsg('user', q);
  $('command').value = '';
  status('THINKING');

  let a = localAnswer(q);

  if (a === null) {
    a = await aiAnswer(q);
  }

  say(a);
  status(listening ? 'LISTENING' : 'STANDBY');
}

$('ask').onsubmit = e => {
  e.preventDefault();
  handle($('command').value.trim());
};

document.querySelectorAll('[data-cmd]').forEach(b => {
  b.onclick = () => handle(b.dataset.cmd);
});

$('clear').onclick = () => {
  chat.innerHTML = '';
};

if ($('saveKey')) {
  $('saveKey').onclick = () => {
    $('keyState').textContent = 'JARVIS uses its secure Cloudflare AI connection.';
    if ($('apiKey')) $('apiKey').value = '';
  };
}

if ($('keyState')) {
  $('keyState').textContent = 'Secure Cloudflare AI connection enabled.';
}

function renderNotes() {
  const a = JSON.parse(localStorage.getItem('jarvisNotes') || '[]');
  $('notes').innerHTML = '';

  a.forEach((n, i) => {
    const d = document.createElement('div');
    d.textContent = '📝 ' + n;

    d.onclick = () => {
      a.splice(i, 1);
      localStorage.setItem('jarvisNotes', JSON.stringify(a));
      renderNotes();
    };

    $('notes').appendChild(d);
  });
}

$('saveNote').onclick = () => {
  const n = $('note').value.trim();
  if (!n) return;

  const a = JSON.parse(localStorage.getItem('jarvisNotes') || '[]');
  a.unshift(n);
  localStorage.setItem('jarvisNotes', JSON.stringify(a));

  $('note').value = '';
  renderNotes();
};

function renderReminders() {
  const a = JSON.parse(localStorage.getItem('jarvisReminders') || '[]');
  $('reminders').innerHTML = '';

  a.forEach((n, i) => {
    const d = document.createElement('div');
    d.textContent = '⏰ ' + n.text + ' — ' + new Date(n.at).toLocaleString();

    d.onclick = () => {
      a.splice(i, 1);
      localStorage.setItem('jarvisReminders', JSON.stringify(a));
      renderReminders();
    };

    $('reminders').appendChild(d);
  });
}

$('saveReminder').onclick = () => {
  const t = $('reminder').value.trim();
  if (!t) return;

  const when = prompt('When? Enter a date/time such as 2026-12-28 09:00');
  if (!when) return;

  const at = new Date(when.replace(' ', 'T')).getTime();

  if (!Number.isFinite(at)) {
    alert('Please enter a valid date and time.');
    return;
  }

  const a = JSON.parse(localStorage.getItem('jarvisReminders') || '[]');
  a.push({ text: t, at });

  localStorage.setItem('jarvisReminders', JSON.stringify(a));
  $('reminder').value = '';
  renderReminders();

  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
};

setInterval(() => {
  const a = JSON.parse(localStorage.getItem('jarvisReminders') || '[]');
  const now = Date.now();
  const due = a.filter(x => x.at <= now);

  if (due.length) {
    due.forEach(x => {
      say('Reminder: ' + x.text);

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('JARVIS reminder', { body: x.text });
      }
    });

    localStorage.setItem(
      'jarvisReminders',
      JSON.stringify(a.filter(x => x.at > now))
    );

    renderReminders();
  }
}, 15000);

renderNotes();
renderReminders();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
