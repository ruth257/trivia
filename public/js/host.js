// Max Prompt: the host's lines and expressions.
// The portrait arrives in milestone 5. Until then, an emoji shows the mood.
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
  lockIn: ["Lock it in?", "תשובה סופית? Lock it in?"],
  correct: ["נכון! הקהל משתגע.", "בדיוק. אפילו אני קצת מתרשם.", "ה-build עבר. ממשיכים."],
  safe: ["💾 נשמר ב-Git. את הנקודות האלה אף אחד כבר לא ייקח."],
  lowTime: ["חמש שניות…", "הטיימר לא מחכה לאף אחד."],
  crash: ["…deprecated.", "אוי. אוי אוי אוי.", "גם הטובים ביותר קורסים. אולי לא ככה, אבל בכל זאת."],
  timeout: ["הזמן נגמר. ה-Promise נשאר pending לנצח."],
  walk: [
    "החלטה של מפתח בכיר: לדעת מתי לעשות commit וללכת הביתה.",
    "לפעמים הקוד הכי טוב הוא זה שלא כתבת.",
  ],
  win: ["אין באגים. אין חרטות. ברוכים הבאים למועדון ה-Fullstucktionaires, הסמסטר הבא כבר מחכה."],
  seniorDev: [
    "אני די בטוח שזה {X}. אבל הייתי בטוח גם שה-deploy של אתמול יעבור.",
    "ברור ש-{X}. למה מפריעים לי באמצע ה-standup?",
    "בדקתי ב-Stack Overflow. כתוב שם {X}. כנראה.",
  ],
  poll: ["שאלנו את הכיתה. {N} מתמודדים כבר ענו על השאלה הזו, והנה מה שהם בחרו."],
  pollEmpty: ["הכיתה עוד לא ראתה את השאלה הזו. גלגל ההצלה נשאר אצלך."],
};

const FACES = {
  smug: "😏",
  nervous: "😬",
  impressed: "😮",
  deadpan: "😐",
  devastated: "😩",
  ecstatic: "🤩",
};

export function line(kind, vars = {}, rand = Math.random) {
  const options = LINES[kind];
  let text = options[Math.floor(rand() * options.length)];
  for (const [key, value] of Object.entries(vars)) {
    text = text.replaceAll(`{${key}}`, value);
  }
  return text;
}

export const face = (mood) => FACES[mood] ?? FACES.smug;
