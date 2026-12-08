// Max Prompt: the host's lines and his drawn portrait.
// An original character: silver hair, sharp navy suit, teal tie.
const LINES = {
  intro: [
    "ערב טוב לכל הצופים בבית! הלילה, מקום אחד ב-Advanced Fullstack מחכה למישהו. אולי לך?",
    "ברוכים הבאים לשידור החי. 15 שאלות, שתי שמירות ב-Git, ומקום אחד בסמסטר הבא.",
  ],
  question: [
    "קחו את הזמן… או שלא.",
    "שאלה מעניינת. אני כבר יודע את התשובה. ואתם?",
    "הקהל עוצר את הנשימה.",
    "את השאלה הזו פספסו גם מפתחים בכירים.",
  ],
  previously: [
    "בפרקים הקודמים: {N} שאלות, אפס קריסות. בואו נראה כמה זה יחזיק.",
    "עד עכשיו: {N} תשובות נכונות ברצף. הקהל כבר מתחיל להאמין.",
  ],
  hard: [
    "מכאן זה כבר פרודקשן. אין staging, אין רשת ביטחון.",
    "שימו לב: השאלות מכאן כבר לא סולחות.",
  ],
  lockIn: ["Lock it in?", "זו התשובה הסופית שלך?"],
  correct: ["נכון! הקהל משתגע.", "בדיוק. אפילו אני קצת מתרשם.", "ה-build עבר. ממשיכים."],
  safe: ["💾 נשמר ב-Git. את הנקודות האלה אף אחד כבר לא ייקח."],
  lowTime: ["חמש שניות…", "הטיימר לא מחכה לאף אחד."],
  crash: ["…deprecated.", "אוי. אוי אוי אוי.", "גם הטובים ביותר קורסים. אולי לא ככה, אבל בכל זאת."],
  timeout: ["הזמן נגמר. ה-Promise נשאר pending לנצח."],
  walk: [
    "החלטה של מפתח בכיר: לדעת מתי לעשות commit וללכת הביתה.",
    "לפעמים הקוד הכי טוב הוא זה שלא כתבת.",
  ],
  win: ["אין באגים. אין חרטות. הסמסטר הבא כבר מחכה לך, Fullstucktionaire."],
  seniorDev: [
    "אני די בטוח שזה {X}. אבל הייתי בטוח גם שה-deploy של אתמול יעבור.",
    "ברור ש-{X}. למה מפריעים לי באמצע ה-standup?",
    "בדקתי ב-Stack Overflow. כתוב שם {X}. כנראה.",
  ],
  poll: ["שאלנו את הכיתה. {N} מתמודדים כבר ענו על השאלה הזו, והנה מה שהם בחרו."],
  pollEmpty: ["הכיתה עוד לא ראתה את השאלה הזו. גלגל ההצלה נשאר אצלך."],
};

export function line(kind, vars = {}, rand = Math.random) {
  const options = LINES[kind];
  let text = options[Math.floor(rand() * options.length)];
  for (const [key, value] of Object.entries(vars)) {
    text = text.replaceAll(`{${key}}`, value);
  }
  return text;
}

// One drawing, six expressions. CSS shows the group that matches the element's data-mood:
// smug · nervous · impressed · deadpan · devastated · ecstatic
export const MAX_SVG = `
<svg class="max" viewBox="0 0 120 120" role="img" aria-label="Max Prompt, the host">
  <circle class="max-halo" cx="60" cy="62" r="56"/>
  <g class="max-body">
    <path d="M10 120 C14 96 34 88 60 88 C86 88 106 96 110 120 Z" fill="#1d2656"/>
    <path d="M48 88 L60 112 L72 88 Z" fill="#f2f4ff"/>
    <path d="M56 88 L64 88 L63 93 L57 93 Z" fill="#12b8a8"/>
    <path d="M57 93 L63 93 L65 109 L60 115 L55 109 Z" fill="#19e3d0"/>
    <path d="M48 88 L60 112 L44 106 L39 93 Z" fill="#131a3e"/>
    <path d="M72 88 L60 112 L76 106 L81 93 Z" fill="#131a3e"/>
    <circle cx="45" cy="97" r="1.6" fill="#0a0d1f"/>
  </g>
  <g class="max-head">
    <rect x="52" y="74" width="16" height="16" rx="4" fill="#d9a383"/>
    <ellipse cx="36" cy="58" rx="5" ry="8" fill="#e8b38f"/>
    <ellipse cx="84" cy="58" rx="5" ry="8" fill="#e8b38f"/>
    <ellipse cx="60" cy="56" rx="24" ry="28" fill="#f0c19c"/>
    <path d="M35 54 C32 30 46 21 61 21 C77 21 89 31 85 54 C83 43 77 37 67 36 C58 35 49 39 42 37 C38 41 36 47 35 54 Z" fill="#d7dbe6"/>
    <path d="M44 30 C54 24 70 24 80 32" stroke="#fff" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
    <path d="M60 56 C58 62 58 64 61 65" stroke="#c98f6e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </g>
  <g class="max-face" stroke="#2a1d1a" stroke-width="2" stroke-linecap="round" fill="none">
    <g class="mood m-smug">
      <path d="M44 46 Q50 41 56 45"/><path d="M64 47 L76 46"/>
      <g class="blink" fill="#1a1a2e" stroke="none"><circle cx="50" cy="54" r="2.6"/><circle cx="70" cy="54" r="2.6"/></g>
      <path d="M52 70 Q60 73 69 66"/>
    </g>
    <g class="mood m-nervous">
      <path d="M44 47 L55 43"/><path d="M65 43 L76 47"/>
      <g class="blink" fill="#1a1a2e" stroke="none"><circle cx="50" cy="54" r="2.2"/><circle cx="70" cy="54" r="2.2"/></g>
      <path d="M51 71 Q54 68 57 71 Q60 74 63 71 Q66 68 69 71"/>
      <path class="sweat" d="M87 36 C87 36 82 43 82 46 A5 5 0 0 0 92 46 C92 43 87 36 87 36 Z" fill="#8fd8ff" stroke="none"/>
    </g>
    <g class="mood m-impressed">
      <path d="M44 43 Q50 38 56 43"/><path d="M64 43 Q70 38 76 43"/>
      <circle cx="50" cy="54" r="4.2" fill="#fff" stroke-width="1"/><circle cx="70" cy="54" r="4.2" fill="#fff" stroke-width="1"/>
      <circle cx="50" cy="54" r="2" fill="#1a1a2e" stroke="none"/><circle cx="70" cy="54" r="2" fill="#1a1a2e" stroke="none"/>
      <ellipse cx="60" cy="72" rx="4" ry="5" fill="#6b2d2d" stroke="none"/>
    </g>
    <g class="mood m-deadpan">
      <path d="M44 47 L56 47"/><path d="M64 47 L76 47"/>
      <circle cx="50" cy="55" r="2.4" fill="#1a1a2e" stroke="none"/><circle cx="70" cy="55" r="2.4" fill="#1a1a2e" stroke="none"/>
      <path d="M45 53 L55 53"/><path d="M65 53 L75 53"/>
      <path d="M52 71 L68 71"/>
    </g>
    <g class="mood m-devastated">
      <path d="M43 48 Q50 44 56 41"/><path d="M64 41 Q70 44 77 48"/>
      <path d="M46 54 Q50 57 54 54"/><path d="M66 54 Q70 57 74 54"/>
      <path class="tear" d="M49 59 C49 59 46 63 46 65 A3 3 0 0 0 52 65 C52 63 49 59 49 59 Z" fill="#8fd8ff" stroke="none"/>
      <path d="M51 74 Q60 66 69 74"/>
    </g>
    <g class="mood m-ecstatic">
      <path d="M43 42 Q50 36 56 41"/><path d="M64 41 Q70 36 77 42"/>
      <path d="M46 55 Q50 49 54 55"/><path d="M66 55 Q70 49 74 55"/>
      <path d="M49 66 Q60 82 71 66 Z" fill="#6b2d2d"/>
      <path d="M51 67 L69 67 L68 70 L52 70 Z" fill="#fff" stroke="none"/>
      <g class="sparkles" fill="#ffd166" stroke="none">
        <path d="M18 28 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z"/>
        <path d="M100 22 l1.5 4.5 4.5 1.5 -4.5 1.5 -1.5 4.5 -1.5 -4.5 -4.5 -1.5 4.5 -1.5 Z"/>
      </g>
    </g>
  </g>
</svg>`;
