// =============================================================================
// 1. DEFAULT DATA & STATE MANAGEMENT (with localStorage persistence)
// =============================================================================
const STORAGE_KEYS = {
  GYM: 'tiger_fitness_gym_v1',
  LEADS: 'tiger_fitness_leads_v1',
  CHAT: 'tiger_fitness_chat_v1',
  LANG: 'tiger_fitness_lang_v1',
  AI_CONFIG: 'tiger_fitness_ai_config_v1',
  DEMO_PENDING: 'tiger_fitness_pending_booking_v1'
};

const DEFAULT_GYM = {
  gymName: 'Tiger Fitness',
  ownerName: 'Dhaman',
  location: 'Main Road, Hanamkonda, Telangana',
  timings: 'Mon–Sat: 5:30 AM – 10:00 PM | Sun: 7:00 AM – 2:00 PM',
  facilities: 'Strength & Free Weights, Cardio Zone, CrossFit/Functional Area, Free Body Fat % & BCA Scan, Certified Trainers, Lockers & Shower',
  trialFee: 0,
  plansText: [
    'Monthly: ₹1,500',
    'Quarterly: ₹4,000',
    'Half-Yearly: ₹7,500',
    'Annual: ₹12,000',
    'Personal Training Add-on (12 Sessions): ₹5,000 / month',
    'Personal Training Pro Add-on (24 Sessions): ₹8,500 / month',
    'Body Fat % & BCA Assessment: Included Free with Trial'
  ].join('\n')
};

const DEFAULT_AI_CONFIG = {
  apiKey: '',
  model: 'gemini-2.5-flash'
};

const DEFAULT_LEADS = [
  {
    id: 'lead-101',
    name: 'Karthik Rao',
    phone: '9848012345',
    visitType: 'Free Trial Pass',
    fitnessGoal: 'Muscle Gain',
    fatPercentage: '18%',
    slot: 'Tomorrow 6:30 AM (Morning)',
    source: 'AI Reception',
    status: 'Confirmed',
    isNew: false
  },
  {
    id: 'lead-102',
    name: 'Sneha Verma',
    phone: '9177098765',
    visitType: 'Personal Training Demo',
    fitnessGoal: 'Weight Loss',
    fatPercentage: '27%',
    slot: 'Tomorrow 6:30 PM (Evening)',
    source: 'AI Reception',
    status: 'New',
    isNew: false
  },
  {
    id: 'lead-103',
    name: 'Arjun Reddy',
    phone: '9000112233',
    visitType: 'Gym Tour & Membership',
    fitnessGoal: 'Strength',
    fatPercentage: '15%',
    slot: 'Today 7:00 AM (Morning)',
    source: 'AI Reception',
    status: 'Joined',
    isNew: false
  }
];

const QUICK_REPLIES = {
  en: [
    'Book a Free Trial',
    'Personal Training Intro',
    'Membership Plans & Pricing',
    'Gym Timings & Facilities'
  ],
  te: [
    'ఫ్రీ ట్రయల్ బుక్ చేయండి',
    'పర్సనల్ ట్రైనర్ వివరాలు',
    'మెంబర్‌షిప్ ప్లాన్స్ & ఫీజులు',
    'జిమ్ సమయాలు & సౌకర్యాలు'
  ]
};

const UI_TEXT = {
  en: {
    status: 'Online 24/7 • EN & తెలుగు',
    quickLabel: 'Quick actions (tap to send):',
    placeholder: 'Ask about plans, fat % scan, or book a free trial...'
  },
  te: {
    status: 'ఆన్‌లైన్ 24/7 • తెలుగు & EN',
    quickLabel: 'త్వరిత ఎంపికలు (ట్యాప్ చేయండి):',
    placeholder: 'ప్లాన్స్, బాడీ ఫ్యాట్ % స్కాన్ అడగండి లేదా ఫ్రీ ట్రయల్ బుక్ చేయండి...'
  }
};

function getInitialWelcomeMessage(gym, lang = 'en') {
  if (lang === 'te') {
    return {
      role: 'model',
      isWelcome: true,
      text: `నమస్తే! ${gym.gymName} (ఓనర్: ${gym.ownerName} • ${gym.location}) కు స్వాగతం. నేను మీ 24/7 AI జిమ్ రిసెప్షనిస్ట్‌ను. మెంబర్‌షిప్ ప్లాన్స్, బాడీ ఫ్యాట్ % స్కాన్ వివరాలు అడగండి లేదా ఫ్రీ ట్రయల్ బుక్ చేసుకోండి!`,
      timestamp: formatTimeNow()
    };
  }
  return {
    role: 'model',
    isWelcome: true,
    text: `Welcome to ${gym.gymName} (Owner: ${gym.ownerName} • ${gym.location})! I'm your 24/7 AI Receptionist. Ask about membership plans, personal training, free Body Fat % scan, or book a Free Trial Pass—మీరు తెలుగులో కూడా అడగవచ్చు!`,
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

let currentLang = loadFromStorage(STORAGE_KEYS.LANG, 'en');
if (currentLang !== 'en' && currentLang !== 'te') currentLang = 'en';

let gymInfo = loadFromStorage(STORAGE_KEYS.GYM, DEFAULT_GYM);
let aiConfig = loadFromStorage(STORAGE_KEYS.AI_CONFIG, DEFAULT_AI_CONFIG);
let leads = loadFromStorage(STORAGE_KEYS.LEADS, DEFAULT_LEADS);
let chatHistory = loadFromStorage(STORAGE_KEYS.CHAT, [getInitialWelcomeMessage(gymInfo, currentLang)]);
let demoPendingBooking = loadFromStorage(STORAGE_KEYS.DEMO_PENDING, {
  active: false,
  name: '',
  phone: '',
  visitType: '',
  fitnessGoal: '',
  fatPercentage: '',
  slot: ''
});

let activeStatusFilter = 'All';
let searchQuery = '';
let isWaitingForAI = false;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEYS.GYM, JSON.stringify(gymInfo));
    localStorage.setItem(STORAGE_KEYS.AI_CONFIG, JSON.stringify(aiConfig));
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
    localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(chatHistory));
    localStorage.setItem(STORAGE_KEYS.LANG, JSON.stringify(currentLang));
    localStorage.setItem(STORAGE_KEYS.DEMO_PENDING, JSON.stringify(demoPendingBooking));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function formatTimeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// =============================================================================
// 2. GEMINI API INTEGRATION + BILINGUAL SMART DEMO ENGINE
// =============================================================================
function buildSystemPrompt() {
  const trialText = Number(gymInfo.trialFee) === 0
    ? '₹0 (1-Day Free Trial Pass + Free Body Fat % Scan)'
    : `₹${gymInfo.trialFee}`;

  return `You are the energetic, professional 24/7 AI Receptionist for ${gymInfo.gymName}.
Gym & Studio Details:
- Gym Name: ${gymInfo.gymName}
- Owner / Head Coach: ${gymInfo.ownerName}
- Location: ${gymInfo.location}
- Timings: ${gymInfo.timings}
- Facilities: ${gymInfo.facilities}
- Free Trial Pass: ${trialText}
- Membership Plans & Pricing:
${gymInfo.plansText}

Strict Rules:
1. Reply energetically, clearly, and concisely (2 to 4 short sentences max).
2. Preferred UI language is ${currentLang === 'te' ? 'Telugu (తెలుగు)' : 'English'}, and always match the visitor's language: English, Telugu script (తెలుగు), or Romanized Telugu (Tenglish).
3. Answer questions about timings, facilities, Body Fat % / BCA body composition scans, membership pricing, and personal training STRICTLY using the Studio Details above.
4. NEVER give medical diagnoses or prescribe supplements/substances. Recommend an in-person fitness & body fat assessment with ${gymInfo.ownerName}'s coaching team for tailored training advice.
5. AUTOMATED BOOKING FLOW:
   To book a visit, you MUST collect ALL 6 details from the visitor:
   - Full Name
   - 10-digit Phone Number
   - Visit Type (Free Trial Pass / Personal Training Demo / Gym Tour & Membership)
   - Fitness Goal (Weight Loss / Muscle Gain / General Fitness / Strength)
   - Current Body Fat % (e.g. "18%", "22%", or "Free BCA Scan" if they are unsure)
   - Preferred Date & Time Slot (Morning / Evening slot)
   If any of the 6 details are missing, politely ask only for the missing details.
6. ONCE ALL 6 DETAILS ARE PROVIDED, confirm the booking enthusiastically AND append this exact hidden machine-readable block at the very end (no extra text after it):
[BOOKING_JSON]{"name":"Full Name","phone":"10-digit phone","visitType":"Visit Type","fitnessGoal":"Fitness Goal","fatPercentage":"Body Fat %","slot":"Date & Time Slot"}[/BOOKING_JSON]`;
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
      maxOutputTokens: 480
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

function shouldReplyInTelugu(text) {
  if (/[\u0C00-\u0C7F]/.test(text)) return true;
  if (/\b(entha|enta|ekkada|cheppandi|book chey|naku|kavalsindi|samayalu|feesu)\b/i.test(text)) return true;
  return currentLang === 'te';
}

function extractBookingEntities(text) {
  const found = {};
  const lower = text.toLowerCase();

  // 1. 10-digit Phone Number
  const phoneMatch = text.replace(/[\s-]/g, '').match(/(?:\+?91)?([6-9]\d{9})/);
  if (phoneMatch) {
    found.phone = phoneMatch[1];
  }

  // 2. Visit Type
  if (lower.includes('personal training') || lower.includes('pt demo') || /\bpt\b/.test(lower) || text.includes('పర్సనల్ ట్రైనర్')) {
    found.visitType = 'Personal Training Demo';
  } else if (lower.includes('tour') || lower.includes('membership') || text.includes('మెంబర్‌షిప్')) {
    found.visitType = 'Gym Tour & Membership';
  } else if (lower.includes('trial') || text.includes('ట్రయల్')) {
    found.visitType = 'Free Trial Pass';
  }

  // 3. Fitness Goal
  if (lower.includes('weight loss') || lower.includes('fat loss') || lower.includes('slim') || text.includes('బరువు తగ్గ')) {
    found.fitnessGoal = 'Weight Loss';
  } else if (lower.includes('muscle') || lower.includes('bulk') || lower.includes('bodybuild') || text.includes('మజిల్')) {
    found.fitnessGoal = 'Muscle Gain';
  } else if (lower.includes('strength') || lower.includes('power') || text.includes('స్ట్రెంగ్త్')) {
    found.fitnessGoal = 'Strength';
  } else if (lower.includes('general fitness') || lower.includes('stamina') || lower.includes('cardio') || lower.includes('fitness') || text.includes('ఫిట్‌నెస్')) {
    found.fitnessGoal = 'General Fitness';
  }

  // 4. Body Fat % (e.g., "18%", "15-22%", "under 15%", "22%+", "not sure", "free bca scan")
  const fatRangeMatch = text.match(/\b(under\s*\d{1,2}\s*%|\d{1,2}\s*[-–]\s*\d{1,2}\s*%|\d{1,2}(?:\.\d)?\s*%\+?)/i);
  if (fatRangeMatch) {
    found.fatPercentage = fatRangeMatch[1].replace(/\s+/g, '');
  } else if (/\b(?:fat|bf|body\s*fat)\s*(?:is|:|=)?\s*(\d{1,2}(?:\.\d)?)\b/i.test(text)) {
    const m = text.match(/\b(?:fat|bf|body\s*fat)\s*(?:is|:|=)?\s*(\d{1,2}(?:\.\d)?)\b/i);
    if (m) found.fatPercentage = `${m[1]}%`;
  } else if (lower.includes('bca') || lower.includes('not sure') || lower.includes("don't know") || lower.includes('dont know') || lower.includes('free scan') || text.includes('తెలియదు')) {
    found.fatPercentage = 'Free BCA Scan';
  }

  // 5. Date & Time Slot (Morning / Evening slots)
  const slotRegex = /\b((?:today|tomorrow|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)?\s*(?:\d{1,2}(?::\d{2})?\s*(?:am|pm)|morning|evening|afternoon)(?:\s*\((?:morning|evening)\))?)\b/i;
  const slotMatch = text.match(slotRegex);
  if (slotMatch && slotMatch[1].trim().length >= 3) {
    let slotVal = slotMatch[1].trim().replace(/\s+/g, ' ');
    if (/am/i.test(slotVal) && !/morning/i.test(slotVal)) slotVal += ' (Morning)';
    if (/pm/i.test(slotVal) && !/evening|afternoon/i.test(slotVal)) slotVal += ' (Evening)';
    found.slot = slotVal.charAt(0).toUpperCase() + slotVal.slice(1);
  } else if (text.includes('ఉదయం') || text.includes('సాయంత్రం')) {
    found.slot = text.includes('ఉదయం') ? 'Tomorrow 7:00 AM (Morning)' : 'Tomorrow 6:30 PM (Evening)';
  }

  // 6. Full Name
  const namePattern = text.match(/(?:my name is|i am|i'm|name[:\s]+)\s*([a-zA-Z][a-zA-Z\s]{1,35})/i);
  if (namePattern) {
    found.name = namePattern[1].trim().replace(/\b(and|phone|my|number|is|for|goal|slot|fat)\b.*$/i, '').trim();
  } else if (demoPendingBooking.active && !demoPendingBooking.name) {
    let cleaned = text
      .replace(/(?:\+?91)?[\s-]*[6-9]\d{9}/g, '')
      .replace(slotMatch ? slotMatch[0] : '', '')
      .replace(fatRangeMatch ? fatRangeMatch[0] : '', '')
      .replace(/\b(book|free|trial|pass|personal|training|demo|gym|tour|membership|weight|loss|muscle|gain|general|fitness|strength|morning|evening|slot|fat|percentage|body|bca|scan|not|sure|under|for|at|on|my|phone|number|name|is|a)\b/gi, '')
      .replace(/[,.\-%+]+/g, ' ')
      .trim();
    if (cleaned.length >= 2 && cleaned.length <= 36 && /^[a-zA-Z\s]+$/.test(cleaned)) {
      found.name = cleaned
        .split(/\s+/)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    }
  }

  return found;
}

async function runSmartDemoEngine(userText) {
  await new Promise(res => setTimeout(res, 500));

  const lower = userText.toLowerCase();
  const isTe = shouldReplyInTelugu(userText);
  const entities = extractBookingEntities(userText);

  const isPlansQuery =
    lower.includes('plan') || lower.includes('price') || lower.includes('pricing') ||
    lower.includes('fee') || lower.includes('cost') || lower.includes('monthly') ||
    lower.includes('quarterly') || lower.includes('annual') ||
    userText.includes('ప్లాన్స్') || userText.includes('ఫీజులు');

  const isTimingsQuery =
    lower.includes('timing') || lower.includes('facilit') || lower.includes('hour') ||
    lower.includes('open') || lower.includes('equipment') || lower.includes('locker') ||
    userText.includes('సమయాలు') || userText.includes('సౌకర్యాలు');

  const isFatInfoQuery =
    !demoPendingBooking.active &&
    (lower.includes('fat percentage') || lower.includes('body fat') || lower.includes('bca') || lower.includes('fat %')) &&
    !lower.includes('book');

  const isPTQuery =
    (lower.includes('personal training') || lower.includes('pt intro') || userText.includes('పర్సనల్ ట్రైనర్')) &&
    !demoPendingBooking.active &&
    !lower.includes('book');

  const wantsToBook =
    demoPendingBooking.active ||
    lower.includes('book') || lower.includes('trial') || lower.includes('schedule') ||
    lower.includes('visit') || lower.includes('join') ||
    userText.includes('బుక్') || userText.includes('ట్రయల్') ||
    Boolean(entities.phone);

  if (!demoPendingBooking.active && isPlansQuery) {
    return isTe
      ? `${gymInfo.gymName} (ఓనర్: ${gymInfo.ownerName}) మెంబర్‌షిప్ ప్లాన్స్:\n• Monthly: ₹1,500\n• Quarterly: ₹4,000\n• Half-Yearly: ₹7,500\n• Annual: ₹12,000\n• పర్సనల్ ట్రైనర్ (PT Add-on): ₹5,000/నెల నుండి.\nఫ్రీ ట్రయల్ & బాడీ ఫ్యాట్ % స్కాన్ బుక్ చేయాలంటే మీ పేరు మరియు ఫోన్ నంబర్ చెప్పండి!`
      : `${gymInfo.gymName} Membership Plans:\n• Monthly: ₹1,500\n• Quarterly: ₹4,000\n• Half-Yearly: ₹7,500\n• Annual: ₹12,000\n• Personal Training add-ons from ₹5,000/month.\nEvery trial includes a Free Body Fat % & BCA scan—want to book a Free Trial Pass?`;
  }

  if (!demoPendingBooking.active && isTimingsQuery) {
    return isTe
      ? `${gymInfo.gymName} సమయాలు: సోమ–శని ఉదయం 5:30 AM – రాత్రి 10:00 PM | ఆదివారం 7:00 AM – 2:00 PM.\nసౌకర్యాలు: స్ట్రెంగ్త్ & ఫ్రీ వెయిట్స్, కార్డియో జోన్, క్రాస్‌ఫిట్/ఫంక్షనల్ ఏరియా, ఫ్రీ బాడీ ఫ్యాట్ % & BCA స్కాన్, సర్టిఫైడ్ ట్రైనర్లు, లాకర్స్ & షవర్. ట్రయల్ బుక్ చేయాలా?`
      : `We're open Mon–Sat: 5:30 AM – 10:00 PM and Sun: 7:00 AM – 2:00 PM at ${gymInfo.location}.\nFacilities: Strength & Free Weights, Cardio Zone, CrossFit/Functional Area, Free Body Fat % & BCA Scan, Certified Trainers, plus Lockers & Shower. Ready to book a Free Trial?`;
  }

  if (isFatInfoQuery) {
    return isTe
      ? `${gymInfo.gymName} లో మీ ట్రయల్ విజిట్‌లోనే ఫ్రీ Body Fat % & BCA (బాడీ కంపోజిషన్) స్కాన్ ఉచితంగా చేస్తాము! దీని ద్వారా మీ ఫ్యాట్ %, మజిల్ మాస్ తెలుసుకొని ${gymInfo.ownerName} టీమ్ మీకు సరైన ప్లాన్ ఇస్తుంది. ట్రయల్ బుక్ చేయాలా?`
      : `At ${gymInfo.gymName}, every Free Trial includes a complimentary Body Fat % & BCA composition scan so ${gymInfo.ownerName}'s coaching team can tailor your Fat Loss or Muscle Gain plan! Want to book your session?`;
  }

  if (!demoPendingBooking.active && isPTQuery) {
    return isTe
      ? `ఓనర్ ${gymInfo.ownerName} ఆధ్వర్యంలో 1-on-1 Personal Training (₹5,000/నెల నుండి) Weight Loss, Muscle Gain & Body Fat % తగ్గించడానికి అందుబాటులో ఉంది. మీకు Personal Training Demo సెషన్ బుక్ చేయాలా?`
      : `Our 1-on-1 Personal Training programs (starting ₹5,000/month add-on) under owner ${gymInfo.ownerName}'s team target Weight Loss, Muscle Gain, Strength, and Body Fat % tracking. Would you like to book a Personal Training Demo?`;
  }

  if (wantsToBook) {
    demoPendingBooking.active = true;
    if (entities.name) demoPendingBooking.name = entities.name;
    if (entities.phone) demoPendingBooking.phone = entities.phone;
    if (entities.visitType) demoPendingBooking.visitType = entities.visitType;
    if (entities.fitnessGoal) demoPendingBooking.fitnessGoal = entities.fitnessGoal;
    if (entities.fatPercentage) demoPendingBooking.fatPercentage = entities.fatPercentage;
    if (entities.slot) demoPendingBooking.slot = entities.slot;

    if (!demoPendingBooking.visitType && (lower.includes('free trial') || userText.includes('ఫ్రీ ట్రయల్'))) {
      demoPendingBooking.visitType = 'Free Trial Pass';
    }

    const missingEn = [];
    const missingTe = [];
    if (!demoPendingBooking.name) {
      missingEn.push('your Full Name');
      missingTe.push('మీ పూర్తి పేరు');
    }
    if (!demoPendingBooking.phone) {
      missingEn.push('your 10-digit Phone Number');
      missingTe.push('10-అంకెల ఫోన్ నంబర్');
    }
    if (!demoPendingBooking.visitType) {
      missingEn.push('Visit Type (Free Trial Pass, Personal Training Demo, or Gym Tour & Membership)');
      missingTe.push('విజిట్ రకం (Free Trial Pass / Personal Training Demo / Gym Tour)');
    }
    if (!demoPendingBooking.fitnessGoal) {
      missingEn.push('Fitness Goal (Weight Loss, Muscle Gain, General Fitness, or Strength)');
      missingTe.push('ఫిట్‌నెస్ గోల్ (Weight Loss / Muscle Gain / General Fitness / Strength)');
    }
    if (!demoPendingBooking.fatPercentage) {
      missingEn.push('estimated Body Fat % (or tap "Free BCA Scan" if unsure)');
      missingTe.push('మీ ప్రస్తుత బాడీ ఫ్యాట్ % (లేదా తెలియకపోతే "Free BCA Scan" అని చెప్పండి)');
    }
    if (!demoPendingBooking.slot) {
      missingEn.push('Preferred Date & Time Slot (Morning / Evening)');
      missingTe.push('సమయం (ఉదా: రేపు ఉదయం 7:00 AM లేదా సాయంత్రం 6:30 PM)');
    }

    if (missingEn.length > 0) {
      const captured = [
        demoPendingBooking.name,
        demoPendingBooking.visitType,
        demoPendingBooking.fitnessGoal,
        demoPendingBooking.fatPercentage ? `Fat: ${demoPendingBooking.fatPercentage}` : '',
        demoPendingBooking.slot
      ].filter(Boolean);

      const introEn = captured.length > 0
        ? `Got it (${captured.join(' • ')})! `
        : `Awesome! Let's get your spot booked at ${gymInfo.gymName}. `;

      const introTe = captured.length > 0
        ? `సరే (${captured.join(' • ')})! `
        : `${gymInfo.gymName} లో మీ స్లాట్ బుక్ చేద్దాం! `;

      const askEn = missingEn.slice(0, 2).join(' and ');
      const askTe = missingTe.slice(0, 2).join(' మరియు ');

      return isTe
        ? `${introTe}దయచేసి ${askTe} చెప్పండి.`
        : `${introEn}Please share ${askEn}.`;
    }

    const confirmed = {
      name: demoPendingBooking.name,
      phone: demoPendingBooking.phone,
      visitType: demoPendingBooking.visitType,
      fitnessGoal: demoPendingBooking.fitnessGoal,
      fatPercentage: demoPendingBooking.fatPercentage,
      slot: demoPendingBooking.slot
    };

    demoPendingBooking = {
      active: false,
      name: '',
      phone: '',
      visitType: '',
      fitnessGoal: '',
      fatPercentage: '',
      slot: ''
    };

    const replyText = isTe
      ? `బూమ్ ${confirmed.name}! ${confirmed.slot} కి మీ ${confirmed.visitType} (${confirmed.fitnessGoal} • Fat %: ${confirmed.fatPercentage}) కన్ఫర్మ్ అయింది. ${gymInfo.gymName} (ఓనర్: ${gymInfo.ownerName}) వద్ద కలుద్దాం!`
      : `Locked in, ${confirmed.name}! Your ${confirmed.visitType} (${confirmed.fitnessGoal} • Fat %: ${confirmed.fatPercentage}) is confirmed for ${confirmed.slot} at ${gymInfo.gymName} with ${gymInfo.ownerName}'s team!`;

    return `${replyText}\n[BOOKING_JSON]${JSON.stringify(confirmed)}[/BOOKING_JSON]`;
  }

  return isTe
    ? `${gymInfo.gymName} (ఓనర్: ${gymInfo.ownerName}) కు స్వాగతం! మెంబర్‌షిప్ ప్లాన్స్ (₹1,500/నెల నుండి), పర్సనల్ ట్రైనర్, బాడీ ఫ్యాట్ % స్కాన్, జిమ్ సమయాలు లేదా ఫ్రీ ట్రయల్ కోసం కింది బటన్లను ట్యాప్ చేయండి.`
    : `Welcome to ${gymInfo.gymName} (Owner: ${gymInfo.ownerName})! Tap any quick action below for Membership Plans (from ₹1,500/mo), Gym Timings & Facilities (includes Free Body Fat % scan), Personal Training, or to Book a Free Trial.`;
}

// =============================================================================
// 3. BOOKING PARSING
// =============================================================================
function extractBookingFromReply(rawText) {
  const regex = /\[BOOKING_JSON\]([\s\S]*?)\[\/BOOKING_JSON\]/;
  const match = rawText.match(regex);
  const cleanText = rawText.replace(regex, '').trim();
  let bookingData = null;

  if (match && match[1]) {
    try {
      const parsed = JSON.parse(match[1].trim());
      if (parsed.name && parsed.phone && parsed.visitType && parsed.fitnessGoal && parsed.slot) {
        bookingData = {
          ...parsed,
          fatPercentage: parsed.fatPercentage || 'Free BCA Scan'
        };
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
    : 'bg-lime-400/20 text-lime-400';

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
    badge.className = 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer bg-lime-400/15 text-lime-300 border-lime-400/40 hover:bg-lime-400/25';
    dot.className = 'w-2 h-2 rounded-full bg-lime-400 animate-pulse';
    label.textContent = `Gemini Live (${aiConfig.model || 'gemini-2.5-flash'})`;
  } else {
    badge.className = 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer bg-orange-500/15 text-orange-300 border-orange-500/40 hover:bg-orange-500/25';
    dot.className = 'w-2 h-2 rounded-full bg-orange-400';
    label.textContent = 'Smart Demo Mode';
  }
}

function renderLanguageUI() {
  const t = UI_TEXT[currentLang];
  document.getElementById('chat-status-text').textContent = t.status;
  document.getElementById('quick-prompts-label').textContent = t.quickLabel;
  document.getElementById('chat-input').placeholder = t.placeholder;

  document.querySelectorAll('.lang-btn').forEach(btn => {
    const active = btn.dataset.lang === currentLang;
    btn.className = active
      ? 'lang-btn px-2.5 py-1 text-[11px] font-bold rounded-lg transition cursor-pointer bg-lime-400 text-slate-950'
      : 'lang-btn px-2.5 py-1 text-[11px] font-bold rounded-lg transition cursor-pointer text-slate-300 hover:text-white';
  });

  const container = document.getElementById('quick-prompts');
  container.innerHTML = '';

  if (demoPendingBooking.active && !aiConfig.apiKey.trim()) {
    let helpers = [];
    if (!demoPendingBooking.visitType) {
      helpers = ['Free Trial Pass', 'Personal Training Demo', 'Gym Tour & Membership'];
    } else if (!demoPendingBooking.fitnessGoal) {
      helpers = ['Weight Loss', 'Muscle Gain', 'General Fitness', 'Strength'];
    } else if (!demoPendingBooking.fatPercentage) {
      helpers = ['Under 15%', '15–22%', '22%+', 'Free BCA Scan'];
    } else if (!demoPendingBooking.slot) {
      helpers = ['Tomorrow 7:00 AM (Morning)', 'Tomorrow 6:30 PM (Evening)'];
    }

    helpers.forEach(label => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'quick-chip text-xs bg-orange-500/20 hover:bg-orange-500/30 text-orange-200 border border-orange-500/50 px-2.5 py-1.5 rounded-xl transition cursor-pointer font-semibold';
      chip.textContent = label;
      chip.addEventListener('click', () => handleUserMessage(label));
      container.appendChild(chip);
    });
  }

  QUICK_REPLIES[currentLang].forEach(label => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'quick-chip text-xs bg-slate-800 hover:bg-slate-700 text-lime-300 border border-slate-700 px-2.5 py-1.5 rounded-xl transition cursor-pointer font-semibold';
    chip.textContent = label;
    chip.addEventListener('click', () => handleUserMessage(label));
    container.appendChild(chip);
  });
}

function renderGymHeaders() {
  const initials = gymInfo.gymName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || 'TF';

  const feeNum = Number(gymInfo.trialFee);
  const feeText = Number.isFinite(feeNum) && feeNum === 0
    ? '₹0 (1-Day Free Trial)'
    : `₹${(Number.isFinite(feeNum) ? feeNum : 0).toLocaleString('en-IN')}`;

  document.getElementById('nav-gym-name').textContent = gymInfo.gymName;
  document.getElementById('chat-gym-name').textContent = gymInfo.gymName;
  document.getElementById('chat-coach-name').textContent = `Owner: ${gymInfo.ownerName}`;
  document.getElementById('chat-avatar-initials').textContent = initials;
  document.getElementById('dash-gym-meta').textContent = `Owner: ${gymInfo.ownerName} • ${gymInfo.location} • ${gymInfo.timings}`;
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
      ? 'max-w-[85%] bg-lime-400 text-slate-950 font-medium rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm shadow-sm leading-relaxed whitespace-pre-wrap'
      : 'max-w-[88%] bg-slate-800 text-slate-100 border border-slate-700 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm shadow-sm leading-relaxed whitespace-pre-wrap';

    bubble.textContent = msg.text;
    wrapper.appendChild(bubble);

    if (msg.bookingCard) {
      const card = document.createElement('div');
      card.className = 'mt-2 max-w-[90%] w-full bg-slate-900 border border-lime-400/50 rounded-2xl p-3.5 shadow-md';
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <div class="flex items-center gap-2 text-lime-300 font-bold text-xs">
            <span class="w-5 h-5 rounded-full bg-lime-400 text-slate-950 flex items-center justify-center shrink-0">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
              </svg>
            </span>
            Booking Confirmed
          </div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-orange-300 bg-orange-500/20 border border-orange-500/40 px-2 py-0.5 rounded-full">Synced to ${escapeHTML(gymInfo.ownerName)}</span>
        </div>
        <div class="grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-slate-200">
          <div><span class="text-slate-400 block text-[10px]">Full Name</span><span class="font-semibold text-white">${escapeHTML(msg.bookingCard.name)}</span></div>
          <div><span class="text-slate-400 block text-[10px]">Phone</span><span class="font-semibold font-mono text-white">${escapeHTML(msg.bookingCard.phone)}</span></div>
          <div><span class="text-slate-400 block text-[10px]">Visit Type</span><span class="font-semibold text-lime-300">${escapeHTML(msg.bookingCard.visitType)}</span></div>
          <div><span class="text-slate-400 block text-[10px]">Fitness Goal</span><span class="font-semibold text-orange-300">${escapeHTML(msg.bookingCard.fitnessGoal)}</span></div>
          <div><span class="text-slate-400 block text-[10px]">Body Fat %</span><span class="font-semibold text-cyan-300">${escapeHTML(msg.bookingCard.fatPercentage || 'Free BCA Scan')}</span></div>
          <div><span class="text-slate-400 block text-[10px]">Date &amp; Time Slot</span><span class="font-bold text-white">${escapeHTML(msg.bookingCard.slot)}</span></div>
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
      <div class="bg-slate-800 border border-slate-700 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1.5">
        <span class="w-2 h-2 bg-lime-400 rounded-full typing-dot"></span>
        <span class="w-2 h-2 bg-lime-400 rounded-full typing-dot"></span>
        <span class="w-2 h-2 bg-lime-400 rounded-full typing-dot"></span>
      </div>
    `;
    container.appendChild(typingWrapper);
  }

  container.scrollTop = container.scrollHeight;
}

function getFilteredLeads() {
  const q = searchQuery.trim().toLowerCase();
  return leads.filter(lead => {
    const matchesStatus = activeStatusFilter === 'All' || lead.status === activeStatusFilter;
    const matchesSearch = !q ||
      lead.name.toLowerCase().includes(q) ||
      lead.phone.toLowerCase().includes(q) ||
      lead.visitType.toLowerCase().includes(q) ||
      lead.fitnessGoal.toLowerCase().includes(q) ||
      (lead.fatPercentage || '').toLowerCase().includes(q) ||
      lead.slot.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });
}

function renderDashboard() {
  const totalLeads = leads.length;
  const freeTrials = leads.filter(l => l.visitType.toLowerCase().includes('trial')).length;
  const ptInquiries = leads.filter(l => l.visitType.toLowerCase().includes('personal') || l.visitType.toLowerCase().includes('pt')).length;
  const confirmedVisits = leads.filter(l => l.status === 'Confirmed').length;

  document.getElementById('kpi-total-leads').textContent = totalLeads;
  document.getElementById('kpi-free-trials').textContent = freeTrials;
  document.getElementById('kpi-pt-inquiries').textContent = ptInquiries;
  document.getElementById('kpi-confirmed-visits').textContent = confirmedVisits;
  document.getElementById('mobile-booking-badge').textContent = totalLeads;

  const filtered = getFilteredLeads();
  document.getElementById('bookings-count-label').textContent =
    filtered.length === totalLeads
      ? `${totalLeads} Lead${totalLeads === 1 ? '' : 's'}`
      : `${filtered.length} of ${totalLeads}`;

  const listEl = document.getElementById('bookings-list');
  listEl.innerHTML = '';

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="p-8 text-center text-slate-400 text-sm">
        ${totalLeads === 0
          ? 'No leads yet. Try booking a Free Trial Pass in the AI Reception chat!'
          : 'No leads match the current filter or search.'}
      </div>
    `;
    return;
  }

  const statuses = ['New', 'Confirmed', 'Joined'];

  filtered.forEach(lead => {
    const row = document.createElement('div');
    row.className = `p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${lead.isNew ? 'bg-lime-400/5' : 'hover:bg-slate-800/40'}`;

    const statusControlsHTML = statuses.map(statusName => {
      const active = lead.status === statusName;
      let cls = 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white';
      if (active && statusName === 'New') cls = 'bg-orange-500 text-white border-orange-400';
      if (active && statusName === 'Confirmed') cls = 'bg-lime-400 text-slate-950 border-lime-300';
      if (active && statusName === 'Joined') cls = 'bg-emerald-500 text-slate-950 border-emerald-400';

      return `
        <button
          type="button"
          data-action="set-status"
          data-status="${statusName}"
          data-id="${escapeHTML(lead.id)}"
          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${cls}"
        >${statusName}</button>
      `;
    }).join('');

    row.innerHTML = `
      <div class="min-w-0 space-y-1.5">
        <div class="flex items-center flex-wrap gap-2">
          <span class="font-bold text-sm text-white">${escapeHTML(lead.name)}</span>
          ${lead.isNew ? '<span class="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide rounded-full bg-lime-400 text-slate-950 animate-pulse">Just booked</span>' : ''}
          <span class="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-slate-800 text-slate-300 border border-slate-700">${escapeHTML(lead.source || 'AI Reception')}</span>
          <span class="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">Fat %: ${escapeHTML(lead.fatPercentage || 'Free BCA Scan')}</span>
        </div>
        <div class="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-300">
          <span class="font-semibold text-lime-300">${escapeHTML(lead.visitType)}</span>
          <span class="text-slate-600">•</span>
          <span class="font-semibold text-orange-300">${escapeHTML(lead.fitnessGoal)}</span>
          <span class="text-slate-600">•</span>
          <span class="text-slate-200">${escapeHTML(lead.slot)}</span>
          <span class="text-slate-600">•</span>
          <span class="font-mono text-slate-400">${escapeHTML(lead.phone)}</span>
        </div>
      </div>

      <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
        <div class="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800" role="group" aria-label="Lead status">
          ${statusControlsHTML}
        </div>
        <button
          type="button"
          data-action="delete-lead"
          data-id="${escapeHTML(lead.id)}"
          class="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition cursor-pointer"
          title="Delete lead"
          aria-label="Delete lead"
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
      text: cleanText || `Your booking at ${gymInfo.gymName} is confirmed!`,
      timestamp: formatTimeNow(),
      bookingCard: bookingData || null
    };
    chatHistory.push(aiMsg);

    if (bookingData) {
      leads.forEach(l => { l.isNew = false; });

      const newLead = {
        id: 'lead-' + Date.now(),
        name: bookingData.name,
        phone: bookingData.phone,
        visitType: bookingData.visitType,
        fitnessGoal: bookingData.fitnessGoal,
        fatPercentage: bookingData.fatPercentage || 'Free BCA Scan',
        slot: bookingData.slot,
        source: useGemini ? 'Gemini AI' : 'AI Reception',
        status: 'New',
        isNew: true
      };
      leads.unshift(newLead);
      renderDashboard();
      showToast('New Lead Captured!', `${newLead.name} • ${newLead.visitType}`);
    }
  } catch (err) {
    chatHistory.push({
      role: 'model',
      text: `Could not reach Gemini API (${err.message}). Check your API key in Customize Studio, or clear it to use Smart Demo Mode.`,
      timestamp: formatTimeNow()
    });
    showToast('AI Connection Error', err.message, 'error');
  } finally {
    isWaitingForAI = false;
    saveState();
    renderLanguageUI();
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

function exportLeadsCSV() {
  const rows = getFilteredLeads();
  if (rows.length === 0) {
    showToast('Nothing to Export', 'No leads match the current view.', 'error');
    return;
  }

  const headers = ['ID', 'Name', 'Phone', 'VisitType', 'FitnessGoal', 'BodyFatPercent', 'DateAndTimeSlot', 'Status', 'Source'];
  const csvLines = [
    headers.join(','),
    ...rows.map(l => [
      l.id,
      l.name,
      l.phone,
      l.visitType,
      l.fitnessGoal,
      l.fatPercentage || 'Free BCA Scan',
      l.slot,
      l.status,
      l.source
    ].map(escapeCSVField).join(','))
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tiger-fitness-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast('CSV Exported', `Downloaded ${rows.length} lead${rows.length === 1 ? '' : 's'}.`);
}

// =============================================================================
// 6. CUSTOMIZE STUDIO FORM (Shared between Mobile Tab & Desktop Modal)
// =============================================================================
function mountCustomizeForm(targetElement, isMobile = false) {
  const template = document.getElementById('customize-form-template');
  targetElement.innerHTML = '';
  targetElement.appendChild(template.content.cloneNode(true));

  const form = targetElement.querySelector('#gym-settings-form');
  form.elements.gymName.value = gymInfo.gymName;
  form.elements.ownerName.value = gymInfo.ownerName;
  form.elements.location.value = gymInfo.location;
  form.elements.trialFee.value = gymInfo.trialFee;
  form.elements.timings.value = gymInfo.timings;
  form.elements.facilities.value = gymInfo.facilities;
  form.elements.plansText.value = gymInfo.plansText;
  form.elements.geminiApiKey.value = aiConfig.apiKey || '';
  form.elements.geminiModel.value = aiConfig.model || 'gemini-2.5-flash';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const parsedFee = Number(form.elements.trialFee.value);
    gymInfo = {
      gymName: form.elements.gymName.value.trim() || DEFAULT_GYM.gymName,
      ownerName: form.elements.ownerName.value.trim() || DEFAULT_GYM.ownerName,
      location: form.elements.location.value.trim() || DEFAULT_GYM.location,
      trialFee: Number.isFinite(parsedFee) && parsedFee >= 0 ? parsedFee : 0,
      timings: form.elements.timings.value.trim() || DEFAULT_GYM.timings,
      facilities: form.elements.facilities.value.trim() || DEFAULT_GYM.facilities,
      plansText: form.elements.plansText.value.trim() || DEFAULT_GYM.plansText
    };
    aiConfig = {
      apiKey: form.elements.geminiApiKey.value.trim(),
      model: form.elements.geminiModel.value
    };

    saveState();
    renderGymHeaders();
    renderLanguageUI();
    closeDesktopModal();
    if (isMobile) {
      switchMobileTab('chat');
    }
    showToast(
      'Studio Settings Updated',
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

document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const nextLang = btn.dataset.lang;
    if (nextLang === currentLang) return;
    currentLang = nextLang;

    if (chatHistory.length === 1 && chatHistory[0].isWelcome) {
      chatHistory = [getInitialWelcomeMessage(gymInfo, currentLang)];
    }

    saveState();
    renderLanguageUI();
    renderChat();
    showToast(
      currentLang === 'te' ? 'భాష మార్చబడింది: తెలుగు' : 'Language Switched: English',
      currentLang === 'te' ? 'AI రిసెప్షన్ ఇప్పుడు తెలుగులో సహాయం చేస్తుంది.' : 'AI Reception is now set to English.'
    );
  });
});

document.getElementById('bookings-list').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === 'set-status') {
    const lead = leads.find(l => l.id === id);
    const nextStatus = btn.dataset.status;
    if (lead && nextStatus) {
      lead.status = nextStatus;
      lead.isNew = false;
      saveState();
      renderDashboard();
      showToast('Lead Status Updated', `${lead.name} → ${nextStatus}`);
    }
  } else if (action === 'delete-lead') {
    leads = leads.filter(l => l.id !== id);
    saveState();
    renderDashboard();
    showToast('Lead Removed', 'Owner dashboard updated.');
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
      ? 'filter-pill px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer bg-lime-400 text-slate-950'
      : 'filter-pill px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700';
  });

  renderDashboard();
});

document.getElementById('export-csv-btn').addEventListener('click', exportLeadsCSV);

// Mobile Tab Switcher
const mobileTabs = document.querySelectorAll('.mobile-tab-btn');
const panelChat = document.getElementById('panel-chat');
const panelDashboard = document.getElementById('panel-dashboard');
const panelCustomize = document.getElementById('panel-customize');

function switchMobileTab(target) {
  mobileTabs.forEach(t => {
    const active = t.dataset.tab === target;
    t.classList.toggle('bg-lime-400', active);
    t.classList.toggle('text-slate-950', active);
    t.classList.toggle('shadow-sm', active);
    t.classList.toggle('text-slate-300', !active);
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
  leads = JSON.parse(JSON.stringify(DEFAULT_LEADS));
  chatHistory = [getInitialWelcomeMessage(gymInfo, currentLang)];
  demoPendingBooking = {
    active: false,
    name: '',
    phone: '',
    visitType: '',
    fitnessGoal: '',
    fatPercentage: '',
    slot: ''
  };
  activeStatusFilter = 'All';
  searchQuery = '';
  document.getElementById('booking-search').value = '';
  document.querySelectorAll('.filter-pill').forEach(btn => {
    const isAll = btn.dataset.filter === 'All';
    btn.className = isAll
      ? 'filter-pill px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer bg-lime-400 text-slate-950'
      : 'filter-pill px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700';
  });

  saveState();
  renderGymHeaders();
  renderLanguageUI();
  renderChat();
  renderDashboard();
  showToast('Demo Reset', `Restored default ${DEFAULT_GYM.gymName} data.`);
});

// =============================================================================
// 8. INITIALIZE APP
// =============================================================================
renderGymHeaders();
renderLanguageUI();
renderChat();
renderDashboard();
