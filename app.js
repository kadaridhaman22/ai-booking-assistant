// =============================================================================
// 1. LOCKED STUDIO IDENTITY & STATE MANAGEMENT (Non-Editable Public Demo)
// =============================================================================
const STORAGE_KEYS = {
  LEADS: 'tiger_fitness_classic_leads_v1',
  CHAT: 'tiger_fitness_classic_chat_v1',
  LANG: 'tiger_fitness_classic_lang_v1',
  DEMO_PENDING: 'tiger_fitness_classic_pending_v1'
};

const LOCKED_GYM = Object.freeze({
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
});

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

const BUILTIN_BEGINNER_TRAINING = {
  en: {
    title: 'Tiger Fitness Built-In Beginner Training (4-Day Foundation)',
    subtitle: "Designed by Dhaman's coaching team for first-time gym members. Start light and track your Body Fat % every 4 weeks.",
    days: [
      {
        day: 'Day 1 • Upper Body Push',
        focus: 'Chest, Shoulders & Triceps',
        duration: '45 mins',
        exercises: [
          { name: 'Incline Push-Ups or Machine Chest Press', setsReps: '3 × 10–12', rest: '60s' },
          { name: 'Seated Dumbbell Shoulder Press', setsReps: '3 × 10', rest: '60s' },
          { name: 'Cable Tricep Pushdown', setsReps: '3 × 12', rest: '45s' },
          { name: 'Brisk Treadmill Walk', setsReps: '12 mins', rest: 'Cooldown' }
        ]
      },
      {
        day: 'Day 2 • Upper Body Pull',
        focus: 'Back, Posture & Biceps',
        duration: '45 mins',
        exercises: [
          { name: 'Lat Pulldown (Wide Grip)', setsReps: '3 × 10–12', rest: '60s' },
          { name: 'Seated Cable Row', setsReps: '3 × 10–12', rest: '60s' },
          { name: 'Dumbbell Bicep Curls', setsReps: '3 × 12', rest: '45s' },
          { name: 'Elliptical / Stationary Bike', setsReps: '12 mins', rest: 'Cooldown' }
        ]
      },
      {
        day: 'Day 3 • Lower Body & Core',
        focus: 'Legs, Glutes & Core Stability',
        duration: '45 mins',
        exercises: [
          { name: 'Bodyweight or Goblet Squat', setsReps: '3 × 12', rest: '75s' },
          { name: 'Leg Press Machine', setsReps: '3 × 12', rest: '60s' },
          { name: 'Lying Leg Curl', setsReps: '3 × 12', rest: '60s' },
          { name: 'Forearm Plank Hold', setsReps: '3 × 30s', rest: '45s' }
        ]
      },
      {
        day: 'Day 4 • Conditioning & Mobility',
        focus: 'Fat Burn, Stamina & Mobility',
        duration: '40 mins',
        exercises: [
          { name: 'Incline Treadmill Intervals', setsReps: '15 mins', rest: 'Steady' },
          { name: 'Rowing Machine or Battle Ropes', setsReps: '4 × 40s', rest: '40s' },
          { name: 'Kettlebell Deadlifts (Light)', setsReps: '3 × 12', rest: '60s' },
          { name: 'Full-Body Hip & Shoulder Stretch', setsReps: '8 mins', rest: 'Recovery' }
        ]
      }
    ],
    fatZones: [
      {
        zone: 'Under 15%',
        label: 'Lean / Athletic',
        guidance: 'Focus on progressive overload (Days 1–3) and clean protein intake to build lean muscle.',
        recommendedPlan: 'Monthly (₹1,500) + Strength Coaching'
      },
      {
        zone: '15–22%',
        label: 'Fit & Recomp Zone',
        guidance: 'Ideal for body recomposition: follow all 4 beginner days plus 8,000 daily steps.',
        recommendedPlan: 'Quarterly (₹4,000) + BCA Check-ins'
      },
      {
        zone: '22%+',
        label: 'Fat-Loss Focus',
        guidance: 'Combine low-impact incline cardio with full-body machines and guided PT nutrition habits.',
        recommendedPlan: 'Quarterly + PT Demo (Free BCA Scan)'
      }
    ]
  },
  te: {
    title: 'టైగర్ ఫిట్‌నెస్ బిగినర్ ట్రైనింగ్ (4-రోజుల ప్లాన్)',
    subtitle: 'ఓనర్ Dhaman & సర్టిఫైడ్ ట్రైనర్లు కొత్త సభ్యుల కోసం రూపొందించిన సురక్షితమైన ప్రోగ్రామ్.',
    days: [
      {
        day: 'రోజు 1 • అప్పర్ బాడీ పుష్',
        focus: 'ఛాతీ, భుజాలు & ట్రైసెప్స్',
        duration: '45 mins',
        exercises: [
          { name: 'Incline Push-Ups or Machine Chest Press', setsReps: '3 × 10–12', rest: '60s' },
          { name: 'Seated Dumbbell Shoulder Press', setsReps: '3 × 10', rest: '60s' },
          { name: 'Cable Tricep Pushdown', setsReps: '3 × 12', rest: '45s' },
          { name: 'Brisk Treadmill Walk', setsReps: '12 mins', rest: 'Cooldown' }
        ]
      },
      {
        day: 'రోజు 2 • అప్పర్ బాడీ పుల్',
        focus: 'వీపు & బైసెప్స్',
        duration: '45 mins',
        exercises: [
          { name: 'Lat Pulldown (Wide Grip)', setsReps: '3 × 10–12', rest: '60s' },
          { name: 'Seated Cable Row', setsReps: '3 × 10–12', rest: '60s' },
          { name: 'Dumbbell Bicep Curls', setsReps: '3 × 12', rest: '45s' },
          { name: 'Elliptical / Stationary Bike', setsReps: '12 mins', rest: 'Cooldown' }
        ]
      },
      {
        day: 'రోజు 3 • లెగ్స్ & కోర్',
        focus: 'కాళ్ళ బలం & కోర్ స్థిరత్వం',
        duration: '45 mins',
        exercises: [
          { name: 'Bodyweight or Goblet Squat', setsReps: '3 × 12', rest: '75s' },
          { name: 'Leg Press Machine', setsReps: '3 × 12', rest: '60s' },
          { name: 'Lying Leg Curl', setsReps: '3 × 12', rest: '60s' },
          { name: 'Forearm Plank Hold', setsReps: '3 × 30s', rest: '45s' }
        ]
      },
      {
        day: 'రోజు 4 • ఫ్యాట్ బర్న్ & కండిషనింగ్',
        focus: 'కొవ్వు తగ్గింపు & స్టామినా',
        duration: '40 mins',
        exercises: [
          { name: 'Incline Treadmill Intervals', setsReps: '15 mins', rest: 'Steady' },
          { name: 'Rowing Machine or Battle Ropes', setsReps: '4 × 40s', rest: '40s' },
          { name: 'Kettlebell Deadlifts (Light)', setsReps: '3 × 12', rest: '60s' },
          { name: 'Full-Body Hip & Shoulder Stretch', setsReps: '8 mins', rest: 'Recovery' }
        ]
      }
    ],
    fatZones: [
      {
        zone: 'Under 15%',
        label: 'లీన్ / అథ్లెటిక్',
        guidance: 'మజిల్ మాస్ పెంచడానికి ప్రోటీన్ ఎక్కువగా తీసుకోండి & వారానికి 4 రోజులు స్ట్రెంగ్త్ ట్రైనింగ్ చేయండి.',
        recommendedPlan: 'Monthly (₹1,500) + Strength Coaching'
      },
      {
        zone: '15–22%',
        label: 'ఫిట్ & రీకాంప్',
        guidance: 'బలం పెంచుతూనే ఫ్యాట్ తగ్గించడానికి 3 రోజుల వెయిట్ ట్రైనింగ్ + 1 రోజు కండిషనింగ్ ఉత్తమం.',
        recommendedPlan: 'Quarterly (₹4,000) + BCA Check-ins'
      },
      {
        zone: '22%+',
        label: 'ఫ్యాట్ లాస్ ఫోకస్',
        guidance: 'జాయింట్లపై భారం పడకుండా లో-ఇంపాక్ట్ కార్డియో + మెషిన్ స్ట్రెంగ్త్ ట్రైనింగ్ & PT గైడెన్స్ తీసుకోండి.',
        recommendedPlan: 'Quarterly + PT Demo (Free BCA Scan)'
      }
    ]
  }
};

const QUICK_REPLIES = {
  en: [
    'Book a Free Trial',
    'Personal Training Intro',
    'Membership Plans & Pricing',
    'Gym Timings & Facilities',
    'Beginner Training Plan'
  ],
  te: [
    'ఫ్రీ ట్రయల్ బుక్ చేయండి',
    'పర్సనల్ ట్రైనర్ వివరాలు',
    'మెంబర్‌షిప్ ప్లాన్స్ & ఫీజులు',
    'జిమ్ సమయాలు & సౌకర్యాలు',
    'బిగినర్ ట్రైనింగ్ ప్లాన్'
  ]
};

const UI_TEXT = {
  en: {
    status: 'Online 24/7 • EN & తెలుగు',
    quickLabel: 'Quick actions (tap to send):',
    placeholder: 'Ask about plans, beginner workouts, or book a trial...'
  },
  te: {
    status: 'ఆన్‌లైన్ 24/7 • తెలుగు & EN',
    quickLabel: 'త్వరిత ఎంపికలు (ట్యాప్ చేయండి):',
    placeholder: 'ప్లాన్స్, బిగినర్ ట్రైనింగ్ అడగండి లేదా ట్రయల్ బుక్ చేయండి...'
  }
};

function getInitialWelcomeMessage(gym, lang = 'en') {
  if (lang === 'te') {
    return {
      role: 'model',
      isWelcome: true,
      text: `నమస్తే! ${gym.gymName} (ఓనర్: ${gym.ownerName} • ${gym.location}) కు స్వాగతం. మెంబర్‌షిప్ ప్లాన్స్, బిగినర్ ట్రైనింగ్ ప్రోగ్రామ్, బాడీ ఫ్యాట్ % స్కాన్ వివరాలు అడగండి లేదా ఫ్రీ ట్రయల్ బుక్ చేసుకోండి!`,
      timestamp: formatTimeNow()
    };
  }
  return {
    role: 'model',
    isWelcome: true,
    text: `Welcome to ${gym.gymName} (Owner: ${gym.ownerName} • ${gym.location}). Ask about membership plans, our built-in 4-Day Beginner Training Program, free Body Fat % scan, or book a Free Trial Pass—మీరు తెలుగులో కూడా అడగవచ్చు!`,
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

let backendAvailable = false;
let desktopRightView = 'leads';
let selectedFatZone = '15–22%';
let gymInfo = Object.assign({}, LOCKED_GYM);
let leads = loadFromStorage(STORAGE_KEYS.LEADS, DEFAULT_LEADS);
let trainingProgram = BUILTIN_BEGINNER_TRAINING[currentLang];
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
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
    localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(chatHistory));
    localStorage.setItem(STORAGE_KEYS.LANG, JSON.stringify(currentLang));
    localStorage.setItem(STORAGE_KEYS.DEMO_PENDING, JSON.stringify(demoPendingBooking));
  } catch {
    // Ignore storage quota errors
  }
}

function formatTimeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// =============================================================================
// 2. JAVA SPRING BOOT READ/WRITE API (with Static GitHub Pages Fallback)
// =============================================================================
async function detectJavaBackend() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch('./api/health', { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return false;
    const data = await res.json();
    return data && data.status === 'UP';
  } catch {
    return false;
  }
}

async function syncFromJavaBackend() {
  if (!backendAvailable) return;
  const [gymRes, leadsRes, trainRes] = await Promise.all([
    fetch('./api/gym'),
    fetch('./api/leads'),
    fetch(`./api/training/beginner?lang=${encodeURIComponent(currentLang)}`)
  ]);
  if (gymRes.ok) gymInfo = await gymRes.json();
  if (leadsRes.ok) leads = await leadsRes.json();
  if (trainRes.ok) trainingProgram = await trainRes.json();
}

function shouldReplyInTelugu(text) {
  if (/[\u0C00-\u0C7F]/.test(text)) return true;
  if (/\b(entha|enta|ekkada|cheppandi|book chey|naku|kavalsindi|samayalu|feesu)\b/i.test(text)) return true;
  return currentLang === 'te';
}

function extractBookingEntities(text) {
  const found = {};
  const lower = text.toLowerCase();

  const phoneMatch = text.replace(/[\s-]/g, '').match(/(?:\+?91)?([6-9]\d{9})/);
  if (phoneMatch) found.phone = phoneMatch[1];

  if (lower.includes('personal training') || lower.includes('pt demo') || /\bpt\b/.test(lower) || text.includes('పర్సనల్ ట్రైనర్')) {
    found.visitType = 'Personal Training Demo';
  } else if (lower.includes('tour') || lower.includes('membership') || text.includes('మెంబర్‌షిప్')) {
    found.visitType = 'Gym Tour & Membership';
  } else if (lower.includes('trial') || text.includes('ట్రయల్')) {
    found.visitType = 'Free Trial Pass';
  }

  if (lower.includes('weight loss') || lower.includes('fat loss') || lower.includes('slim') || text.includes('బరువు తగ్గ')) {
    found.fitnessGoal = 'Weight Loss';
  } else if (lower.includes('muscle') || lower.includes('bulk') || text.includes('మజిల్')) {
    found.fitnessGoal = 'Muscle Gain';
  } else if (lower.includes('strength') || lower.includes('power') || text.includes('స్ట్రెంగ్త్')) {
    found.fitnessGoal = 'Strength';
  } else if (lower.includes('general fitness') || lower.includes('fitness') || text.includes('ఫిట్‌నెస్')) {
    found.fitnessGoal = 'General Fitness';
  }

  const fatRangeMatch = text.match(/\b(under\s*\d{1,2}\s*%|\d{1,2}\s*[-–]\s*\d{1,2}\s*%|\d{1,2}(?:\.\d)?\s*%\+?)/i);
  if (fatRangeMatch) {
    found.fatPercentage = fatRangeMatch[1].replace(/\s+/g, '');
  } else if (/\b(?:fat|bf|body\s*fat)\s*(?:is|:|=)?\s*(\d{1,2}(?:\.\d)?)\b/i.test(text)) {
    const m = text.match(/\b(?:fat|bf|body\s*fat)\s*(?:is|:|=)?\s*(\d{1,2}(?:\.\d)?)\b/i);
    if (m) found.fatPercentage = `${m[1]}%`;
  } else if (lower.includes('bca') || lower.includes('not sure') || lower.includes('free scan') || text.includes('తెలియదు')) {
    found.fatPercentage = 'Free BCA Scan';
  }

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

  const namePattern = text.match(/(?:my name is|i am|i'm|name[:\s]+|for)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+){0,2})/i);
  if (namePattern) {
    const candidate = namePattern[1].trim();
    if (!/\b(free|trial|pass|demo|tour|tomorrow|today|morning|evening)\b/i.test(candidate)) {
      found.name = candidate;
    }
  }
  if (!found.name && demoPendingBooking.active && !demoPendingBooking.name) {
    let cleaned = text
      .replace(/(?:\+?91)?[\s-]*[6-9]\d{9}/g, '')
      .replace(slotMatch ? slotMatch[0] : '', '')
      .replace(fatRangeMatch ? fatRangeMatch[0] : '', '')
      .replace(/\b\d+\b/g, '')
      .replace(/\b(book|free|trial|pass|personal|training|demo|gym|tour|membership|weight|loss|muscle|gain|general|fitness|strength|morning|evening|afternoon|tomorrow|today|slot|fat|percentage|body|bca|scan|not|sure|under|for|at|on|my|phone|number|name|is|a)\b/gi, '')
      .replace(/[,.\-%+]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned.length >= 2 && cleaned.length <= 36 && /^[a-zA-Z\s]+$/.test(cleaned)) {
      found.name = cleaned.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    }
  }

  return found;
}

async function runStaticDemoEngine(userText) {
  await new Promise(res => setTimeout(res, 420));
  const lower = userText.toLowerCase();
  const isTe = shouldReplyInTelugu(userText);
  const entities = extractBookingEntities(userText);

  if (!demoPendingBooking.active && (lower.includes('beginner') || lower.includes('workout') || userText.includes('బిగినర్'))) {
    return isTe
      ? `${gymInfo.gymName} లో కొత్త సభ్యుల కోసం 4-రోజుల బిగినర్ ట్రైనింగ్ ప్రోగ్రామ్ (Upper Push, Pull, Legs & Conditioning + Body Fat % గైడ్) అందుబాటులో ఉంది. 'Training' ట్యాబ్‌లో చూడండి లేదా ఫ్రీ ట్రయల్ బుక్ చేయండి!`
      : `${gymInfo.gymName} includes a built-in 4-Day Beginner Training Program (Push, Pull, Legs & Core, Conditioning + Body Fat % Zone Guide). Open the Training tab to view every exercise or book a Free Trial Pass!`;
  }

  if (!demoPendingBooking.active && (lower.includes('plan') || lower.includes('price') || lower.includes('fee') || userText.includes('ప్లాన్స్') || userText.includes('ఫీజులు'))) {
    return isTe
      ? `${gymInfo.gymName} (ఓనర్: ${gymInfo.ownerName}) ప్లాన్స్:\n• Monthly: ₹1,500\n• Quarterly: ₹4,000\n• Half-Yearly: ₹7,500\n• Annual: ₹12,000\n• Personal Training Add-on: ₹5,000/నెల.\nఫ్రీ ట్రయల్ & బాడీ ఫ్యాట్ % స్కాన్ బుక్ చేయాలా?`
      : `${gymInfo.gymName} Membership Plans:\n• Monthly: ₹1,500\n• Quarterly: ₹4,000\n• Half-Yearly: ₹7,500\n• Annual: ₹12,000\n• Personal Training add-ons from ₹5,000/month.\nEvery trial includes a Free Body Fat % & BCA scan—want to book a Free Trial Pass?`;
  }

  if (!demoPendingBooking.active && (lower.includes('timing') || lower.includes('facilit') || lower.includes('open') || userText.includes('సమయాలు') || userText.includes('సౌకర్యాలు'))) {
    return isTe
      ? `${gymInfo.gymName} సమయాలు: ${gymInfo.timings}.\nసౌకర్యాలు: ${gymInfo.facilities}. ట్రయల్ బుక్ చేయాలా?`
      : `We're open ${gymInfo.timings} at ${gymInfo.location}.\nFacilities: ${gymInfo.facilities}. Ready to book a Free Trial?`;
  }

  if (!demoPendingBooking.active && (lower.includes('personal training') || lower.includes('pt intro') || userText.includes('పర్సనల్ ట్రైనర్'))) {
    return isTe
      ? `ఓనర్ ${gymInfo.ownerName} ఆధ్వర్యంలో 1-on-1 Personal Training (₹5,000/నెల నుండి) Weight Loss, Muscle Gain & Body Fat % తగ్గించడానికి ఉంది. PT Demo బుక్ చేయాలా?`
      : `Our 1-on-1 Personal Training under owner ${gymInfo.ownerName}'s team (from ₹5,000/month) targets Weight Loss, Muscle Gain, Strength, and Body Fat % tracking. Book a Personal Training Demo?`;
  }

  const wantsToBook =
    demoPendingBooking.active ||
    lower.includes('book') || lower.includes('trial') || lower.includes('schedule') ||
    lower.includes('visit') || lower.includes('join') ||
    userText.includes('బుక్') || userText.includes('ట్రయల్') ||
    Boolean(entities.phone);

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
    if (!demoPendingBooking.name) { missingEn.push('your Full Name'); missingTe.push('మీ పూర్తి పేరు'); }
    if (!demoPendingBooking.phone) { missingEn.push('your 10-digit Phone Number'); missingTe.push('10-అంకెల ఫోన్ నంబర్'); }
    if (!demoPendingBooking.visitType) { missingEn.push('Visit Type (Free Trial Pass / PT Demo / Gym Tour)'); missingTe.push('విజిట్ రకం'); }
    if (!demoPendingBooking.fitnessGoal) { missingEn.push('Fitness Goal (Weight Loss / Muscle Gain / General Fitness / Strength)'); missingTe.push('ఫిట్‌నెస్ గోల్'); }
    if (!demoPendingBooking.fatPercentage) { missingEn.push('estimated Body Fat % (or "Free BCA Scan")'); missingTe.push('మీ బాడీ ఫ్యాట్ % (లేదా "Free BCA Scan")'); }
    if (!demoPendingBooking.slot) { missingEn.push('Preferred Date & Time Slot (Morning / Evening)'); missingTe.push('సమయం (Morning / Evening)'); }

    if (missingEn.length > 0) {
      const captured = [
        demoPendingBooking.name,
        demoPendingBooking.visitType,
        demoPendingBooking.fitnessGoal,
        demoPendingBooking.fatPercentage ? `Fat: ${demoPendingBooking.fatPercentage}` : '',
        demoPendingBooking.slot
      ].filter(Boolean);
      const prefix = captured.length > 0 ? `Got it (${captured.join(' • ')})! ` : '';
      return isTe
        ? `${prefix}దయచేసి ${missingTe.slice(0, 2).join(' మరియు ')} చెప్పండి.`
        : `${prefix}Please share ${missingEn.slice(0, 2).join(' and ')}.`;
    }

    const confirmed = {
      name: demoPendingBooking.name,
      phone: demoPendingBooking.phone,
      visitType: demoPendingBooking.visitType,
      fitnessGoal: demoPendingBooking.fitnessGoal,
      fatPercentage: demoPendingBooking.fatPercentage,
      slot: demoPendingBooking.slot
    };
    demoPendingBooking = { active: false, name: '', phone: '', visitType: '', fitnessGoal: '', fatPercentage: '', slot: '' };

    const msg = isTe
      ? `కన్ఫర్మ్ అయింది ${confirmed.name}! ${confirmed.slot} కి మీ ${confirmed.visitType} (${confirmed.fitnessGoal} • Fat %: ${confirmed.fatPercentage}) బుక్ అయింది.`
      : `Confirmed for ${confirmed.name}! Your ${confirmed.visitType} (${confirmed.fitnessGoal} • Fat %: ${confirmed.fatPercentage}) is booked for ${confirmed.slot} at ${gymInfo.gymName}.`;
    return `${msg}\n[BOOKING_JSON]${JSON.stringify(confirmed)}[/BOOKING_JSON]`;
  }

  return isTe
    ? `${gymInfo.gymName} (ఓనర్: ${gymInfo.ownerName}) కు స్వాగతం! మెంబర్‌షిప్ ప్లాన్స్, బిగినర్ ట్రైనింగ్, బాడీ ఫ్యాట్ % స్కాన్ లేదా ఫ్రీ ట్రయల్ కోసం కింది బటన్లను ట్యాప్ చేయండి.`
    : `Welcome to ${gymInfo.gymName} (Owner: ${gymInfo.ownerName}). Tap any quick action below for Plans, Timings, Beginner Training Plan, or to Book a Free Trial.`;
}

function extractBookingFromReply(rawText) {
  const regex = /\[BOOKING_JSON\]([\s\S]*?)\[\/BOOKING_JSON\]/;
  const match = rawText.match(regex);
  const cleanText = rawText.replace(regex, '').trim();
  let bookingData = null;

  if (match && match[1]) {
    try {
      const parsed = JSON.parse(match[1].trim());
      if (parsed.name && parsed.phone && parsed.visitType && parsed.fitnessGoal && parsed.slot) {
        bookingData = { ...parsed, fatPercentage: parsed.fatPercentage || 'Free BCA Scan' };
      }
    } catch {
      bookingData = null;
    }
  }
  return { cleanText, bookingData };
}

// =============================================================================
// 3. CLASSIC UI RENDERING FUNCTIONS
// =============================================================================
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = String(str ?? '');
  return div.innerHTML;
}

function showToast(title, subtitle, variant = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const iconBg = variant === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-800';

  toast.className = 'pointer-events-auto bg-white text-zinc-900 px-4 py-3 rounded-xl shadow-md border border-stone-200 flex items-start gap-3 transition-all duration-300 transform translate-y-0 opacity-100';
  toast.innerHTML = `
    <div class="w-6 h-6 rounded-full ${iconBg} flex items-center justify-center shrink-0 mt-0.5">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="${variant === 'error' ? 'M6 18L18 6M6 6l12 12' : 'M5 13l4 4L19 7'}"/>
      </svg>
    </div>
    <div class="min-w-0">
      <p class="text-xs font-bold text-zinc-900">${escapeHTML(title)}</p>
      ${subtitle ? `<p class="text-[11px] text-stone-500 mt-0.5">${escapeHTML(subtitle)}</p>` : ''}
    </div>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function renderBackendBadge() {
  const badge = document.getElementById('backend-status-badge');
  const dot = document.getElementById('backend-status-dot');
  const label = document.getElementById('backend-status-label');

  if (backendAvailable) {
    badge.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border bg-emerald-50 text-emerald-800 border-emerald-200';
    dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-700';
    label.textContent = 'Java + H2 Connected';
  } else {
    badge.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border bg-stone-50 text-stone-700 border-stone-200';
    dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-700';
    label.textContent = 'Verified Demo';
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
      ? 'lang-btn px-2.5 py-1 text-[11px] font-semibold rounded-md transition cursor-pointer bg-white text-zinc-900'
      : 'lang-btn px-2.5 py-1 text-[11px] font-semibold rounded-md transition cursor-pointer text-stone-300 hover:text-white';
  });

  const container = document.getElementById('quick-prompts');
  container.innerHTML = '';

  const pendingActive = backendAvailable
    ? demoPendingBooking.active === 'true'
    : Boolean(demoPendingBooking.active);

  if (pendingActive) {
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
      chip.className = 'quick-chip text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition cursor-pointer font-semibold';
      chip.textContent = label;
      chip.addEventListener('click', () => handleUserMessage(label));
      container.appendChild(chip);
    });
  }

  QUICK_REPLIES[currentLang].forEach(label => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'quick-chip text-xs bg-stone-100 hover:bg-stone-200 text-zinc-800 border border-stone-200 px-2.5 py-1.5 rounded-lg transition cursor-pointer font-medium';
    chip.textContent = label;
    chip.addEventListener('click', () => handleUserMessage(label));
    container.appendChild(chip);
  });
}

function renderGymHeaders() {
  const feeNum = Number(gymInfo.trialFee);
  const feeText = Number.isFinite(feeNum) && feeNum === 0
    ? '₹0 (1-Day Free Trial)'
    : `₹${(Number.isFinite(feeNum) ? feeNum : 0).toLocaleString('en-IN')}`;

  document.getElementById('nav-gym-name').textContent = gymInfo.gymName;
  document.getElementById('chat-gym-name').textContent = gymInfo.gymName;
  document.getElementById('chat-coach-name').textContent = `Owner: ${gymInfo.ownerName}`;
  document.getElementById('chat-avatar-initials').textContent = 'TF';
  document.getElementById('dash-gym-meta').textContent = `Owner: ${gymInfo.ownerName} • ${gymInfo.location} • ${gymInfo.timings}`;
  document.getElementById('dash-trial-fee').textContent = feeText;
  renderBackendBadge();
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
      ? 'max-w-[85%] bg-zinc-900 text-white font-normal rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm shadow-sm leading-relaxed whitespace-pre-wrap'
      : 'max-w-[88%] bg-white text-zinc-800 border border-stone-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm shadow-sm leading-relaxed whitespace-pre-wrap';

    bubble.textContent = msg.text;
    wrapper.appendChild(bubble);

    if (msg.bookingCard) {
      const card = document.createElement('div');
      card.className = 'mt-2 max-w-[90%] w-full bg-white border border-emerald-200 rounded-2xl p-3.5 shadow-sm';
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-stone-100">
          <div class="flex items-center gap-2 text-emerald-900 font-bold text-xs">
            <span class="w-5 h-5 rounded-full bg-emerald-800 text-white flex items-center justify-center shrink-0">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
              </svg>
            </span>
            Booking Confirmed
          </div>
          <span class="text-[10px] font-semibold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">Synced to ${escapeHTML(gymInfo.ownerName)}</span>
        </div>
        <div class="grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-zinc-800">
          <div><span class="text-stone-400 block text-[10px]">Full Name</span><span class="font-semibold text-zinc-900">${escapeHTML(msg.bookingCard.name)}</span></div>
          <div><span class="text-stone-400 block text-[10px]">Phone</span><span class="font-semibold font-mono text-zinc-900">${escapeHTML(msg.bookingCard.phone)}</span></div>
          <div><span class="text-stone-400 block text-[10px]">Visit Type</span><span class="font-semibold text-emerald-800">${escapeHTML(msg.bookingCard.visitType)}</span></div>
          <div><span class="text-stone-400 block text-[10px]">Fitness Goal</span><span class="font-semibold text-zinc-900">${escapeHTML(msg.bookingCard.fitnessGoal)}</span></div>
          <div><span class="text-stone-400 block text-[10px]">Body Fat %</span><span class="font-semibold text-stone-700">${escapeHTML(msg.bookingCard.fatPercentage || 'Free BCA Scan')}</span></div>
          <div><span class="text-stone-400 block text-[10px]">Date &amp; Time Slot</span><span class="font-semibold text-zinc-900">${escapeHTML(msg.bookingCard.slot)}</span></div>
        </div>
      `;
      wrapper.appendChild(card);
    }

    const timeEl = document.createElement('span');
    timeEl.className = 'text-[10px] text-stone-400 mt-1 px-1';
    timeEl.textContent = msg.timestamp || '';
    wrapper.appendChild(timeEl);

    container.appendChild(wrapper);
  });

  if (isWaitingForAI) {
    const typingWrapper = document.createElement('div');
    typingWrapper.className = 'flex items-start';
    typingWrapper.innerHTML = `
      <div class="bg-white border border-stone-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1.5">
        <span class="w-2 h-2 bg-zinc-700 rounded-full typing-dot"></span>
        <span class="w-2 h-2 bg-zinc-700 rounded-full typing-dot"></span>
        <span class="w-2 h-2 bg-zinc-700 rounded-full typing-dot"></span>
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
      <div class="p-8 text-center text-stone-400 text-sm">
        ${totalLeads === 0
          ? 'No leads yet. Try booking a Free Trial Pass in the AI Reception chat!'
          : 'No leads match the current filter or search.'}
      </div>
    `;
    return;
  }

  const statuses = ['New', 'Confirmed', 'Joined'];

  filtered.forEach(lead => {
    const isNewFlag = Boolean(lead.isNew ?? lead.new);
    const row = document.createElement('div');
    row.className = `p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${isNewFlag ? 'bg-emerald-50/40' : 'hover:bg-stone-50'}`;

    const statusControlsHTML = statuses.map(statusName => {
      const active = lead.status === statusName;
      let cls = 'bg-white text-stone-500 border-stone-200 hover:text-zinc-900';
      if (active && statusName === 'New') cls = 'bg-amber-50 text-amber-800 border-amber-200';
      if (active && statusName === 'Confirmed') cls = 'bg-emerald-50 text-emerald-800 border-emerald-200';
      if (active && statusName === 'Joined') cls = 'bg-zinc-900 text-white border-zinc-900';

      return `
        <button
          type="button"
          data-action="set-status"
          data-status="${statusName}"
          data-id="${escapeHTML(lead.id)}"
          class="px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${cls}"
        >${statusName}</button>
      `;
    }).join('');

    row.innerHTML = `
      <div class="min-w-0 space-y-1.5">
        <div class="flex items-center flex-wrap gap-2">
          <span class="font-bold text-sm text-zinc-900">${escapeHTML(lead.name)}</span>
          ${isNewFlag ? '<span class="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-full bg-emerald-800 text-white">Just booked</span>' : ''}
          <span class="px-2 py-0.5 text-[10px] font-medium rounded-md bg-stone-100 text-stone-600 border border-stone-200">${escapeHTML(lead.source || 'AI Reception')}</span>
          <span class="px-2 py-0.5 text-[10px] font-medium rounded-md bg-stone-100 text-stone-700 border border-stone-200">Fat %: ${escapeHTML(lead.fatPercentage || 'Free BCA Scan')}</span>
        </div>
        <div class="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-stone-600">
          <span class="font-semibold text-emerald-800">${escapeHTML(lead.visitType)}</span>
          <span class="text-stone-300">•</span>
          <span class="font-medium text-zinc-700">${escapeHTML(lead.fitnessGoal)}</span>
          <span class="text-stone-300">•</span>
          <span class="text-zinc-700">${escapeHTML(lead.slot)}</span>
          <span class="text-stone-300">•</span>
          <span class="font-mono text-stone-500">${escapeHTML(lead.phone)}</span>
        </div>
      </div>

      <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
        <div class="flex items-center gap-1 bg-stone-50 p-1 rounded-lg border border-stone-200" role="group" aria-label="Lead status">
          ${statusControlsHTML}
        </div>
        <button
          type="button"
          data-action="delete-lead"
          data-id="${escapeHTML(lead.id)}"
          class="p-2 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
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

function renderBeginnerTraining() {
  const data = trainingProgram || BUILTIN_BEGINNER_TRAINING[currentLang];
  document.getElementById('training-title').textContent = data.title;
  document.getElementById('training-subtitle').textContent = data.subtitle;

  const zonesGrid = document.getElementById('fat-zones-grid');
  zonesGrid.innerHTML = '';

  (data.fatZones || []).forEach(z => {
    const active = selectedFatZone === z.zone;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = active
      ? 'text-left rounded-xl p-3.5 border transition cursor-pointer bg-emerald-50/70 border-emerald-700 shadow-sm'
      : 'text-left rounded-xl p-3.5 border transition cursor-pointer bg-stone-50 border-stone-200 hover:border-stone-400';

    card.innerHTML = `
      <div class="flex items-center justify-between gap-2 mb-1">
        <span class="text-xs font-bold ${active ? 'text-emerald-900' : 'text-zinc-900'}">${escapeHTML(z.zone)}</span>
        <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${active ? 'bg-emerald-800 text-white' : 'bg-white text-stone-600 border border-stone-200'}">${escapeHTML(z.label)}</span>
      </div>
      <p class="text-xs text-stone-600 leading-relaxed">${escapeHTML(z.guidance)}</p>
      <p class="text-[11px] font-semibold text-emerald-800 mt-2">Plan: ${escapeHTML(z.recommendedPlan)}</p>
    `;
    card.addEventListener('click', () => {
      selectedFatZone = z.zone;
      renderBeginnerTraining();
    });
    zonesGrid.appendChild(card);
  });

  const daysGrid = document.getElementById('training-days-grid');
  daysGrid.innerHTML = '';

  (data.days || []).forEach(dayObj => {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex flex-col gap-3';
    const exercisesHTML = (dayObj.exercises || []).map(ex => `
      <li class="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-stone-100 last:border-0">
        <span class="text-zinc-800 font-medium">${escapeHTML(ex.name)}</span>
        <span class="text-[11px] font-mono text-emerald-800 shrink-0">${escapeHTML(ex.setsReps)} • ${escapeHTML(ex.rest)}</span>
      </li>
    `).join('');

    card.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div>
          <h4 class="text-sm font-bold text-zinc-900 font-display">${escapeHTML(dayObj.day)}</h4>
          <p class="text-xs text-stone-500 font-medium">${escapeHTML(dayObj.focus)}</p>
        </div>
        <span class="text-[10px] font-semibold bg-stone-100 text-stone-700 border border-stone-200 px-2 py-1 rounded-lg shrink-0">${escapeHTML(dayObj.duration)}</span>
      </div>
      <ul class="space-y-0.5">${exercisesHTML}</ul>
    `;
    daysGrid.appendChild(card);
  });
}

// =============================================================================
// 4. CHAT SUBMISSION & CSV EXPORT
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
    if (backendAvailable) {
      const res = await fetch('./api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang: currentLang,
          history: chatHistory.map(m => ({ role: m.role, text: m.text })),
          pendingBooking: demoPendingBooking
        })
      });
      if (!res.ok) throw new Error(`Backend HTTP ${res.status}`);
      const data = await res.json();
      demoPendingBooking = data.pendingBooking || {};

      const booked = data.bookedLead || null;
      chatHistory.push({
        role: 'model',
        text: data.reply || `Your booking at ${gymInfo.gymName} is confirmed.`,
        timestamp: formatTimeNow(),
        bookingCard: booked
      });

      if (booked) {
        const leadsRes = await fetch('./api/leads');
        if (leadsRes.ok) leads = await leadsRes.json();
        renderDashboard();
        showToast('Lead Saved to H2 Database', `${booked.name} • ${booked.visitType}`);
      }
    } else {
      const rawReply = await runStaticDemoEngine(trimmed);
      const { cleanText, bookingData } = extractBookingFromReply(rawReply);

      chatHistory.push({
        role: 'model',
        text: cleanText || `Your booking at ${gymInfo.gymName} is confirmed.`,
        timestamp: formatTimeNow(),
        bookingCard: bookingData || null
      });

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
          source: 'AI Reception',
          status: 'New',
          isNew: true
        };
        leads.unshift(newLead);
        renderDashboard();
        showToast('New Lead Captured', `${newLead.name} • ${newLead.visitType}`);
      }
    }
  } catch (err) {
    chatHistory.push({
      role: 'model',
      text: `Connection error (${err.message}). Please try again.`,
      timestamp: formatTimeNow()
    });
    showToast('Connection Error', err.message, 'error');
  } finally {
    isWaitingForAI = false;
    saveState();
    renderLanguageUI();
    renderChat();
  }
}

function escapeCSVField(value) {
  const str = String(value ?? '');
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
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
      l.id, l.name, l.phone, l.visitType, l.fitnessGoal,
      l.fatPercentage || 'Free BCA Scan', l.slot, l.status, l.source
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
// 5. EVENT LISTENERS & NAVIGATION
// =============================================================================
document.getElementById('chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const val = input.value;
  input.value = '';
  handleUserMessage(val);
});

document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    const nextLang = btn.dataset.lang;
    if (nextLang === currentLang) return;
    currentLang = nextLang;

    if (chatHistory.length === 1 && chatHistory[0].isWelcome) {
      chatHistory = [getInitialWelcomeMessage(gymInfo, currentLang)];
    }

    if (backendAvailable) {
      const res = await fetch(`./api/training/beginner?lang=${encodeURIComponent(currentLang)}`);
      if (res.ok) trainingProgram = await res.json();
    } else {
      trainingProgram = BUILTIN_BEGINNER_TRAINING[currentLang];
    }

    saveState();
    renderLanguageUI();
    renderChat();
    renderBeginnerTraining();
    showToast(
      currentLang === 'te' ? 'భాష మార్చబడింది: తెలుగు' : 'Language Switched: English',
      currentLang === 'te' ? 'AI రిసెప్షన్ & ట్రైనింగ్ తెలుగులో ఉన్నాయి.' : 'AI Reception & Beginner Training set to English.'
    );
  });
});

document.getElementById('bookings-list').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === 'set-status') {
    const nextStatus = btn.dataset.status;
    if (backendAvailable) {
      const res = await fetch(`./api/leads/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        const listRes = await fetch('./api/leads');
        if (listRes.ok) leads = await listRes.json();
      }
    } else {
      const lead = leads.find(l => String(l.id) === String(id));
      if (lead) {
        lead.status = nextStatus;
        lead.isNew = false;
      }
    }
    saveState();
    renderDashboard();
    showToast('Lead Status Updated', `Status → ${nextStatus}`);
  } else if (action === 'delete-lead') {
    if (backendAvailable) {
      await fetch(`./api/leads/${encodeURIComponent(id)}`, { method: 'DELETE' });
      const listRes = await fetch('./api/leads');
      if (listRes.ok) leads = await listRes.json();
    } else {
      leads = leads.filter(l => String(l.id) !== String(id));
    }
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
      ? 'filter-pill px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer bg-zinc-900 text-white'
      : 'filter-pill px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer bg-white text-stone-600 border border-stone-200 hover:bg-stone-100';
  });
  renderDashboard();
});

document.getElementById('export-csv-btn').addEventListener('click', exportLeadsCSV);

document.getElementById('training-book-trial-btn').addEventListener('click', () => {
  if (window.innerWidth < 1024) switchMobileTab('chat');
  handleUserMessage(currentLang === 'te' ? 'ఫ్రీ ట్రయల్ బుక్ చేయండి' : 'Book a Free Trial');
});

// Desktop Right-Column Switcher (Leads vs Beginner Training)
const desktopLeadsBtn = document.getElementById('desktop-view-leads-btn');
const desktopTrainingBtn = document.getElementById('desktop-view-training-btn');
const panelDashboard = document.getElementById('panel-dashboard');
const panelTraining = document.getElementById('panel-training');
const panelChat = document.getElementById('panel-chat');

function switchDesktopRightView(view) {
  desktopRightView = view;
  const isLeads = view === 'leads';

  desktopLeadsBtn.className = isLeads
    ? 'desktop-right-tab py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer bg-zinc-900 text-white shadow-sm flex items-center justify-center gap-2'
    : 'desktop-right-tab py-2.5 px-4 rounded-xl text-xs font-semibold transition cursor-pointer text-stone-600 hover:text-zinc-900 flex items-center justify-center gap-2';

  desktopTrainingBtn.className = !isLeads
    ? 'desktop-right-tab py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer bg-zinc-900 text-white shadow-sm flex items-center justify-center gap-2'
    : 'desktop-right-tab py-2.5 px-4 rounded-xl text-xs font-semibold transition cursor-pointer text-stone-600 hover:text-zinc-900 flex items-center justify-center gap-2';

  panelDashboard.classList.toggle('lg:flex', isLeads);
  panelDashboard.classList.toggle('lg:hidden', !isLeads);
  panelTraining.classList.toggle('lg:flex', !isLeads);
  panelTraining.classList.toggle('lg:hidden', isLeads);
}

desktopLeadsBtn.addEventListener('click', () => switchDesktopRightView('leads'));
desktopTrainingBtn.addEventListener('click', () => switchDesktopRightView('training'));

// Mobile Tab Switcher (3 Clean Non-Editable Tabs)
const mobileTabs = document.querySelectorAll('.mobile-tab-btn');

function switchMobileTab(target) {
  mobileTabs.forEach(t => {
    const active = t.dataset.tab === target;
    t.classList.toggle('bg-white', active);
    t.classList.toggle('text-zinc-900', active);
    t.classList.toggle('shadow-sm', active);
    t.classList.toggle('text-stone-600', !active);
  });

  panelChat.classList.toggle('hidden', target !== 'chat');
  panelChat.classList.add('lg:flex');

  panelDashboard.classList.toggle('hidden', target !== 'dashboard');
  panelTraining.classList.toggle('hidden', target !== 'training');
  panelTraining.classList.toggle('flex', target === 'training');
}

mobileTabs.forEach(tab => {
  tab.addEventListener('click', () => switchMobileTab(tab.dataset.tab));
});

// Reset Chat / Demo button
document.getElementById('reset-demo-btn').addEventListener('click', async () => {
  if (backendAvailable) {
    await fetch('./api/demo/reset', { method: 'POST' });
    await syncFromJavaBackend();
  } else {
    gymInfo = Object.assign({}, LOCKED_GYM);
    leads = JSON.parse(JSON.stringify(DEFAULT_LEADS));
  }

  chatHistory = [getInitialWelcomeMessage(gymInfo, currentLang)];
  demoPendingBooking = { active: false, name: '', phone: '', visitType: '', fitnessGoal: '', fatPercentage: '', slot: '' };
  activeStatusFilter = 'All';
  searchQuery = '';
  document.getElementById('booking-search').value = '';
  document.querySelectorAll('.filter-pill').forEach(btn => {
    const isAll = btn.dataset.filter === 'All';
    btn.className = isAll
      ? 'filter-pill px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer bg-zinc-900 text-white'
      : 'filter-pill px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer bg-white text-stone-600 border border-stone-200 hover:bg-stone-100';
  });

  saveState();
  renderGymHeaders();
  renderLanguageUI();
  renderChat();
  renderDashboard();
  renderBeginnerTraining();
  showToast('Demo Reset', `Restored default ${gymInfo.gymName} session.`);
});

// =============================================================================
// 6. INITIALIZE APP
// =============================================================================
async function initApp() {
  switchDesktopRightView('leads');
  renderGymHeaders();
  renderLanguageUI();
  renderChat();
  renderDashboard();
  renderBeginnerTraining();

  backendAvailable = await detectJavaBackend();
  if (backendAvailable) {
    await syncFromJavaBackend();
    saveState();
    renderGymHeaders();
    renderLanguageUI();
    renderDashboard();
    renderBeginnerTraining();
  } else {
    renderBackendBadge();
  }
}

initApp();
