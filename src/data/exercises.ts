import type { EquipmentSetting, EquipmentType, Exercise, Muscle } from "@/lib/types";

type Row = [
  id: string,
  fa: string,
  en: string,
  muscle: Muscle,
  equipment: EquipmentType,
  compound: boolean,
  tips: string[],
  extra?: Pick<Exercise, "sub" | "timed">,
];

const rows: Row[] = [
  // سینه
  ["bench-press", "پرس سینه هالتر", "Barbell Bench Press", "chest", "barbell", true, ["کتف‌ها را به هم نزدیک و به نیمکت فشار بده.", "هالتر را آرام تا وسط سینه پایین بیاور.", "کف پاها محکم روی زمین بماند."]],
  ["incline-db-press", "پرس بالاسینه دمبل", "Incline Dumbbell Press", "chest", "dumbbell", true, ["نیمکت را روی شیب ۳۰ تا ۴۵ درجه بگذار.", "دمبل‌ها را تا کنار سینه پایین بیاور.", "بالا که می‌بری، آرنج‌ها را کامل قفل نکن."]],
  ["db-fly", "قفسه سینه دمبل", "Dumbbell Fly", "chest", "dumbbell", false, ["آرنج‌ها را کمی خم نگه دار.", "دست‌ها را مثل بغل کردن یک درخت باز و بسته کن.", "پایین‌تر از سطح شانه نرو."]],
  ["machine-chest-press", "پرس سینه دستگاه", "Machine Chest Press", "chest", "machine", true, ["صندلی را طوری تنظیم کن که دسته‌ها هم‌سطح سینه باشند.", "کمر و کتف را به پشتی بچسبان.", "برگشت را آهسته انجام بده."]],
  ["cable-crossover", "کراس‌اور سیم‌کش", "Cable Crossover", "chest", "cable", false, ["یک پا جلو بایست و کمی به جلو خم شو.", "دست‌ها را جلوی سینه به هم برسان.", "یک لحظه مکث کن و آرام برگرد."]],
  ["push-up", "شنا سوئدی", "Push-Up", "chest", "bodyweight", true, ["بدن از سر تا پاشنه در یک خط باشد.", "سینه را تا نزدیک زمین پایین ببر.", "آرنج‌ها را نزدیک به بدن نگه دار."]],
  ["decline-push-up", "شنا با پای بالا", "Decline Push-Up", "chest", "bodyweight", true, ["پاها را روی صندلی یا پله بگذار.", "شکم را سفت کن تا کمر قوس نیفتد.", "آرام پایین برو و با قدرت بالا بیا."]],
  ["chest-dip", "دیپ پارالل", "Chest Dip", "chest", "bodyweight", true, ["بدن را کمی به جلو خم کن.", "تا جایی پایین برو که شانه‌ها اذیت نشوند.", "بدون تاب دادن بدن بالا بیا."]],
  // پشت
  ["deadlift", "ددلیفت", "Deadlift", "back", "barbell", true, ["هالتر را نزدیک ساق پا نگه دار.", "کمر را صاف و سینه را بالا نگه دار.", "با فشار پاها بلند شو، نه با کمر."]],
  ["barbell-row", "زیربغل هالتر خم", "Barbell Row", "back", "barbell", true, ["از لگن خم شو و کمر را صاف نگه دار.", "هالتر را به سمت ناف بکش.", "در بالا کتف‌ها را به هم فشار بده."]],
  ["lat-pulldown", "زیربغل سیم‌کش از جلو", "Lat Pulldown", "back", "cable", true, ["میله را کمی بازتر از عرض شانه بگیر.", "میله را تا بالای سینه پایین بکش.", "بدن را عقب و جلو تاب نده."]],
  ["seated-cable-row", "زیربغل قایقی", "Seated Cable Row", "back", "cable", true, ["کمر را صاف و سینه را جلو نگه دار.", "دسته را به سمت شکم بکش.", "آرام برگرد تا عضله کشیده شود."]],
  ["db-row", "زیربغل دمبل تک‌دست", "One-Arm Dumbbell Row", "back", "dumbbell", true, ["یک دست و یک زانو را روی نیمکت بگذار.", "دمبل را به سمت لگن بالا بکش.", "شانه‌ها را موازی زمین نگه دار."]],
  ["db-pullover", "پلاور دمبل", "Dumbbell Pullover", "back", "dumbbell", false, ["روی نیمکت دراز بکش و دمبل را بالای سینه بگیر.", "دمبل را آرام پشت سر ببر.", "آرنج‌ها را کمی خم نگه دار."]],
  ["pull-up", "بارفیکس", "Pull-Up", "back", "bodyweight", true, ["میله را بازتر از عرض شانه بگیر.", "چانه را تا بالای میله بالا ببر.", "آرام و کنترل‌شده پایین بیا."]],
  ["inverted-row", "زیربغل معکوس", "Inverted Row", "back", "bodyweight", true, ["زیر یک میله‌ی کوتاه یا میز محکم دراز بکش.", "سینه را به سمت میله بالا بکش.", "بدن را مثل تخته صاف نگه دار."]],
  ["superman", "سوپرمن", "Superman", "back", "bodyweight", false, ["روی شکم دراز بکش و دست‌ها را جلو ببر.", "دست‌ها و پاها را هم‌زمان از زمین بلند کن.", "دو ثانیه نگه دار و آرام پایین بیا."]],
  // پا
  ["squat", "اسکوات هالتر", "Barbell Squat", "legs", "barbell", true, ["پاها را به عرض شانه باز کن.", "زانوها را در جهت پنجه‌ی پا خم کن.", "تا موازی شدن ران با زمین پایین برو."]],
  ["leg-press", "پرس پا", "Leg Press", "legs", "machine", true, ["کمر را کامل به پشتی بچسبان.", "زانوها را تا زاویه‌ی ۹۰ درجه خم کن.", "در بالا زانوها را قفل نکن."]],
  ["leg-extension", "جلو پا دستگاه", "Leg Extension", "legs", "machine", false, ["پشت زانو لبه‌ی صندلی قرار بگیرد.", "پاها را تا صاف شدن بالا بیاور.", "یک لحظه مکث کن و آرام برگرد."]],
  ["leg-curl", "پشت پا دستگاه", "Leg Curl", "legs", "machine", false, ["لگن را به دستگاه چسبیده نگه دار.", "پاشنه‌ها را به سمت باسن بکش.", "برگشت را آهسته انجام بده."]],
  ["db-rdl", "ددلیفت رومانیایی دمبل", "Dumbbell Romanian Deadlift", "legs", "dumbbell", true, ["زانوها را کمی خم نگه دار.", "باسن را به عقب بده و دمبل‌ها را نزدیک پا پایین ببر.", "کشش پشت ران را حس کن و برگرد."]],
  ["goblet-squat", "اسکوات گابلت", "Goblet Squat", "legs", "dumbbell", true, ["دمبل را جلوی سینه نگه دار.", "سینه را بالا و کمر را صاف نگه دار.", "آرنج‌ها بین زانوها پایین بروند."]],
  ["db-lunge", "لانج دمبل", "Dumbbell Lunge", "legs", "dumbbell", true, ["یک قدم بلند به جلو بردار.", "هر دو زانو را تا ۹۰ درجه خم کن.", "بالاتنه را صاف نگه دار."]],
  ["bw-squat", "اسکوات وزن بدن", "Bodyweight Squat", "legs", "bodyweight", true, ["دست‌ها را جلوی بدن نگه دار.", "وزن را روی پاشنه‌ها بینداز.", "زانوها به داخل جمع نشوند."]],
  ["bw-lunge", "لانج", "Lunge", "legs", "bodyweight", true, ["یک قدم بلند به جلو بردار.", "زانوی عقب را تا نزدیک زمین پایین ببر.", "با فشار پای جلو برگرد."]],
  ["split-squat", "اسکوات بلغاری", "Bulgarian Split Squat", "legs", "bodyweight", true, ["پای عقب را روی صندلی بگذار.", "با پای جلو آرام پایین برو.", "زانوی جلو از پنجه خیلی جلوتر نرود."]],
  ["glute-bridge", "پل باسن", "Glute Bridge", "legs", "bodyweight", false, ["به پشت دراز بکش و زانوها را خم کن.", "باسن را تا صاف شدن بدن بالا ببر.", "در بالا باسن را سفت کن."]],
  ["calf-raise", "ساق پا ایستاده", "Standing Calf Raise", "legs", "bodyweight", false, ["روی لبه‌ی یک پله بایست.", "تا جای ممکن روی پنجه بالا برو.", "پاشنه را آرام پایین بیاور."]],
  // سرشانه
  ["overhead-press", "پرس سرشانه هالتر", "Overhead Press", "shoulders", "barbell", true, ["شکم و باسن را سفت کن.", "هالتر را مستقیم بالای سر ببر.", "کمر را قوس نده."]],
  ["db-shoulder-press", "پرس سرشانه دمبل", "Dumbbell Shoulder Press", "shoulders", "dumbbell", true, ["دمبل‌ها را کنار گوش نگه دار.", "هم‌زمان بالا ببر تا دست‌ها صاف شوند.", "آرام تا سطح گوش برگرد."]],
  ["lateral-raise", "نشر از جانب", "Lateral Raise", "shoulders", "dumbbell", false, ["آرنج‌ها را کمی خم نگه دار.", "دمبل‌ها را تا سطح شانه بالا ببر.", "شانه‌ها را به سمت گوش بالا نکش."]],
  ["rear-delt-fly", "نشر خم", "Rear Delt Fly", "shoulders", "dumbbell", false, ["از لگن خم شو و کمر را صاف نگه دار.", "دمبل‌ها را به دو طرف باز کن.", "کتف‌ها را به هم نزدیک کن."], { sub: "rear" }],
  ["machine-shoulder-press", "پرس سرشانه دستگاه", "Machine Shoulder Press", "shoulders", "machine", true, ["دسته‌ها هم‌سطح شانه باشند.", "کمر را به پشتی بچسبان.", "بدون ضربه بالا ببر و آرام برگرد."]],
  ["face-pull", "فیس پول", "Face Pull", "shoulders", "cable", false, ["طناب را هم‌سطح صورت تنظیم کن.", "طناب را به سمت پیشانی بکش.", "آرنج‌ها بالاتر از مچ بمانند."], { sub: "rear" }],
  ["pike-push-up", "شنا پایک", "Pike Push-Up", "shoulders", "bodyweight", true, ["باسن را بالا ببر تا بدن شبیه عدد ۸ شود.", "سر را بین دو دست پایین ببر.", "با فشار شانه‌ها بالا بیا."]],
  ["reverse-snow-angel", "فرشته‌ی معکوس", "Reverse Snow Angel", "shoulders", "bodyweight", false, ["روی شکم دراز بکش و دست‌ها را کمی از زمین بلند کن.", "دست‌ها را از کنار بدن تا بالای سر ببر.", "حرکت را آهسته انجام بده."], { sub: "rear" }],
  // بازو
  ["barbell-curl", "جلوبازو هالتر", "Barbell Curl", "arms", "barbell", false, ["آرنج‌ها را کنار بدن ثابت نگه دار.", "هالتر را تا جلوی شانه بالا بیاور.", "کمر را تاب نده."], { sub: "biceps" }],
  ["db-curl", "جلوبازو دمبل", "Dumbbell Curl", "arms", "dumbbell", false, ["کف دست رو به بالا باشد.", "دمبل‌ها را بدون تاب بالا بیاور.", "آرام و کامل پایین ببر."], { sub: "biceps" }],
  ["hammer-curl", "جلوبازو چکشی", "Hammer Curl", "arms", "dumbbell", false, ["کف دست‌ها رو به هم باشد.", "آرنج‌ها را ثابت نگه دار.", "تا نزدیک شانه بالا ببر."], { sub: "biceps" }],
  ["chin-up", "بارفیکس دست‌برعکس", "Chin-Up", "arms", "bodyweight", true, ["میله را با کف دست رو به صورت بگیر.", "چانه را تا بالای میله بالا ببر.", "آرام پایین بیا تا دست‌ها صاف شوند."], { sub: "biceps" }],
  ["triceps-pushdown", "پشت‌بازو سیم‌کش", "Triceps Pushdown", "arms", "cable", false, ["آرنج‌ها را به پهلو بچسبان.", "دسته را تا صاف شدن دست‌ها پایین ببر.", "فقط ساعد حرکت کند."], { sub: "triceps" }],
  ["skull-crusher", "پشت‌بازو خوابیده هالتر", "Skull Crusher", "arms", "barbell", false, ["روی نیمکت دراز بکش و هالتر را بالای سینه بگیر.", "فقط از آرنج خم شو و هالتر را تا پیشانی بیاور.", "آرنج‌ها به بیرون باز نشوند."], { sub: "triceps" }],
  ["db-triceps-extension", "پشت‌بازو دمبل بالای سر", "Overhead Triceps Extension", "arms", "dumbbell", false, ["دمبل را با دو دست بالای سر بگیر.", "دمبل را آرام پشت سر پایین ببر.", "آرنج‌ها رو به جلو بمانند."], { sub: "triceps" }],
  ["bench-dip", "دیپ روی نیمکت", "Bench Dip", "arms", "bodyweight", false, ["دست‌ها را لبه‌ی نیمکت یا صندلی بگذار.", "آرنج‌ها را تا ۹۰ درجه خم کن.", "کمر نزدیک نیمکت بماند."], { sub: "triceps" }],
  ["diamond-push-up", "شنا الماسی", "Diamond Push-Up", "arms", "bodyweight", true, ["دست‌ها را زیر سینه به شکل لوزی کنار هم بگذار.", "آرنج‌ها را نزدیک بدن نگه دار.", "سینه را تا روی دست‌ها پایین ببر."], { sub: "triceps" }],
  // شکم
  ["plank", "پلانک", "Plank", "core", "bodyweight", false, ["آرنج‌ها را زیر شانه بگذار.", "بدن را از سر تا پاشنه صاف نگه دار.", "شکم را سفت کن و نفس را حبس نکن."], { timed: true }],
  ["crunch", "کرانچ", "Crunch", "core", "bodyweight", false, ["زانوها را خم کن و کمر را به زمین بچسبان.", "فقط شانه‌ها را از زمین بلند کن.", "گردن را با دست نکش."]],
  ["lying-leg-raise", "بالا آوردن پا خوابیده", "Lying Leg Raise", "core", "bodyweight", false, ["به پشت دراز بکش و دست‌ها را کنار بدن بگذار.", "پاهای صاف را تا عمود شدن بالا بیاور.", "آرام پایین ببر و به زمین نزن."]],
  ["russian-twist", "چرخش روسی", "Russian Twist", "core", "bodyweight", false, ["بنشین و بالاتنه را کمی عقب ببر.", "بالاتنه را به چپ و راست بچرخان.", "کمر را صاف نگه دار."]],
  ["mountain-climber", "کوهنوردی", "Mountain Climber", "core", "bodyweight", false, ["در حالت شنا قرار بگیر.", "زانوها را یکی‌یکی به سمت سینه بیاور.", "باسن را بالا نبر."]],
  ["cable-crunch", "کرانچ سیم‌کش", "Cable Crunch", "core", "cable", false, ["زانو بزن و طناب را کنار سر نگه دار.", "با جمع کردن شکم به پایین خم شو.", "لگن را ثابت نگه دار."]],
  ["db-side-bend", "خم جانبی دمبل", "Dumbbell Side Bend", "core", "dumbbell", false, ["یک دمبل را کنار بدن نگه دار.", "آرام به همان سمت خم شو.", "با عضله‌ی پهلو به حالت اول برگرد."]],
];

export const EXERCISES: Exercise[] = rows.map(
  ([id, faName, en, muscle, equipment, compound, tips, extra]) => ({
    id,
    name: { fa: faName, en },
    muscle,
    equipment,
    compound,
    tips: { fa: tips },
    ...extra,
  }),
);

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise | undefined {
  return BY_ID.get(id);
}

export const MUSCLES: Muscle[] = ["chest", "back", "legs", "shoulders", "arms", "core"];
export const EQUIPMENT_TYPES: EquipmentType[] = [
  "barbell",
  "dumbbell",
  "machine",
  "cable",
  "bodyweight",
];

const ALLOWED: Record<EquipmentSetting, EquipmentType[]> = {
  gym: EQUIPMENT_TYPES,
  home: ["dumbbell", "bodyweight"],
  bodyweight: ["bodyweight"],
};

export function isAllowed(exercise: Exercise, setting: EquipmentSetting): boolean {
  return ALLOWED[setting].includes(exercise.equipment);
}

/**
 * Exercises that can stand in for `exerciseId`: same muscle group, doable with the
 * user's equipment. Closest matches (same finer target) come first.
 */
export function getAlternatives(
  exerciseId: string,
  setting: EquipmentSetting = "gym",
  excludeIds: string[] = [],
): Exercise[] {
  const current = getExercise(exerciseId);
  if (!current) return [];
  return EXERCISES.filter(
    (e) =>
      e.id !== exerciseId &&
      e.muscle === current.muscle &&
      isAllowed(e, setting) &&
      !excludeIds.includes(e.id),
  ).sort((a, b) => Number(b.sub === current.sub) - Number(a.sub === current.sub));
}
