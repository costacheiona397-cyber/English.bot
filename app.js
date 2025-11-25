// Simple front-end PWA chat client.
// If you paste your OpenAI API key in Settings, messages will be sent to OpenAI's Chat Completions endpoint.
// Otherwise a tiny local fallback assistant gives tips.

const messagesEl = document.getElementById('messages');
const form = document.getElementById('form');
const input = document.getElementById('input');
const apiKeyInput = document.getElementById('apiKey');
const toneSelect = document.getElementById('tone');
const clearBtn = document.getElementById('clearBtn');

const msgTpl = document.getElementById('msgTpl');

let convo = [
  {role:'system', content: 'You are an English tutor. Speak only in English. Correct user messages, show corrected sentence, explain mistakes briefly (one or two sentences), and offer a short practice exercise related to the correction. Match the tone chosen in settings.'}
];

function addMessage(text, cls, meta='') {
  const node = msgTpl.content.cloneNode(true);
  const wrapper = node.querySelector('.message');
  wrapper.classList.add(cls);
  node.querySelector('.meta').textContent = meta;
  node.querySelector('.content').textContent = text;
  messagesEl.appendChild(node);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function setStatus(s) {
  // optional status display
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if(!text) return;
  addMessage(text, 'user', 'You');
  input.value = '';
  await handleUserMessage(text);
});

clearBtn.addEventListener('click', () => {
  messagesEl.innerHTML = '';
  convo = [convo[0]];
  addMessage('Conversation cleared. Say something to start.', 'bot', 'Tutor');
});

// install PWA prompt handling (optional)
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const btn = document.getElementById('installBtn');
  btn.style.display = 'inline-block';
  btn.addEventListener('click', async () => {
    deferredPrompt.prompt();
    deferredPrompt = null;
    btn.style.display = 'none';
  });
});

async function handleUserMessage(text) {
  const apiKey = apiKeyInput.value.trim();
  const tone = toneSelect.value || 'friendly';

  // Add user message to conversation for context
  convo.push({role:'user', content: text});

  // If user provided an API key, call OpenAI
  if(apiKey) {
    addMessage('Thinking...', 'bot', 'Tutor');
    try {
      const systemPrompt = convo[0].content + " Tone: " + tone + ". Keep corrections short and actionable.";
      const messages = [
        {role:'system', content: systemPrompt},
        ...convo.slice(1)
      ];
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages,
          max_tokens: 400,
          temperature: 0.2
        })
      });
      if(!resp.ok) {
        const textErr = await resp.text();
        throw new Error('OpenAI error: ' + textErr);
      }
      const data = await resp.json();
      const reply = data.choices?.[0]?.message?.content || 'No reply';
      // remove the "Thinking..." message and add real reply
      const last = messagesEl.lastElementChild;
      if(last && last.querySelector('.content').textContent === 'Thinking...') {
        messagesEl.removeChild(last);
      }
      addMessage(reply, 'bot', 'Tutor');
      convo.push({role:'assistant', content: reply});
    } catch (err) {
      console.error(err);
      const last = messagesEl.lastElementChild;
      if(last && last.querySelector('.content').textContent === 'Thinking...') {
        messagesEl.removeChild(last);
      }
      addMessage('Error using API: ' + err.message + '\nMake sure your key is correct and CORS/network is allowed.', 'bot', 'Tutor');
    }
  } else {
    // Local fallback simple correction: naive checks and suggestions
    const suggestion = localAssistant(text, tone);
    addMessage(suggestion, 'bot', 'Tutor (offline)');
    convo.push({role:'assistant', content: suggestion});
  }
}

// A tiny local fallback assistant — not as capable as an LLM but useful offline
function localAssistant(text, tone) {
  // Very simple heuristics: common mistakes
  const corrections = [];
  let corrected = text;

  // common "I have 20 years" -> "I am 20 years old"
  corrected = corrected.replace(/\bI have (\d+) years\b/i, 'I am $1 years old');

  // capitalization: start sentences with uppercase
  corrected = corrected.replace(/(^|[\.\!\?]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase());

  if(corrected !== text) {
    corrections.push('Corrected: ' + corrected);
    corrections.push('Tip: Watch common collocations and age expressions.');
  } else {
    corrections.push('Nice sentence! One tip: try using more specific verbs or adjectives.');
  }

  corrections.push('Exercise: Write two similar sentences about your daily routine.');

  if(tone === 'formal') corrections.push('(Tone: formal)');
  if(tone === 'casual') corrections.push('(Tone: casual)');

  return corrections.join('\n\n');
}

// initial welcome message
addMessage('Hi! I will chat with you in English, correct your messages, explain briefly, and give a short practice exercise. Paste your OpenAI API key in Settings to enable a full AI assistant (kept only on your device).', 'bot', 'Tutor');
