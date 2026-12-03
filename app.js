// =============================================================================
// 1. DEFAULT DATA & STATE MANAGEMENT (with localStorage persistence)
// =============================================================================
const STORAGE_KEYS = {
  GYM: 'ironpulse_demo_gym_v1',
  BOOKINGS: 'ironpulse_demo_bookings_v1',
  CHAT: 'ironpulse_demo_chat_v1',
  AI_CONFIG: 'ironpulse_demo_ai_config_v1',
  DEMO_PENDING: 'ironpulse_demo_pending_booking_v1'
};

const DEFAULT_GYM = {
  gymName: 'IronPulse Fitness & Performance',
  coachName: 'Coach Vikram Rathore, ACE',
  location: 'Subedari, Hanamkonda, Telangana',
  timings: 'Mon–Sat: 5:30 AM – 10:00 PM | Sun: 6:30 AM – 1:00 PM',
  trialFee: 0,
  plansText: [
    'Free 1-Day Gym Trial & Body Assessment: ₹0',
    '1-Day Walk-In Guest Pass: ₹250',
    'Monthly Standard Membership: ₹1,800 / month',
    'Quarterly Transformation Pack (3 Months): ₹4,800',
    'Annual Pro Membership (12 Months): ₹14,999',
    'Personal Training (12 Sessions): ₹7,500 / month',
    'Group Classes (HIIT / Zumba / CrossFit): ₹2,200 / month'
  ].join('\n')
};

const DEFAULT_AI_CONFIG = {
  apiKey: '',
  model: 'gemini-2.5-flash'
};

const DEFAULT_BOOKINGS = [
  {
    id: 'bk-101',
    name: 'Karthik Rao',
    phone: '9848012345',
    service: 'Personal Training Trial',
    slot: 'Tomorrow 6:30 AM',
    source: 'AI Concierge',
    status: 'Confirmed',
    estValue: 7500,
    afterHours: true,
    isNew: false
  },
  {
    id: 'bk-102',
    name: 'Sneha Verma',
    phone: '9177098765',
    service: 'HIIT & Zumba Class',
    slot: 'Tomorrow 6:00 PM',
    source: 'AI Concierge',
    status: 'Confirmed',
    estValue: 2200,
    afterHours: true,
    isNew: false
  },
  {
    id: 'bk-103',
    name: 'Arjun Reddy',
    phone: '9000112233',
    service: 'Quarterly Transformation Pack',
    slot: 'Today 7:00 AM',
    source: 'AI Concierge',
    status: 'Checked-In',
    estValue: 4800,
    afterHours: false,
    isNew: false
  }
];

function getInitialWelcomeMessage(gym) {
  return {
    role: 'model',
    text: `Hey there! Welcome to ${gym.gymName} (${gym.location}). I'm your 24/7 AI Gym Concierge. Ask about memberships, personal training, or book a free trial—మీరు తెలుగులో కూడా అడగవచ్చు!`,
    timestamp: formatTimeNow()
  };
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback));
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
}

let gymInfo = loadFromStorage(STORAGE_KEYS.GYM, DEFAULT_GYM);
let aiConfig = loadFromStorage(STORAGE_KEYS.AI_CONFIG, DEFAULT_AI_CONFIG);
let bookings = loadFromStorage(STORAGE_KEYS.BOOKINGS, DEFAULT_BOOKINGS);
let chatHistory = loadFromStorage(STORAGE_KEYS.CHAT, [getInitialWelcomeMessage(gymInfo)]);
let demoPendingBooking = loadFromStorage(STORAGE_KEYS.DEMO_PENDING, {
  active: false,
  name: '',
  phone: '',
  service: '',
  slot: ''
});

let activeStatusFilter = 'All';
let searchQuery = '';
let isWaitingForAI = false;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEYS.GYM, JSON.stringify(gymInfo));
    localStorage.setItem(STORAGE_KEYS.AI_CONFIG, JSON.stringify(aiConfig));
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(chatHistory));
    localStorage.setItem(STORAGE_KEYS.DEMO_PENDING, JSON.stringify(demoPendingBooking));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function formatTimeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function isCurrentlyAfterHours(date = new Date()) {
  const day = date.getDay(); // 0 = Sun
  const minutes = date.getHours() * 60 + date.getMinutes();
  if (day === 0) {
    // Sun: 6:30 AM (390) - 1:00 PM (780)
    return minutes < 390 || minutes > 780;
  }
  // Mon-Sat: 5:30 AM (330) - 10:00 PM (1320)
  return minutes < 330 || minutes > 1320;
}

// =============================================================================
// 2. GEMINI API INTEGRATION (with Exponential Backoff) + SMART DEMO FALLBACK
// =============================================================================
function buildSystemPrompt() {
  const trialText = Number(gymInfo.trialFee) === 0
    ? '₹0 (Free 1-Day Trial)'
    : `₹${gymInfo.trialFee}`;

  return `You are the energetic, professional 24/7 AI Gym Concierge for ${gymInfo.gymName}.
Gym Details:
- Gym Name: ${gymInfo.gymName}
- Head Coach: ${gymInfo.coachName}
- Location: ${gymInfo.location}
- Timings: ${gymInfo.timings}
- Trial / Day Pass Fee: ${trialText}
- Memberships, Classes & Pricing:
${gymInfo.plansText}

Strict Rules:
1. Reply warmly, energetically, and concisely (2 to 4 short sentences max).
2. Always match the visitor's language: English, Telugu script (తెలుగు), or Romanized Telugu (Tenglish).
3. Answer questions about timings, membership fees, personal training, classes, and location STRICTLY using the Gym Details above.
4. NEVER give medical diagnoses or prescribe supplements/steroids. Recommend a fitness assessment with ${gymInfo.coachName} for personalized workout or nutrition guidance.
5. TRIAL & SESSION BOOKING FLOW:
   To book a trial, gym tour, class, or PT consultation, you must collect ALL 4 details:
   - Visitor Name
   - 10-digit Phone Number
   - Program / Pass Type (e.g. Free Trial, Monthly Membership, Personal Training, HIIT/Zumba)
   - Preferred Day & Time
   If any of the 4 details are missing, politely ask only for the missing details.
6. ONCE ALL 4 DETAILS ARE PROVIDED, confirm the booking enthusiastically in your reply AND append this exact hidden machine-readable block at the very end (no extra text after it):
[BOOKING_JSON]{"name":"Visitor Name","phone":"10-digit phone","service":"Program / Pass Type","slot":"Day & Time"}[/BOOKING_JSON]`;
}

async function callGeminiAPI(conversationMessages) {
  const model = aiConfig.model || 'gemini-2.5-flash';
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(aiConfig.apiKey.trim())}`;

  const contents = conversationMessages.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  const payload = {
    contents,
    systemInstruction: {
      parts: [{ text: buildSystemPrompt() }]
    },
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 450
    }
  };

  const maxRetries = 3;
  const delays = [1000, 2000, 4000];

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        if ((response.status === 429 || response.status >= 500) && attempt < maxRetries) {
          await new Promise(res => setTimeout(res, delays[attempt]));
          continue;
        }
        const errBody = await response.json().catch(() => ({}));
        const errMsg = errBody?.error?.message || `API status ${response.status}`;
        throw new Error(errMsg);
      }

      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Empty response from model');
      return text;
    } catch (err) {
      if (attempt < maxRetries && !String(err.message).includes('API key')) {
        await new Promise(res => setTimeout(res, delays[attempt]));
      } else {
        throw err;
      }
    }
  }
}

// Built-in Smart Demo Engine so visitors can test the full booking flow without an API key
function detectTelugu(text) {
  return /[\u0C00-\u0C7F]/.test(text) || /\b(entha|enta|ekkada|timings|ela|cheppandi|book chey|naku)\b/i.test(text);
}

function extractBookingEntities(text) {
  const found = {};

  // 10-digit Indian mobile number (with optional +91 / spaces / dashes)
  const phoneMatch = text.replace(/[\s-]/g, '').match(/(?:\+?91)?([6-9]\d{9})/);
  if (phoneMatch) {
    found.phone = phoneMatch[1];
  }

  // Time slot extraction
  const slotMatch = text.match(/\b((?:today|tomorrow|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)?\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)|(?:today|tomorrow)\s*(?:morning|evening|afternoon)?)\b/i);
  if (slotMatch && slotMatch[1].trim().length >= 3) {
    found.slot = slotMatch[1].trim().replace(/\s+/g, ' ');
  }

  // Service / Program extraction
  const lower = text.toLowerCase();
  if (lower.includes('personal training') || /\bpt\b/.test(lower) || lower.includes('trainer')) {
    found.service = 'Personal Training Trial';
  } else if (lower.includes('hiit') || lower.includes('zumba') || lower.includes('crossfit') || lower.includes('group')) {
    found.service = 'Group Classes (HIIT / Zumba)';
  } else if (lower.includes('annual') || lower.includes('year')) {
    found.service = 'Annual Pro Membership';
  } else if (lower.includes('quarter') || lower.includes('3 month')) {
    found.service = 'Quarterly Transformation Pack';
  } else if (lower.includes('monthly') || lower.includes('membership')) {
    found.service = 'Monthly Standard Membership';
  } else if (lower.includes('day pass') || lower.includes('guest pass')) {
    found.service = '1-Day Guest Pass';
  } else if (lower.includes('trial') || lower.includes('assessment') || lower.includes('tour')) {
    found.service = 'Free 1-Day Gym Trial';
  }

  // Name extraction (explicit or clean residual name when booking is active)
  const namePattern = text.match(/(?:my name is|i am|i'm|name[:\s]+)\s*([a-zA-Z][a-zA-Z\s]{1,30})/i);
  if (namePattern) {
    found.name = namePattern[1].trim().replace(/\b(and|phone|my|number|is|book|trial|for)\b.*$/i, '').trim();
  } else if (demoPendingBooking.active && !demoPendingBooking.name) {
    const cleaned = text
      .replace(/(?:\+?91)?[\s-]*[6-9]\d{9}/g, '')
      .replace(slotMatch ? slotMatch[0] : '', '')
      .replace(/\b(book|free|trial|pass|membership|pt|hiit|zumba|for|at|on|my|phone|number|name|is)\b/gi, '')
      .replace(/[,.\-]+/g, ' ')
      .trim();
    if (cleaned.length >= 2 && cleaned.length <= 32 && /^[a-zA-Z\s]+$/.test(cleaned)) {
      found.name = cleaned
        .split(/\s+/)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    }
  }

  return found;
}

async function runSmartDemoEngine(userText) {
  await new Promise(res => setTimeout(res, 650));

  const lower = userText.toLowerCase();
  const isTe = detectTelugu(userText);
  const entities = extractBookingEntities(userText);

  const wantsToBook =
    demoPendingBooking.active ||
    /\b(book|schedule|reserve|join|sign up|trial|visit|appointment)\b/i.test(userText) ||
    Boolean(entities.phone);

  if (wantsToBook) {
    demoPendingBooking.active = true;
    if (entities.name) demoPendingBooking.name = entities.name;
    if (entities.phone) demoPendingBooking.phone = entities.phone;
    if (entities.service) demoPendingBooking.service = entities.service;
    if (entities.slot) demoPendingBooking.slot = entities.slot;

    // Default service if user said "book" without naming a specific plan yet
    if (!demoPendingBooking.service && /\b(trial|gym|visit)\b/i.test(userText)) {
      demoPendingBooking.service = 'Free 1-Day Gym Trial';
    }

    const missing = [];
    if (!demoPendingBooking.name) missing.push(isTe ? 'మీ పేరు (Name)' : 'your full name');
    if (!demoPendingBooking.phone) missing.push(isTe ? '10-అంకెల ఫోన్ నంబర్ (10-digit phone)' : 'your 10-digit phone number');
    if (!demoPendingBooking.service) missing.push(isTe ? 'ప్లాన్ / ట్రయల్ రకం (Program or Free Trial)' : 'the program or pass type (e.g., Free Trial, PT, Monthly)');
    if (!demoPendingBooking.slot) missing.push(isTe ? 'రోజు & సమయం (Preferred day & time)' : 'your preferred day & time');

    if (missing.length > 0) {
      const captured = [];
      if (demoPendingBooking.service) captured.push(demoPendingBooking.service);
      if (demoPendingBooking.slot) captured.push(demoPendingBooking.slot);
      if (demoPendingBooking.name) captured.push(demoPendingBooking.name);

      const prefix = captured.length > 0
        ? `Got it (${captured.join(' • ')})! `
        : `Awesome, I'd love to set that up for you at ${gymInfo.gymName}! `;

      return isTe
        ? `${prefix}మీ బుకింగ్ కన్ఫర్మ్ చేయడానికి దయచేసి ${missing.join(', ')} పంపండి.`
        : `${prefix}To confirm your spot with ${gymInfo.coachName}, please share ${missing.join(' and ')}.`;
    }

    const confirmed = {
      name: demoPendingBooking.name,
      phone: demoPendingBooking.phone,
      service: demoPendingBooking.service,
      slot: demoPendingBooking.slot
    };

    // Reset pending state
    demoPendingBooking = { active: false, name: '', phone: '', service: '', slot: '' };

    const msg = isTe
      ? `సూపర్ ${confirmed.name}! ${confirmed.slot} కి మీ ${confirmed.service} కన్ఫర్మ్ అయింది. ${gymInfo.location} లోని ${gymInfo.gymName} వద్ద మిమ్మల్ని కలవడానికి మేము సిద్ధంగా ఉన్నాము!`
      : `You're locked in, ${confirmed.name}! Your ${confirmed.service} is confirmed for ${confirmed.slot} at ${gymInfo.gymName} (${gymInfo.location}). Bring workout shoes & water—see you on the floor!`;

    return `${msg}\n[BOOKING_JSON]${JSON.stringify(confirmed)}[/BOOKING_JSON]`;
  }

  // Informational Q&A responses
  if (lower.includes('hiit') || lower.includes('zumba') || lower.includes('crossfit') || lower.includes('class')) {
    return `Yes! We run high-energy Group Classes (HIIT, Zumba & CrossFit conditioning) for ₹2,200/month, led by ${gymInfo.coachName}'s team. Would you like to book a free trial session to try one out?`;
  }

  if (lower.includes('pt') || lower.includes('personal') || lower.includes('trainer') || lower.includes('weight')) {
    return isTe
      ? `${gymInfo.gymName} లో Personal Training (12 సెషన్లు) ₹7,500/నెలకు అందుబాటులో ఉంది. ${gymInfo.coachName} ఆధ్వర్యంలో ఫ్రీ బాడీ అసెస్‌మెంట్ ట్రయల్ బుక్ చేయాలా?`
      : `Our Personal Training package (12 1-on-1 sessions + custom nutrition plan) is ₹7,500/month with ${gymInfo.coachName}'s certified team. Want me to book a free fitness assessment for you?`;
  }

  if (lower.includes('timing') || lower.includes('hour') || lower.includes('open') || lower.includes('fee') || lower.includes('plan') || lower.includes('cost') || lower.includes('price') || lower.includes('ఎంత')) {
    const trialLine = Number(gymInfo.trialFee) === 0 ? 'Free 1-Day Trial (₹0)' : `Day Pass ₹${gymInfo.trialFee}`;
    return isTe
      ? `${gymInfo.gymName} సమయాలు: ${gymInfo.timings}. మెంబర్‌షిప్ ప్లాన్స్: Monthly ₹1,800, Quarterly ₹4,800, Personal Training ₹7,500/నెల (${trialLine}). ట్రయల్ బుక్ చేయాలంటే మీ పేరు మరియు ఫోన్ నంబర్ చెప్పండి!`
      : `We're open ${gymInfo.timings} at ${gymInfo.location}. Plans start at ₹1,800/month (Quarterly ₹4,800, Annual ₹14,999, PT ₹7,500/mo) plus a ${trialLine}. Want to book a visit?`;
  }

  if (lower.includes('where') || lower.includes('location') || lower.includes('address')) {
    return `We're located at ${gymInfo.location}, open ${gymInfo.timings}. Drop by anytime or share your name, phone, and preferred time to reserve a free gym tour!`;
  }

  return `Welcome to ${gymInfo.gymName}! I can share our timings (${gymInfo.timings}), membership plans, PT/group class pricing, or book your free trial in seconds. What would you like to know?`;
}

// =============================================================================
// 3. BOOKING PARSING & ESTIMATED PIPELINE VALUE
// =============================================================================
function estimatePlanValue(serviceName) {
  const s = (serviceName || '').toLowerCase();
  if (s.includes('annual') || s.includes('12 month') || s.includes('year')) return 14999;
  if (s.includes('quarter') || s.includes('3 month')) return 4800;
  if (s.includes('personal') || /\bpt\b/.test(s) || s.includes('trainer')) return 7500;
  if (s.includes('hiit') || s.includes('zumba') || s.includes('crossfit') || s.includes('group')) return 2200;
  if (s.includes('month')) return 1800;
  if (s.includes('day pass') || s.includes('guest')) return 250;
  // A Free Trial converts toward a standard monthly membership pipeline value
  if (s.includes('trial') || s.includes('tour') || s.includes('assessment')) {
    return Number(gymInfo.trialFee) > 0 ? Number(gymInfo.trialFee) : 1800;
  }
  return 1800;
}

function extractBookingFromReply(rawText) {
  const regex = /\[BOOKING_JSON\]([\s\S]*?)\[\/BOOKING_JSON\]/;
  const match = rawText.match(regex);
  const cleanText = rawText.replace(regex, '').trim();
  let bookingData = null;

  if (match && match[1]) {
    try {
      const parsed = JSON.parse(match[1].trim());
      if (parsed.name && parsed.phone && parsed.service && parsed.slot) {
        bookingData = parsed;
      }
    } catch {
      bookingData = null;
    }
  }
  return { cleanText, bookingData };
}

// =============================================================================
// 4. UI RENDERING FUNCTIONS
// =============================================================================
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = String(str ?? '');
  return div.innerHTML;
}

function showToast(title, subtitle, variant = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const iconBg = variant === 'error'
    ? 'bg-rose-500/20 text-rose-400'
    : 'bg-emerald-500/20 text-emerald-400';

  toast.className = 'pointer-events-auto bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-start gap-3 transition-all duration-300 transform translate-y-0 opacity-100';
  toast.innerHTML = `
    <div class="w-6 h-6 rounded-full ${iconBg} flex items-center justify-center shrink-0 mt-0.5">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="${variant === 'error' ? 'M6 18L18 6M6 6l12 12' : 'M5 13l4 4L19 7'}"/>
      </svg>
    </div>
    <div class="min-w-0">
      <p class="text-xs font-bold text-white">${escapeHTML(title)}</p>
      ${subtitle ? `<p class="text-[11px] text-slate-300 mt-0.5">${escapeHTML(subtitle)}</p>` : ''}
    </div>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function renderAIModeBadge() {
  const badge = document.getElementById('ai-mode-badge');
  const dot = document.getElementById('ai-mode-dot');
  const label = document.getElementById('ai-mode-label');
  const hasKey = Boolean(aiConfig.apiKey && aiConfig.apiKey.trim());

  if (hasKey) {
    badge.className = 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100';
    dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';
    label.textContent = `Gemini Live (${aiConfig.model || 'gemini-2.5-flash'})`;
  } else {
    badge.className = 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100';
    dot.className = 'w-2 h-2 rounded-full bg-amber-500';
    label.textContent = 'Smart Demo Mode';
  }
}

function renderGymHeaders() {
  const initials = gymInfo.gymName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || 'IP';

  const feeNum = Number(gymInfo.trialFee);
  const feeText = Number.isFinite(feeNum) && feeNum === 0
    ? '₹0 (Free Trial)'
    : `₹${(Number.isFinite(feeNum) ? feeNum : 0).toLocaleString('en-IN')}`;

  document.getElementById('nav-gym-name').textContent = gymInfo.gymName;
  document.getElementById('chat-gym-name').textContent = gymInfo.gymName;
  document.getElementById('chat-coach-name').textContent = gymInfo.coachName;
  document.getElementById('chat-avatar-initials').textContent = initials;
  document.getElementById('dash-gym-meta').textContent = `${gymInfo.location} • ${gymInfo.timings}`;
  document.getElementById('dash-trial-fee').textContent = feeText;
  renderAIModeBadge();
}

function renderChat() {
  const container = document.getElementById('chat-messages');
  container.innerHTML = '';

  chatHistory.forEach(msg => {
    const isUser = msg.role === 'user';
    const wrapper = document.createElement('div');
    wrapper.className = `flex flex-col ${isUser ? 'items-end' : 'items-start'}`;

    const bubble = document.createElement('div');
    bubble.className = isUser
      ? 'max-w-[85%] bg-emerald-600 text-white rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm shadow-sm leading-relaxed whitespace-pre-wrap'
      : 'max-w-[88%] bg-white text-slate-800 border border-slate-200/90 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm shadow-sm leading-relaxed whitespace-pre-wrap';

    bubble.textContent = msg.text;
    wrapper.appendChild(bubble);

    if (msg.bookingCard) {
      const card = document.createElement('div');
      card.className = 'mt-2 max-w-[88%] w-full bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 shadow-sm';
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-2">
          <div class="flex items-center gap-2 text-emerald-900 font-bold text-xs">
            <span class="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
              </svg>
            </span>
            Pass / Session Confirmed
          </div>
          <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Synced</span>
        </div>
        <div class="grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-slate-700">
          <div><span class="text-slate-400 block text-[10px]">Member</span><span class="font-semibold">${escapeHTML(msg.bookingCard.name)}</span></div>
          <div><span class="text-slate-400 block text-[10px]">Phone</span><span class="font-semibold font-mono">${escapeHTML(msg.bookingCard.phone)}</span></div>
          <div><span class="text-slate-400 block text-[10px]">Program</span><span class="font-semibold">${escapeHTML(msg.bookingCard.service)}</span></div>
          <div><span class="text-slate-400 block text-[10px]">Slot</span><span class="font-semibold text-emerald-700">${escapeHTML(msg.bookingCard.slot)}</span></div>
        </div>
      `;
      wrapper.appendChild(card);
    }

    const timeEl = document.createElement('span');
    timeEl.className = 'text-[10px] text-slate-400 mt-1 px-1';
    timeEl.textContent = msg.timestamp || '';
    wrapper.appendChild(timeEl);

    container.appendChild(wrapper);
  });

  if (isWaitingForAI) {
    const typingWrapper = document.createElement('div');
    typingWrapper.className = 'flex items-start';
    typingWrapper.innerHTML = `
      <div class="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1.5">
        <span class="w-2 h-2 bg-emerald-500 rounded-full typing-dot"></span>
        <span class="w-2 h-2 bg-emerald-500 rounded-full typing-dot"></span>
        <span class="w-2 h-2 bg-emerald-500 rounded-full typing-dot"></span>
      </div>
    `;
    container.appendChild(typingWrapper);
  }

  container.scrollTop = container.scrollHeight;
}

function getStatusStyles(status) {
  if (status === 'Checked-In') {
    return {
      cls: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100',
      label: '✓ Checked-In'
    };
  }
  if (status === 'Cancelled') {
    return {
      cls: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
      label: '✕ Cancelled'
    };
  }
  return {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    label: '● Confirmed'
  };
}

function getFilteredBookings() {
  const q = searchQuery.trim().toLowerCase();
  return bookings.filter(bk => {
    const matchesStatus = activeStatusFilter === 'All' || bk.status === activeStatusFilter;
    const matchesSearch = !q ||
      bk.name.toLowerCase().includes(q) ||
      bk.phone.toLowerCase().includes(q) ||
      bk.service.toLowerCase().includes(q) ||
      bk.slot.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });
}

function renderDashboard() {
  const total = bookings.length;
  const afterHours = bookings.filter(b => b.afterHours).length;
  const checkedIn = bookings.filter(b => b.status === 'Checked-In').length;
  const totalValue = bookings
    .filter(b => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (Number(b.estValue) || 0), 0);

  document.getElementById('kpi-total').textContent = total;
  document.getElementById('kpi-after-hours').textContent = afterHours;
  document.getElementById('kpi-checked-in').textContent = checkedIn;
  document.getElementById('kpi-value').textContent = `₹${totalValue.toLocaleString('en-IN')}`;
  document.getElementById('mobile-booking-badge').textContent = total;

  const filtered = getFilteredBookings();
  document.getElementById('bookings-count-label').textContent =
    filtered.length === total
      ? `${total} Booking${total === 1 ? '' : 's'}`
      : `${filtered.length} of ${total}`;

  const listEl = document.getElementById('bookings-list');
  listEl.innerHTML = '';

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="p-8 text-center text-slate-400 text-sm">
        ${total === 0
          ? 'No bookings yet. Try booking a free trial in the Member Chat!'
          : 'No bookings match the current filter or search.'}
      </div>
    `;
    return;
  }

  filtered.forEach(bk => {
    const st = getStatusStyles(bk.status);
    const row = document.createElement('div');
    row.className = `p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${bk.isNew ? 'bg-emerald-50/70' : 'hover:bg-slate-50'}`;

    row.innerHTML = `
      <div class="min-w-0 space-y-1">
        <div class="flex items-center flex-wrap gap-2">
          <span class="font-bold text-sm text-slate-900">${escapeHTML(bk.name)}</span>
          ${bk.isNew ? '<span class="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-full bg-emerald-600 text-white animate-pulse">Just booked</span>' : ''}
          <span class="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-slate-100 text-slate-600">${escapeHTML(bk.source || 'AI Concierge')}</span>
          ${bk.afterHours ? '<span class="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-indigo-50 text-indigo-700">After-Hours</span>' : ''}
        </div>
        <div class="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-600">
          <span class="font-semibold text-emerald-700">${escapeHTML(bk.service)}</span>
          <span>•</span>
          <span>${escapeHTML(bk.slot)}</span>
          <span>•</span>
          <span class="font-mono text-slate-500">${escapeHTML(bk.phone)}</span>
          <span>•</span>
          <span class="font-semibold text-slate-700">₹${Number(bk.estValue || 0).toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          data-action="cycle-status"
          data-id="${escapeHTML(bk.id)}"
          class="px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${st.cls}"
          title="Click to cycle status (Confirmed → Checked-In → Cancelled)"
        >
          ${st.label}
        </button>
        <button
          type="button"
          data-action="delete-booking"
          data-id="${escapeHTML(bk.id)}"
          class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
          title="Delete booking"
          aria-label="Delete booking"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </div>
    `;
    listEl.appendChild(row);
  });
}

// =============================================================================
// 5. CHAT SUBMISSION & CSV EXPORT
// =============================================================================
async function handleUserMessage(text) {
  const trimmed = text.trim();
  if (!trimmed || isWaitingForAI) return;

  chatHistory.push({
    role: 'user',
    text: trimmed,
    timestamp: formatTimeNow()
  });
  isWaitingForAI = true;
  saveState();
  renderChat();

  try {
    const useGemini = Boolean(aiConfig.apiKey && aiConfig.apiKey.trim());
    const rawReply = useGemini
      ? await callGeminiAPI(chatHistory)
      : await runSmartDemoEngine(trimmed);

    const { cleanText, bookingData } = extractBookingFromReply(rawReply);

    const aiMsg = {
      role: 'model',
      text: cleanText || 'Your gym pass is confirmed!',
      timestamp: formatTimeNow(),
      bookingCard: bookingData || null
    };
    chatHistory.push(aiMsg);

    if (bookingData) {
      bookings.forEach(b => { b.isNew = false; });

      const newBooking = {
        id: 'bk-' + Date.now(),
        name: bookingData.name,
        phone: bookingData.phone,
        service: bookingData.service,
        slot: bookingData.slot,
        source: useGemini ? 'Gemini AI' : 'AI Concierge',
        status: 'Confirmed',
        estValue: estimatePlanValue(bookingData.service),
        afterHours: isCurrentlyAfterHours(),
        isNew: true
      };
      bookings.unshift(newBooking);
      renderDashboard();
      showToast('New Trial / Session Booked!', `${newBooking.name} • ${newBooking.slot}`);
    }
  } catch (err) {
    chatHistory.push({
      role: 'model',
      text: `Could not reach Gemini API (${err.message}). Check your API key in Customize Gym, or clear the key to use Smart Demo Mode.`,
      timestamp: formatTimeNow()
    });
    showToast('AI Connection Error', err.message, 'error');
  } finally {
    isWaitingForAI = false;
    saveState();
    renderChat();
  }
}

function escapeCSVField(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportBookingsCSV() {
  const rows = getFilteredBookings();
  if (rows.length === 0) {
    showToast('Nothing to Export', 'No bookings match the current view.', 'error');
    return;
  }

  const headers = ['ID', 'Name', 'Phone', 'Program', 'Slot', 'Status', 'Source', 'AfterHours', 'EstValueINR'];
  const csvLines = [
    headers.join(','),
    ...rows.map(b => [
      b.id,
      b.name,
      b.phone,
      b.service,
      b.slot,
      b.status,
      b.source,
      b.afterHours ? 'Yes' : 'No',
      b.estValue
    ].map(escapeCSVField).join(','))
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `gym-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast('CSV Exported', `Downloaded ${rows.length} booking${rows.length === 1 ? '' : 's'}.`);
}

// =============================================================================
// 6. CUSTOMIZE GYM FORM (Shared between Mobile Tab & Desktop Modal)
// =============================================================================
function mountCustomizeForm(targetElement, isMobile = false) {
  const template = document.getElementById('customize-form-template');
  targetElement.innerHTML = '';
  targetElement.appendChild(template.content.cloneNode(true));

  const form = targetElement.querySelector('#gym-settings-form');
  form.elements.gymName.value = gymInfo.gymName;
  form.elements.coachName.value = gymInfo.coachName;
  form.elements.location.value = gymInfo.location;
  form.elements.trialFee.value = gymInfo.trialFee;
  form.elements.timings.value = gymInfo.timings;
  form.elements.plansText.value = gymInfo.plansText;
  form.elements.geminiApiKey.value = aiConfig.apiKey || '';
  form.elements.geminiModel.value = aiConfig.model || 'gemini-2.5-flash';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const parsedFee = Number(form.elements.trialFee.value);
    gymInfo = {
      gymName: form.elements.gymName.value.trim() || DEFAULT_GYM.gymName,
      coachName: form.elements.coachName.value.trim() || DEFAULT_GYM.coachName,
      location: form.elements.location.value.trim() || DEFAULT_GYM.location,
      trialFee: Number.isFinite(parsedFee) && parsedFee >= 0 ? parsedFee : 0,
      timings: form.elements.timings.value.trim() || DEFAULT_GYM.timings,
      plansText: form.elements.plansText.value.trim() || DEFAULT_GYM.plansText
    };
    aiConfig = {
      apiKey: form.elements.geminiApiKey.value.trim(),
      model: form.elements.geminiModel.value
    };

    saveState();
    renderGymHeaders();
    closeDesktopModal();
    if (isMobile) {
      switchMobileTab('chat');
    }
    showToast(
      'Gym & AI Settings Updated',
      aiConfig.apiKey ? `Live Gemini (${aiConfig.model}) enabled.` : 'Running in Smart Demo Mode.'
    );
  });
}

// =============================================================================
// 7. EVENT LISTENERS & NAVIGATION
// =============================================================================
document.getElementById('chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const val = input.value;
  input.value = '';
  handleUserMessage(val);
});

document.querySelectorAll('.quick-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    handleUserMessage(chip.textContent.trim());
  });
});

document.getElementById('bookings-list').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === 'cycle-status') {
    const bk = bookings.find(b => b.id === id);
    if (bk) {
      const order = ['Confirmed', 'Checked-In', 'Cancelled'];
      const nextIndex = (order.indexOf(bk.status) + 1) % order.length;
      bk.status = order[nextIndex];
      bk.isNew = false;
      saveState();
      renderDashboard();
    }
  } else if (action === 'delete-booking') {
    bookings = bookings.filter(b => b.id !== id);
    saveState();
    renderDashboard();
    showToast('Booking Removed', 'Dashboard updated.');
  }
});

document.getElementById('booking-search').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderDashboard();
});

document.getElementById('booking-filters').addEventListener('click', (e) => {
  const pill = e.target.closest('.filter-pill');
  if (!pill) return;
  activeStatusFilter = pill.dataset.filter;

  document.querySelectorAll('.filter-pill').forEach(btn => {
    const isActive = btn.dataset.filter === activeStatusFilter;
    btn.className = isActive
      ? 'filter-pill px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer bg-slate-900 text-white'
      : 'filter-pill px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer bg-white text-slate-600 border border-slate-200 hover:bg-slate-100';
  });

  renderDashboard();
});

document.getElementById('export-csv-btn').addEventListener('click', exportBookingsCSV);

// Mobile Tab Switcher
const mobileTabs = document.querySelectorAll('.mobile-tab-btn');
const panelChat = document.getElementById('panel-chat');
const panelDashboard = document.getElementById('panel-dashboard');
const panelCustomize = document.getElementById('panel-customize');

function switchMobileTab(target) {
  mobileTabs.forEach(t => {
    const active = t.dataset.tab === target;
    t.classList.toggle('bg-white', active);
    t.classList.toggle('text-emerald-700', active);
    t.classList.toggle('shadow-sm', active);
    t.classList.toggle('text-slate-600', !active);
  });

  panelChat.classList.toggle('hidden', target !== 'chat');
  panelChat.classList.add('lg:flex');

  panelDashboard.classList.toggle('hidden', target !== 'dashboard');
  panelDashboard.classList.add('lg:flex');

  if (target === 'customize') {
    panelCustomize.classList.remove('hidden');
    mountCustomizeForm(document.getElementById('customize-form-mobile-slot'), true);
  } else {
    panelCustomize.classList.add('hidden');
  }
}

mobileTabs.forEach(tab => {
  tab.addEventListener('click', () => switchMobileTab(tab.dataset.tab));
});

// Desktop Customize Modal
const modal = document.getElementById('customize-modal');
function openDesktopModal() {
  mountCustomizeForm(document.getElementById('customize-form-modal-slot'), false);
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeDesktopModal() {
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

document.getElementById('desktop-customize-btn').addEventListener('click', openDesktopModal);
document.getElementById('ai-mode-badge').addEventListener('click', openDesktopModal);
document.getElementById('close-modal-btn').addEventListener('click', closeDesktopModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeDesktopModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeDesktopModal();
  }
});

// Reset Demo button
document.getElementById('reset-demo-btn').addEventListener('click', () => {
  gymInfo = JSON.parse(JSON.stringify(DEFAULT_GYM));
  bookings = JSON.parse(JSON.stringify(DEFAULT_BOOKINGS));
  chatHistory = [getInitialWelcomeMessage(gymInfo)];
  demoPendingBooking = { active: false, name: '', phone: '', service: '', slot: '' };
  activeStatusFilter = 'All';
  searchQuery = '';
  document.getElementById('booking-search').value = '';
  document.querySelectorAll('.filter-pill').forEach(btn => {
    const isAll = btn.dataset.filter === 'All';
    btn.className = isAll
      ? 'filter-pill px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer bg-slate-900 text-white'
      : 'filter-pill px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer bg-white text-slate-600 border border-slate-200 hover:bg-slate-100';
  });

  saveState();
  renderGymHeaders();
  renderChat();
  renderDashboard();
  showToast('Demo Reset', `Restored default ${DEFAULT_GYM.gymName} data.`);
});

// =============================================================================
// 8. INITIALIZE APP
// =============================================================================
renderGymHeaders();
renderChat();
renderDashboard();
