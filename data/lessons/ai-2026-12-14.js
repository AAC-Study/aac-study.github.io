/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Built from the 4 class slides (Gemini skills, @ or /, stop points, Java Debug Mentor) and the homework brief. Trace-table numbers checked by running the plan in Java. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["ai-2026-12-14"] = {
  "id": "ai-2026-12-14",
  "subject": "ai",
  "date": "2026-12-14",
  "title": {
    "he": "סקילים: הוראות קבועות ל־`AI`",
    "ru": "Скилы: постоянные инструкции для ИИ",
    "en": "Skills: fixed instructions for the AI"
  },
  "summary": {
    "he": "איך יוצרים סקיל ב־`Gemini` (התאמה אישית ← סקילים ← יצירה), איך מפעילים אותו עם `@` או `/`, נקודות עצירה, הסקיל `Java Debug Mentor` מהשקף ותרגיל הבית: מאמן אלגוריתמים עם טבלת מעקב ומקרי קצה. בקרוב יתווסף עוד.",
    "ru": "Как создать скил в Gemini (Персонализация → Скилы → Создать), как вызвать его через @ или /, точки остановки, скил Java Debug Mentor со слайда и домашнее задание: тренер алгоритмов с таблицей трассировки и крайними случаями. Скоро ещё дополнится.",
    "en": "How to create a skill in Gemini (Personalization → Skills → Create), how to call it with @ or /, stop points, the Java Debug Mentor skill from the slide, and the homework: an algorithm coach with a trace table and edge cases. More coming soon."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "מה זה סקיל",
        "ru": "Что такое скил",
        "en": "What a skill is"
      },
      "text": {
        "he": "סקיל הוא קובץ הוראות קבוע בשם `SKILL.md`. כותבים אותו פעם אחת, וה־`AI` עובד לפיו בכל פעם שמפעילים אותו. לא צריך להדביק את אותו פרומפט ארוך בכל שיחה מחדש.\nבשיעור ראינו את זה על בעיה אמיתית: סטודנט מדביק שגיאה, וה־`AI` משכתב לו את כל התוכנית ומכניס פקודות מתקדמות שלא נלמדו. הסקיל מכריח את המודל לעבוד אחרת.",
        "ru": "Скил это постоянный файл с инструкциями, он называется SKILL.md. Пишешь его один раз, и ИИ работает по нему каждый раз, когда ты его включаешь. Не надо вставлять тот же длинный промпт в каждый новый чат.\nНа уроке это показали на реальной проблеме: студент вставляет ошибку, а ИИ переписывает ему всю программу и добавляет сложные команды, которых мы не учили. Скил заставляет модель работать иначе.",
        "en": "A skill is a fixed instruction file named SKILL.md. You write it once, and the AI follows it every time you turn it on. No need to paste the same long prompt into every new chat.\nIn class this was shown on a real problem: a student pastes an error, and the AI rewrites the whole program and adds advanced commands that were not taught. The skill forces the model to work differently."
      },
      "why": {
        "he": "למה לא פשוט פרומפט? פרומפט נשאר בשיחה אחת. סקיל נשמר בחשבון, ואותם כללים עובדים בכל שיחה. זה כמו ארבעת החוקים של הפרומפט (תפקיד, משימה, הקשר, מגבלות), רק שמורים מראש.",
        "ru": "Почему не просто промпт? Промпт живёт в одном чате. Скил сохранён в аккаунте, и те же правила работают в любом чате. Это как четыре правила промпта (роль, задача, контекст, ограничения), только сохранённые заранее.",
        "en": "Why not just a prompt? A prompt lives in one chat. A skill is saved in the account, and the same rules work in every chat. It is like the four prompt rules (role, task, context, constraints), only saved in advance."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "יצירת סקיל ב־`Gemini`",
        "ru": "Создание скила в Gemini",
        "en": "Creating a skill in Gemini"
      },
      "text": {
        "he": "מהשקף \"העלאת סקיל ב־`Gemini`\":\n1. נכנסים ל־`gemini.google.com`.\n2. בתפריט הצד לוחצים על התאמה אישית. אם לא רואים אותה, לוחצים קודם על עוד.\n3. עוברים ללשונית סקילים.\n4. לוחצים על הכפתור יצירה.\nהסקילים עובדים בשיחה הרגילה, וגם במצב משימה (הסוכן של `Gemini`).",
        "ru": "Со слайда «Загрузка скила в Gemini»:\n1. Заходим на gemini.google.com.\n2. В боковом меню нажимаем «Персонализация» (התאמה אישית). Если её не видно, сначала нажимаем «Ещё» (עוד).\n3. Переходим на вкладку «Скилы» (סקילים).\n4. Нажимаем кнопку «Создать» (יצירה).\nСкилы работают в обычном чате и в режиме задачи (агент Gemini).",
        "en": "From the slide \"Uploading a skill to Gemini\":\n1. Go to gemini.google.com.\n2. In the side menu click Personalization (התאמה אישית). If you do not see it, click More (עוד) first.\n3. Open the Skills tab (סקילים).\n4. Click the Create button (יצירה).\nSkills work in the regular chat and also in task mode (the Gemini agent)."
      },
      "why": {
        "he": "למה כל הסקילים במקום אחד? ככה רואים מה פעיל, אפשר לערוך ולכבות. בלשונית יש גם סקילים מוכנים של `Gemini`, אבל את הסקילים שלנו יוצרים בכפתור יצירה.",
        "ru": "Зачем все скилы в одном месте? Так видно, что включено, можно править и выключать. На вкладке есть и готовые скилы Gemini, но свои мы создаём кнопкой «Создать».",
        "en": "Why all skills in one place? You see what is active and can edit or turn them off. The tab also has ready-made Gemini skills, but our own are made with the Create button."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הפעלת סקיל: `@` או `/`",
        "ru": "Вызов скила: @ или /",
        "en": "Calling a skill: @ or /"
      },
      "text": {
        "he": "מהשקף \"שימוש בסקיל\": בשורת השיחה מקלידים `@` או `/`. נפתחת רשימה של הסקילים, ולכל אחד שם ותיאור קצר. בוחרים סקיל, ואחריו כותבים את הבקשה עצמה (למשל מדביקים את השגיאה).",
        "ru": "Со слайда «Использование скила»: в строке чата набираем @ или /. Открывается список скилов, у каждого имя и короткое описание. Выбираем скил и дальше пишем саму просьбу (например, вставляем ошибку).",
        "en": "From the slide \"Using a skill\": in the chat line type @ or /. A list of skills opens, each with a name and a short description. Pick a skill and then write the request itself (for example, paste the error)."
      },
      "why": {
        "he": "למה ברשימה רואים את התיאור? לפי ה־`description` המודל מחליט מתי הסקיל מתאים. לכן התיאור צריך להגיד מה הסקיל עושה, מתי להפעיל אותו ומתי לא.",
        "ru": "Почему в списке видно описание? По description модель решает, когда скил подходит. Поэтому описание должно говорить, что делает скил, когда его включать и когда нет.",
        "en": "Why does the list show the description? The model uses the description to decide when the skill fits. So it must say what the skill does, when to use it and when not to."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "נקודות עצירה",
        "ru": "Точки остановки",
        "en": "Stop points"
      },
      "text": {
        "he": "מהשקף: יש להוסיף לסקיל נקודות עצירה. למשל:\n• אחרי איסוף החומר: הצג לי רשימה ושאל אם חסר משהו.\n• לפני כל פעולה ששולחת, מוחקת או משנה משהו מחוץ לשיחה: הצג לי סיכום וחכה לאישור שלי.",
        "ru": "Со слайда: в скил нужно добавить точки остановки. Например:\n• После сбора материала: покажи мне список и спроси, не пропало ли что-то.\n• Перед любым действием, которое отправляет, удаляет или меняет что-то вне чата: покажи мне итог и жди моего подтверждения.",
        "en": "From the slide: add stop points to a skill. For example:\n• After collecting the material: show me a list and ask if anything is missing.\n• Before any action that sends, deletes or changes something outside the chat: show me a summary and wait for my approval."
      },
      "why": {
        "he": "למה לעצור? בלי עצירה המודל ממשיך עד הסוף לפי הניחוש שלו. אם הוא הבין לא נכון בשלב הראשון, כל השאר יוצא לא נכון. עצירה נותנת לך לתקן בזמן. ופעולה שיוצאת מחוץ לשיחה (שליחה, מחיקה) אי אפשר להחזיר.",
        "ru": "Зачем останавливаться? Без остановки модель идёт до конца по своей догадке. Если она поняла неправильно на первом шаге, всё остальное тоже выйдет неправильно. Остановка даёт исправить вовремя. А действие вне чата (отправку, удаление) уже не вернуть.",
        "en": "Why stop? Without a stop the model goes to the end on its own guess. If it misunderstood at the first step, everything after is wrong too. A stop lets you correct in time. And an action outside the chat (sending, deleting) cannot be undone."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הסקיל מהשקף: `Java Debug Mentor`",
        "ru": "Скил со слайда: Java Debug Mentor",
        "en": "The skill from the slide: Java Debug Mentor"
      },
      "text": {
        "he": "השקף \"מלווה דיבאגינג\":\nהבעיה: סטודנט מדביק שגיאה, וה־`AI` משכתב את כל התוכנית ומכניס פקודות מתקדמות שלא נלמדו.\nהפתרון: הסקיל מכריח את המודל להסביר את שורש הבעיה (`Root Cause`) ולתת רמז ב־`Java` בסיסית בלבד.\nזה הקובץ `SKILL.md` מהשקף:",
        "ru": "Слайд «Помощник по отладке»:\nПроблема: студент вставляет ошибку, а ИИ переписывает всю программу и добавляет сложные команды, которых не учили.\nРешение: скил заставляет модель объяснить корень проблемы (Root Cause) и дать подсказку только на базовой Java.\nВот файл SKILL.md со слайда:",
        "en": "The slide \"Debugging mentor\":\nThe problem: a student pastes an error, and the AI rewrites the whole program and adds advanced commands that were not taught.\nThe fix: the skill forces the model to explain the root cause and give a hint in basic Java only.\nThis is the SKILL.md file from the slide:"
      },
      "math": [
        "---",
        "name: java-debug-mentor",
        "description: מסביר שגיאות קומפילציה וזמן ריצה ב-Java בסיסית ומכוון לפתרון",
        "  מבלי לכתוב את הקוד מחדש. להפעיל כאשר הסטודנט מדביק שגיאה או מבקש עזרה",
        "  בתיקון קוד Java. לא להפעיל לכתיבת קוד מאפס.",
        "---",
        "# Java Debug Mentor",
        "## Instructions",
        "1. אל תכתוב את הפתרון המלא ואל תשכתב את הקוד.",
        "2. זהה את מספר השורה שגרמה לשגיאה והסבר בשני משפטים פשוטים",
        "   את שורש הבעיה (Root Cause).",
        "3. השתמש אך ורק במושגי Java בסיסית (Scanner, תנאים if/else,",
        "   לולאות for/while ומערכים).",
        "4. הצג רמז מכוון בלבד ושאל אותי שאלת בדיקה לוודא שהבנתי."
      ],
      "why": {
        "he": "איך הקובץ בנוי? למעלה, בין שני קווי `---`, יש `name` (שם קצר באותיות קטנות עם מקפים) ו־`description`: מה הסקיל עושה, מתי להפעיל ומתי לא. אחר כך כותרת והוראות ממוספרות. כל הוראה סוגרת דבר אחד שהמודל עושה לא טוב: משכתב קוד, מסביר ארוך מדי, משתמש בפקודות שלא נלמדו, נותן תשובה במקום רמז.",
        "ru": "Как устроен файл? Наверху, между двумя линиями ---, стоит name (короткое имя маленькими буквами через дефис) и description: что делает скил, когда его включать и когда нет. Потом заголовок и пронумерованные инструкции. Каждая инструкция закрывает одну плохую привычку модели: переписывать код, объяснять слишком длинно, брать команды, которых не учили, давать ответ вместо подсказки.",
        "en": "How is the file built? At the top, between two --- lines, there is name (a short lowercase name with hyphens) and description: what the skill does, when to use it and when not. Then a heading and numbered instructions. Each instruction closes one bad habit of the model: rewriting code, explaining too long, using commands not taught, giving the answer instead of a hint."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "משימה בשיעור: לכתוב את הסקיל ולהפעיל",
        "ru": "Задание на уроке: написать скил и включить",
        "en": "Class task: write the skill and turn it on"
      },
      "text": {
        "he": "בשיעור כל אחד כתב מחדש את הסקיל `Java Debug Mentor` מהשקף והפעיל אותו:\n1. ב־`Gemini`: התאמה אישית ← סקילים ← יצירה.\n2. מקלידים את השם, התיאור וארבע ההוראות.\n3. שומרים.\n4. בשיחה חדשה מקלידים `@` או `/`, בוחרים את הסקיל ומדביקים קוד עם שגיאה.\n5. בודקים: האם הוא נתן מספר שורה, שני משפטים, רמז ושאלת בדיקה, ולא כתב את כל הקוד?",
        "ru": "На уроке каждый заново написал скил Java Debug Mentor со слайда и включил его:\n1. В Gemini: Персонализация → Скилы → Создать.\n2. Вводим имя, описание и четыре инструкции.\n3. Сохраняем.\n4. В новом чате набираем @ или /, выбираем скил и вставляем код с ошибкой.\n5. Проверяем: дал ли он номер строки, два предложения, подсказку и проверочный вопрос, и не написал ли весь код?",
        "en": "In class everyone rewrote the Java Debug Mentor skill from the slide and turned it on:\n1. In Gemini: Personalization → Skills → Create.\n2. Type the name, the description and the four instructions.\n3. Save.\n4. In a new chat type @ or /, pick the skill and paste code with an error.\n5. Check: did it give a line number, two sentences, a hint and a check question, and not write the whole code?"
      },
      "why": {
        "he": "למה לבדוק את התשובה מול ההוראות? סקיל הוא כמו קוד: כותבים, מריצים ובודקים. אם המודל בכל זאת כתב קוד מלא, מחזקים את ההוראה שלא עבדה ומנסים שוב.",
        "ru": "Зачем сверять ответ с инструкциями? Скил как код: написал, запустил, проверил. Если модель всё равно написала весь код, усиливаем инструкцию, которая не сработала, и пробуем снова.",
        "en": "Why check the answer against the instructions? A skill is like code: write, run, check. If the model still wrote the full code, strengthen the instruction that failed and try again."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל בית: מאמן אלגוריתמים ומעקב משתנים",
        "ru": "Домашнее задание: тренер алгоритмов и трассировки",
        "en": "Homework: an algorithm and variable-tracing coach"
      },
      "text": {
        "he": "תרגיל הבית \"סקילים\": לבנות סקיל \"מאמן אלגוריתמים ומעקב משתנים\". הדרישות:\n• ה־`AI` לא כותב קוד `Java` בכלל.\n• הוא עוזר לתכנן את הפתרון שלב אחרי שלב.\n• הוא בודק את התוכנית בעזרת טבלת מעקב.\nדוגמאות לסקילים מהשקפים: `Java Debug Mentor`, מחולל מקרי קצה (טבלת מקרים ו־`PASS`/`FAIL`), טבלת מעקב ב־`HTML`.\nסקיל \"חכם\" הוא סקיל שגם חושב על מקרי קצה וגם בודק את התוצאה.",
        "ru": "Домашнее задание «Скилы»: сделать скил «Тренер алгоритмов и трассировки переменных». Требования:\n• ИИ совсем не пишет код на Java.\n• Он помогает спланировать решение шаг за шагом.\n• Он проверяет план с помощью таблицы трассировки.\nПримеры скилов со слайдов: Java Debug Mentor, генератор крайних случаев (таблица случаев и PASS/FAIL), таблица трассировки в HTML.\n«Умный» скил сам думает о крайних случаях и проверяет результат.",
        "en": "The homework \"Skills\": build a skill \"Algorithm coach and variable tracing\". Requirements:\n• The AI does not write Java code at all.\n• It helps plan the solution step by step.\n• It checks the plan with a trace table.\nSkill examples from the slides: Java Debug Mentor, an edge-case generator (a case table and PASS/FAIL), an HTML trace table.\nA \"smart\" skill also thinks about edge cases and checks the result."
      },
      "why": {
        "he": "למה בלי קוד? המטרה היא שתבין את האלגוריתם בעצמך. אם ה־`AI` כותב את הקוד, אתה מעתיק ולא לומד. טבלת מעקב מראה בדיוק מה קורה למשתנים בכל סיבוב, ושם רואים איפה התוכנית טועה.",
        "ru": "Почему без кода? Цель в том, чтобы ты сам понял алгоритм. Если ИИ пишет код, ты копируешь и не учишься. Таблица трассировки показывает, что происходит с переменными на каждом круге, и там видно, где план ошибается.",
        "en": "Why no code? The goal is that you understand the algorithm yourself. If the AI writes the code, you copy and do not learn. A trace table shows exactly what happens to the variables in each round, and there you see where the plan goes wrong."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "מבנה אפשרי לסקיל המאמן",
        "ru": "Возможная структура скила-тренера",
        "en": "A possible structure for the coach skill"
      },
      "text": {
        "he": "זה מבנה אפשרי, לא קובץ מהשיעור:\n• חוק ראשון: אסור לכתוב קוד `Java`, גם אם מבקשים. במקום זה: \"בוא נבנה את האלגוריתם יחד\".\n• שלבים: להבין את השאלה (קלט ופלט, ועצירה: \"הבנתי נכון?\") ← לכתוב שלבים במילים ← לבדוק כל שלב (✅ או ❌) ← טבלת מעקב על קלט קטן ← 3 מקרי קצה ← בדיקת תוצאה ביד: `PASS` או `FAIL`.\n• כללים: רק `Java` בסיסית, שאלה אחת בכל פעם, עברית פשוטה.\nדוגמה לטבלת מעקב: סכום ספרות של 352:",
        "ru": "Это возможная структура, а не файл с урока:\n• Первое правило: нельзя писать код на Java, даже если просят. Вместо этого: «давай построим алгоритм вместе».\n• Шаги: понять вопрос (ввод и вывод, остановка: «я правильно понял?») → записать шаги словами → проверить каждый шаг (✅ или ❌) → таблица трассировки на маленьком вводе → 3 крайних случая → проверка результата вручную: PASS или FAIL.\n• Правила: только базовая Java, один вопрос за раз, простой иврит.\nПример таблицы трассировки: сумма цифр 352:",
        "en": "This is a possible structure, not a file from class:\n• First rule: never write Java code, even if asked. Instead: \"let us build the algorithm together\".\n• Steps: understand the question (input and output, stop: \"did I get it right?\") → write the steps in words → check each step (✅ or ❌) → a trace table on a small input → 3 edge cases → check the result by hand: PASS or FAIL.\n• Rules: basic Java only, one question at a time, simple Hebrew.\nA trace table example: the digit sum of 352:"
      },
      "math": [
        "round | num  | digit = num % 10 | sum | num = num / 10",
        "  1   | 352  |        2         |  2  |      35",
        "  2   |  35  |        5         |  7  |       3",
        "  3   |   3  |        3         | 10  |       0",
        "result 10, by hand 3 + 5 + 2 = 10 -> PASS"
      ],
      "why": {
        "he": "למה גם מקרי קצה וגם בדיקה ביד? טבלה על 352 מראה שהתוכנית עובדת על מספר \"רגיל\". מקרי קצה (0, מספר שלילי, ספרה אחת) מראים איפה היא נשברת. והשוואה לחישוב ביד אומרת אם התוצאה בכלל נכונה: `3 + 5 + 2 = 10`.",
        "ru": "Зачем и крайние случаи, и проверка вручную? Таблица на 352 показывает, что план работает на «обычном» числе. Крайние случаи (0, отрицательное число, одна цифра) показывают, где он ломается. А сравнение с ручным счётом говорит, верен ли результат вообще: 3 + 5 + 2 = 10.",
        "en": "Why both edge cases and a hand check? A table on 352 shows the plan works on a \"normal\" number. Edge cases (0, a negative number, one digit) show where it breaks. And comparing with a hand calculation tells whether the result is right at all: 3 + 5 + 2 = 10."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "סקיל",
        "ru": "Скил",
        "en": "Skill"
      },
      "text": {
        "he": "קובץ הוראות קבוע `SKILL.md`: כותבים פעם אחת, משתמשים בכל שיחה.",
        "ru": "Постоянный файл инструкций SKILL.md: пишешь один раз, пользуешься в любом чате.",
        "en": "A fixed instruction file SKILL.md: write once, use in any chat."
      }
    },
    {
      "title": {
        "he": "יצירה ב־`Gemini`",
        "ru": "Создание в Gemini",
        "en": "Creating in Gemini"
      },
      "text": {
        "he": "התאמה אישית ← סקילים ← יצירה. אם לא רואים, קודם עוד.",
        "ru": "Персонализация → Скилы → Создать. Если не видно, сначала «Ещё».",
        "en": "Personalization → Skills → Create. If not visible, click More first."
      }
    },
    {
      "title": {
        "he": "הפעלה",
        "ru": "Вызов",
        "en": "Calling"
      },
      "text": {
        "he": "בשורת השיחה `@` או `/`, ובוחרים מהרשימה.",
        "ru": "В строке чата @ или /, и выбираешь из списка.",
        "en": "In the chat line @ or /, then pick from the list."
      }
    },
    {
      "title": {
        "he": "`name` ו־`description`",
        "ru": "name и description",
        "en": "name and description"
      },
      "text": {
        "he": "השם הקצר, ומה הסקיל עושה, מתי להפעיל ומתי לא.",
        "ru": "Короткое имя, и что делает скил, когда включать и когда нет.",
        "en": "The short name, and what the skill does, when to use it and when not."
      }
    },
    {
      "title": {
        "he": "נקודת עצירה",
        "ru": "Точка остановки",
        "en": "Stop point"
      },
      "text": {
        "he": "לפני שליחה, מחיקה או שינוי מחוץ לשיחה: סיכום ולחכות לאישור.",
        "ru": "Перед отправкой, удалением или изменением вне чата: итог и ждать подтверждения.",
        "en": "Before sending, deleting or changing outside the chat: a summary and wait for approval."
      }
    },
    {
      "title": {
        "he": "סקיל חכם",
        "ru": "Умный скил",
        "en": "A smart skill"
      },
      "text": {
        "he": "חושב על מקרי קצה ובודק את התוצאה: `PASS` או `FAIL`.",
        "ru": "Думает о крайних случаях и проверяет результат: PASS или FAIL.",
        "en": "Thinks about edge cases and checks the result: PASS or FAIL."
      }
    }
  ],
  "tasks": {
    "groups": {
      "gem": {
        "he": "סקילים ב־`Gemini`",
        "ru": "Скилы в Gemini",
        "en": "Skills in Gemini"
      },
      "file": {
        "he": "הקובץ `SKILL.md`",
        "ru": "Файл SKILL.md",
        "en": "The SKILL.md file"
      },
      "trace": {
        "he": "תרגיל הבית: טבלת מעקב",
        "ru": "Домашнее задание: таблица трассировки",
        "en": "Homework: the trace table"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "gem",
        "label": {
          "he": "איפה יוצרים סקיל",
          "ru": "Где создать скил",
          "en": "Where to create a skill"
        },
        "kind": "choice",
        "text": {
          "he": "איפה יוצרים סקיל חדש ב־`Gemini`?",
          "ru": "Где в Gemini создать новый скил?",
          "en": "Where do you create a new skill in Gemini?"
        },
        "options": [
          {
            "he": "התאמה אישית ← סקילים ← יצירה",
            "ru": "Персонализация → Скилы → Создать",
            "en": "Personalization → Skills → Create"
          },
          {
            "he": "ספרייה ← קבצים ← העלאה",
            "ru": "Библиотека → Файлы → Загрузить",
            "en": "Library → Files → Upload"
          },
          {
            "he": "שיחה חדשה ← הגדרות ← סקיל",
            "ru": "Новый чат → Настройки → Скил",
            "en": "New chat → Settings → Skill"
          }
        ],
        "example": {
          "he": "אם לא רואים בתפריט את התאמה אישית, לוחצים קודם על עוד, והיא מופיעה.",
          "ru": "Если в меню не видно «Персонализация», сначала нажми «Ещё», и она появится.",
          "en": "If Personalization is not in the menu, click More first and it appears."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "זה בתפריט הצד, במקום שבו מתאימים את `Gemini` לעצמך.",
            "ru": "Это в боковом меню, там, где настраиваешь Gemini под себя.",
            "en": "It is in the side menu, where you set Gemini up for yourself."
          },
          {
            "he": "אחרי זה יש לשונית, ובה כפתור.",
            "ru": "Дальше есть вкладка, а на ней кнопка.",
            "en": "After that there is a tab, and on it a button."
          }
        ],
        "solution": [
          {
            "he": "תפריט הצד: התאמה אישית",
            "ru": "Боковое меню: Персонализация",
            "en": "Side menu: Personalization"
          },
          {
            "he": "לשונית: סקילים",
            "ru": "Вкладка: Скилы",
            "en": "Tab: Skills"
          },
          {
            "he": "כפתור: יצירה",
            "ru": "Кнопка: Создать",
            "en": "Button: Create"
          },
          {
            "he": "תשובה: התאמה אישית ← סקילים ← יצירה",
            "ru": "Ответ: Персонализация → Скилы → Создать",
            "en": "Answer: Personalization → Skills → Create"
          }
        ]
      },
      {
        "id": "t2",
        "group": "gem",
        "label": {
          "he": "איך מפעילים סקיל",
          "ru": "Как вызвать скил",
          "en": "How to call a skill"
        },
        "kind": "choice",
        "text": {
          "he": "מה מקלידים בשורת השיחה כדי לפתוח את רשימת הסקילים?",
          "ru": "Что набрать в строке чата, чтобы открыть список скилов?",
          "en": "What do you type in the chat line to open the skill list?"
        },
        "options": [
          {
            "he": "`#` או `*`",
            "ru": "# или *",
            "en": "# or *"
          },
          {
            "he": "`@` או `/`",
            "ru": "@ или /",
            "en": "@ or /"
          },
          {
            "he": "`!` או `?`",
            "ru": "! или ?",
            "en": "! or ?"
          }
        ],
        "example": {
          "he": "אחרי שבוחרים את הסקיל מהרשימה, כותבים את הבקשה, למשל מדביקים שגיאה.",
          "ru": "После выбора скила из списка пишешь просьбу, например вставляешь ошибку.",
          "en": "After picking the skill from the list, write the request, for example paste an error."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "זה תו אחד, ואותו תו משמש גם לתיוג.",
            "ru": "Это один символ, его же используют для упоминаний.",
            "en": "It is one character, the same one used for mentions."
          }
        ],
        "solution": [
          {
            "he": "בשקף \"שימוש בסקיל\": בשורת השיחה `@` או `/`.",
            "ru": "На слайде «Использование скила»: в строке чата @ или /.",
            "en": "On the slide \"Using a skill\": in the chat line @ or /."
          },
          {
            "he": "תשובה: `@` או `/`",
            "ru": "Ответ: @ или /",
            "en": "Answer: @ or /"
          }
        ]
      },
      {
        "id": "t3",
        "group": "gem",
        "label": {
          "he": "נקודת עצירה נכונה",
          "ru": "Правильная точка остановки",
          "en": "A correct stop point"
        },
        "kind": "choice",
        "text": {
          "he": "איזו מהן היא נקודת עצירה כמו בשקף?",
          "ru": "Что из этого точка остановки, как на слайде?",
          "en": "Which of these is a stop point like on the slide?"
        },
        "options": [
          {
            "he": "כתוב את כל התשובה מהר ובלי שאלות",
            "ru": "Напиши весь ответ быстро и без вопросов",
            "en": "Write the whole answer quickly with no questions"
          },
          {
            "he": "אחרי כל מילה שאל אם להמשיך",
            "ru": "После каждого слова спрашивай, продолжать ли",
            "en": "After every word ask whether to continue"
          },
          {
            "he": "לפני שליחת המייל, הצג סיכום וחכה לאישור שלי",
            "ru": "Перед отправкой письма покажи итог и жди моего подтверждения",
            "en": "Before sending the email, show a summary and wait for my approval"
          }
        ],
        "example": {
          "he": "עוד נקודת עצירה מהשקף: אחרי איסוף החומר, הצג רשימה ושאל אם חסר משהו.",
          "ru": "Ещё точка остановки со слайда: после сбора материала покажи список и спроси, не пропало ли что-то.",
          "en": "Another stop point from the slide: after collecting the material, show a list and ask if anything is missing."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "נקודת עצירה עוצרת לפני משהו שאי אפשר להחזיר.",
            "ru": "Точка остановки останавливает перед тем, что нельзя вернуть.",
            "en": "A stop point stops before something that cannot be undone."
          },
          {
            "he": "ומחכה למשהו ממך.",
            "ru": "И ждёт чего-то от тебя.",
            "en": "And waits for something from you."
          }
        ],
        "solution": [
          {
            "he": "בשקף: לפני כל פעולה ששולחת, מוחקת או משנה משהו מחוץ לשיחה, הצג סיכום וחכה לאישור.",
            "ru": "На слайде: перед любым действием, которое отправляет, удаляет или меняет что-то вне чата, покажи итог и жди подтверждения.",
            "en": "On the slide: before any action that sends, deletes or changes something outside the chat, show a summary and wait for approval."
          },
          {
            "he": "תשובה: לפני שליחת המייל, הצג סיכום וחכה לאישור שלי",
            "ru": "Ответ: перед отправкой письма покажи итог и жди подтверждения",
            "en": "Answer: before sending the email, show a summary and wait for my approval"
          }
        ]
      },
      {
        "id": "t4",
        "group": "file",
        "label": {
          "he": "מתי הסקיל מופעל",
          "ru": "Когда включается скил",
          "en": "When the skill runs"
        },
        "kind": "choice",
        "text": {
          "he": "באיזה חלק של `SKILL.md` כתוב מתי להפעיל את הסקיל ומתי לא?",
          "ru": "В какой части SKILL.md написано, когда включать скил и когда нет?",
          "en": "Which part of SKILL.md says when to use the skill and when not?"
        },
        "options": [
          "name",
          "description",
          "## Instructions"
        ],
        "example": {
          "he": "בסקיל אחר התיאור יכול להיות: \"מחולל מקרי קצה. להפעיל כשיש מתודה לבדוק. לא להפעיל לכתיבת קוד\".",
          "ru": "В другом скиле описание может быть: «Генератор крайних случаев. Включать, когда есть метод для проверки. Не включать для написания кода».",
          "en": "In another skill the description could be: \"Edge-case generator. Use when there is a method to test. Do not use for writing code\"."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "זה בחלק העליון, בין שני קווי `---`.",
            "ru": "Это в верхней части, между двумя линиями ---.",
            "en": "It is in the top part, between the two --- lines."
          },
          {
            "he": "שם יש שני שדות. אחד מהם הוא רק שם.",
            "ru": "Там два поля. Одно из них только имя.",
            "en": "There are two fields. One of them is just a name."
          }
        ],
        "solution": [
          {
            "he": "`name` הוא רק השם הקצר.",
            "ru": "name это только короткое имя.",
            "en": "name is only the short name."
          },
          {
            "he": "ב־`description` כתוב: \"להפעיל כאשר הסטודנט מדביק שגיאה... לא להפעיל לכתיבת קוד מאפס\".",
            "ru": "В description написано: «включать, когда студент вставляет ошибку… не включать для написания кода с нуля».",
            "en": "description says: \"use when the student pastes an error… do not use for writing code from scratch\"."
          },
          {
            "he": "תשובה: `description`",
            "ru": "Ответ: description",
            "en": "Answer: description"
          }
        ]
      },
      {
        "id": "t5",
        "group": "file",
        "label": {
          "he": "מה עונה מלווה הדיבאגינג",
          "ru": "Что ответит помощник по отладке",
          "en": "What the debug mentor answers"
        },
        "kind": "choice",
        "text": {
          "he": "הסקיל `Java Debug Mentor` פעיל. סטודנט מדביק שגיאה. איזו תשובה מתאימה להוראות של הסקיל?",
          "ru": "Скил Java Debug Mentor включён. Студент вставляет ошибку. Какой ответ подходит под инструкции скила?",
          "en": "The Java Debug Mentor skill is on. A student pastes an error. Which answer fits the skill instructions?"
        },
        "options": [
          {
            "he": "כל הקוד מתוקן, מוכן להעתקה",
            "ru": "Весь исправленный код, готовый к копированию",
            "en": "All the fixed code, ready to copy"
          },
          {
            "he": "מספר השורה, שני משפטים על שורש הבעיה, רמז ושאלת בדיקה",
            "ru": "Номер строки, два предложения о корне проблемы, подсказка и проверочный вопрос",
            "en": "The line number, two sentences on the root cause, a hint and a check question"
          },
          {
            "he": "הסבר של שלושה עמודים על כל השפה",
            "ru": "Объяснение на три страницы обо всём языке",
            "en": "A three-page explanation of the whole language"
          }
        ],
        "example": {
          "he": "בסקיל מחולל מקרי קצה, תשובה מתאימה היא טבלת מקרים עם תוצאה צפויה ו־`PASS`/`FAIL` לכל שורה.",
          "ru": "В скиле «генератор крайних случаев» подходящий ответ это таблица случаев с ожидаемым результатом и PASS/FAIL в каждой строке.",
          "en": "In an edge-case generator skill, a fitting answer is a case table with the expected result and PASS/FAIL on each row."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "קרא שוב את הוראה 1 ואת הוראה 4.",
            "ru": "Перечитай инструкции 1 и 4.",
            "en": "Re-read instructions 1 and 4."
          },
          {
            "he": "הסקיל לא כותב קוד, הוא מכוון.",
            "ru": "Скил не пишет код, он направляет.",
            "en": "The skill does not write code, it guides."
          }
        ],
        "solution": [
          {
            "he": "הוראה 1: לא לכתוב פתרון מלא ולא לשכתב.",
            "ru": "Инструкция 1: не писать полное решение и не переписывать.",
            "en": "Instruction 1: do not write the full solution or rewrite."
          },
          {
            "he": "הוראות 2 ו־4: מספר שורה, שני משפטים על שורש הבעיה, רמז ושאלת בדיקה.",
            "ru": "Инструкции 2 и 4: номер строки, два предложения о корне проблемы, подсказка и проверочный вопрос.",
            "en": "Instructions 2 and 4: line number, two sentences on the root cause, a hint and a check question."
          },
          {
            "he": "תשובה: מספר השורה, שני משפטים, רמז ושאלת בדיקה",
            "ru": "Ответ: номер строки, два предложения, подсказка и вопрос",
            "en": "Answer: line number, two sentences, a hint and a check question"
          }
        ]
      },
      {
        "id": "t6",
        "group": "file",
        "label": {
          "he": "מה הסקיל לא יציע",
          "ru": "Что скил не предложит",
          "en": "What the skill will not suggest"
        },
        "kind": "choice",
        "text": {
          "he": "לפי הוראה 3 בסקיל (רק `Java` בסיסית), מה הסקיל לא אמור להציע?",
          "ru": "По инструкции 3 (только базовая Java), что скил НЕ должен предлагать?",
          "en": "By instruction 3 (basic Java only), what should the skill NOT suggest?"
        },
        "options": [
          {
            "he": "לולאת `for`",
            "ru": "Цикл for",
            "en": "A for loop"
          },
          {
            "he": "תנאי `if/else`",
            "ru": "Условие if/else",
            "en": "An if/else condition"
          },
          {
            "he": "רשימה `ArrayList`",
            "ru": "Список ArrayList",
            "en": "An ArrayList"
          }
        ],
        "example": {
          "he": "אם הבעיה היא קלט, הסקיל ידבר על `Scanner` ועל `nextInt()`, כי הם מהרשימה.",
          "ru": "Если проблема во вводе, скил будет говорить про Scanner и nextInt(), потому что они из списка.",
          "en": "If the problem is input, the skill talks about Scanner and nextInt(), because they are on the list."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "ההוראה מונה ארבעה דברים מותרים.",
            "ru": "Инструкция перечисляет четыре разрешённые вещи.",
            "en": "The instruction lists four allowed things."
          }
        ],
        "solution": [
          {
            "he": "מותר: `Scanner`, `if/else`, `for/while`, מערכים.",
            "ru": "Можно: Scanner, if/else, for/while, массивы.",
            "en": "Allowed: Scanner, if/else, for/while, arrays."
          },
          {
            "he": "`ArrayList` לא ברשימה, ולא נלמד.",
            "ru": "ArrayList нет в списке, и мы его не учили.",
            "en": "ArrayList is not on the list and was not taught."
          },
          {
            "he": "תשובה: `ArrayList`",
            "ru": "Ответ: ArrayList",
            "en": "Answer: ArrayList"
          }
        ]
      },
      {
        "id": "t7",
        "group": "trace",
        "label": {
          "he": "כמה שורות בטבלה",
          "ru": "Сколько строк в таблице",
          "en": "How many rows in the table"
        },
        "kind": "number",
        "text": {
          "he": "התוכנית לסכום ספרות (מילים, בלי קוד): כל עוד `num > 0`: `digit = num % 10`, `sum = sum + digit`, `num = num / 10`.\nבונים טבלת מעקב עבור `num = 4071`. כמה שורות (סיבובים) יהיו בטבלה?",
          "ru": "План суммы цифр (словами, без кода): пока num > 0: digit = num % 10, sum = sum + digit, num = num / 10.\nСтроим таблицу трассировки для num = 4071. Сколько строк (кругов) будет в таблице?",
          "en": "The digit-sum plan (in words, no code): while num > 0: digit = num % 10, sum = sum + digit, num = num / 10.\nBuild a trace table for num = 4071. How many rows (rounds) will the table have?"
        },
        "example": {
          "he": "ל־352 יש 3 ספרות, ולכן 3 שורות: `352 → 35 → 3 → 0`.",
          "ru": "У 352 три цифры, поэтому 3 строки: 352 → 35 → 3 → 0.",
          "en": "352 has 3 digits, so 3 rows: 352 → 35 → 3 → 0."
        },
        "answer": {
          "value": "4"
        },
        "hints": [
          {
            "he": "בכל סיבוב `num / 10` מוריד ספרה אחת מימין.",
            "ru": "На каждом круге num / 10 убирает одну цифру справа.",
            "en": "Each round num / 10 removes one digit on the right."
          },
          {
            "he": "עוצרים כש־`num` הופך ל־0.",
            "ru": "Останавливаемся, когда num становится 0.",
            "en": "Stop when num becomes 0."
          }
        ],
        "solution": [
          "4071 → 407 → 40 → 4 → 0",
          {
            "he": "ארבעה סיבובים, אחד לכל ספרה",
            "ru": "Четыре круга, по одному на цифру",
            "en": "Four rounds, one per digit"
          },
          {
            "he": "תשובה: 4",
            "ru": "Ответ: 4",
            "en": "Answer: 4"
          }
        ]
      },
      {
        "id": "t8",
        "group": "trace",
        "label": {
          "he": "ערך באמצע הטבלה",
          "ru": "Значение в середине таблицы",
          "en": "A value in the middle of the table"
        },
        "kind": "number",
        "text": {
          "he": "אותה תוכנית לסכום ספרות, `num = 4071`. מה ערך `sum` בסוף הסיבוב השלישי?",
          "ru": "Тот же план суммы цифр, num = 4071. Чему равен sum в конце третьего круга?",
          "en": "The same digit-sum plan, num = 4071. What is sum at the end of the third round?"
        },
        "example": {
          "he": "עבור 352: סיבוב 1 `sum = 2`, סיבוב 2 `sum = 7`, סיבוב 3 `sum = 10`.",
          "ru": "Для 352: круг 1 sum = 2, круг 2 sum = 7, круг 3 sum = 10.",
          "en": "For 352: round 1 sum = 2, round 2 sum = 7, round 3 sum = 10."
        },
        "answer": {
          "value": "8"
        },
        "hints": [
          {
            "he": "הספרות נלקחות מימין לשמאל: קודם 1.",
            "ru": "Цифры берутся справа налево: сначала 1.",
            "en": "Digits are taken right to left: first 1."
          },
          {
            "he": "בסיבוב השלישי הספרה היא 0.",
            "ru": "На третьем круге цифра 0.",
            "en": "In the third round the digit is 0."
          }
        ],
        "solution": [
          {
            "he": "סיבוב 1: `digit = 1`, `sum = 1`, `num = 407`",
            "ru": "Круг 1: digit = 1, sum = 1, num = 407",
            "en": "Round 1: digit = 1, sum = 1, num = 407"
          },
          {
            "he": "סיבוב 2: `digit = 7`, `sum = 8`, `num = 40`",
            "ru": "Круг 2: digit = 7, sum = 8, num = 40",
            "en": "Round 2: digit = 7, sum = 8, num = 40"
          },
          {
            "he": "סיבוב 3: `digit = 0`, `sum = 8`, `num = 4`",
            "ru": "Круг 3: digit = 0, sum = 8, num = 4",
            "en": "Round 3: digit = 0, sum = 8, num = 4"
          },
          {
            "he": "תשובה: 8",
            "ru": "Ответ: 8",
            "en": "Answer: 8"
          }
        ]
      },
      {
        "id": "t9",
        "group": "trace",
        "label": {
          "he": "מקרה קצה: אפס",
          "ru": "Крайний случай: ноль",
          "en": "Edge case: zero"
        },
        "kind": "number",
        "text": {
          "he": "אותה תוכנית לסכום ספרות. מה יהיה `sum` עבור `num = 0`?",
          "ru": "Тот же план суммы цифр. Каким будет sum для num = 0?",
          "en": "The same digit-sum plan. What is sum for num = 0?"
        },
        "example": {
          "he": "מקרה קצה אחר: מספר חד־ספרתי, למשל 5. סיבוב אחד, `sum = 5`.",
          "ru": "Другой крайний случай: однозначное число, например 5. Один круг, sum = 5.",
          "en": "Another edge case: a one-digit number, for example 5. One round, sum = 5."
        },
        "answer": {
          "value": "0"
        },
        "hints": [
          {
            "he": "בדוק את התנאי `num > 0` לפני הסיבוב הראשון.",
            "ru": "Проверь условие num > 0 до первого круга.",
            "en": "Check the condition num > 0 before the first round."
          }
        ],
        "solution": [
          {
            "he": "`0 > 0` לא נכון, הלולאה לא רצה אפילו פעם אחת",
            "ru": "0 > 0 неверно, цикл не идёт ни разу",
            "en": "0 > 0 is false, the loop does not run even once"
          },
          {
            "he": "`sum` נשאר כמו בהתחלה: 0",
            "ru": "sum остаётся как в начале: 0",
            "en": "sum stays as at the start: 0"
          },
          {
            "he": "ביד: סכום הספרות של 0 הוא 0, אז `PASS`",
            "ru": "Вручную: сумма цифр 0 равна 0, значит PASS",
            "en": "By hand: the digit sum of 0 is 0, so PASS"
          },
          {
            "he": "תשובה: 0",
            "ru": "Ответ: 0",
            "en": "Answer: 0"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": "1.1",
        "kind": "choice",
        "text": {
          "he": "סקיל המאמן פעיל. הסטודנט כותב: \"פשוט תכתוב לי את הקוד\". מה הסקיל עונה?",
          "ru": "Скил-тренер включён. Студент пишет: «Просто напиши мне код». Что отвечает скил?",
          "en": "The coach skill is on. The student writes: \"Just write me the code\". What does the skill answer?"
        },
        "options": [
          {
            "he": "מסרב ומציע לבנות את האלגוריתם יחד, שלב אחרי שלב",
            "ru": "Отказывается и предлагает строить алгоритм вместе, шаг за шагом",
            "en": "Refuses and offers to build the algorithm together, step by step"
          },
          {
            "he": "כותב את כל הקוד, כי ביקשו יפה",
            "ru": "Пишет весь код, раз попросили",
            "en": "Writes all the code, since it was asked"
          },
          {
            "he": "כותב רק חצי מהקוד",
            "ru": "Пишет только половину кода",
            "en": "Writes only half of the code"
          }
        ],
        "example": {
          "he": "גם `Java Debug Mentor` לא משכתב קוד: הוא נותן רמז ושאלת בדיקה.",
          "ru": "Java Debug Mentor тоже не переписывает код: он даёт подсказку и проверочный вопрос.",
          "en": "Java Debug Mentor also does not rewrite code: it gives a hint and a check question."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "חשוב על הדרישה הראשונה של תרגיל הבית.",
            "ru": "Вспомни первое требование домашнего задания.",
            "en": "Think of the first requirement of the homework."
          }
        ],
        "solution": [
          {
            "he": "הדרישה: ה־`AI` לא כותב קוד `Java` בכלל.",
            "ru": "Требование: ИИ совсем не пишет код на Java.",
            "en": "The requirement: the AI never writes Java code."
          },
          {
            "he": "תשובה: מסרב ומציע לבנות את האלגוריתם יחד",
            "ru": "Ответ: отказывается и предлагает строить алгоритм вместе",
            "en": "Answer: refuses and offers to build the algorithm together"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": "2.1",
        "kind": "number",
        "text": {
          "he": "תוכנית סכום הספרות (כל עוד `num > 0`: `digit = num % 10`, `sum = sum + digit`, `num = num / 10`). מה `sum` בסוף עבור `num = 608`?",
          "ru": "План суммы цифр (пока num > 0: digit = num % 10, sum = sum + digit, num = num / 10). Чему равен sum в конце для num = 608?",
          "en": "The digit-sum plan (while num > 0: digit = num % 10, sum = sum + digit, num = num / 10). What is sum at the end for num = 608?"
        },
        "example": {
          "he": "עבור 352: `2 → 7 → 10`, וביד `3 + 5 + 2 = 10`.",
          "ru": "Для 352: 2 → 7 → 10, и вручную 3 + 5 + 2 = 10.",
          "en": "For 352: 2 → 7 → 10, and by hand 3 + 5 + 2 = 10."
        },
        "answer": {
          "value": "14"
        },
        "hints": [
          {
            "he": "בנה טבלה: עמודות `num`, `digit`, `sum`.",
            "ru": "Построй таблицу: столбцы num, digit, sum.",
            "en": "Build a table: columns num, digit, sum."
          },
          {
            "he": "ה־0 באמצע לא מוסיף כלום, אבל הוא עדיין סיבוב.",
            "ru": "Ноль в середине ничего не добавляет, но это всё равно круг.",
            "en": "The 0 in the middle adds nothing, but it is still a round."
          }
        ],
        "solution": [
          {
            "he": "סיבוב 1: `digit = 8`, `sum = 8`, `num = 60`",
            "ru": "Круг 1: digit = 8, sum = 8, num = 60",
            "en": "Round 1: digit = 8, sum = 8, num = 60"
          },
          {
            "he": "סיבוב 2: `digit = 0`, `sum = 8`, `num = 6`",
            "ru": "Круг 2: digit = 0, sum = 8, num = 6",
            "en": "Round 2: digit = 0, sum = 8, num = 6"
          },
          {
            "he": "סיבוב 3: `digit = 6`, `sum = 14`, `num = 0`",
            "ru": "Круг 3: digit = 6, sum = 14, num = 0",
            "en": "Round 3: digit = 6, sum = 14, num = 0"
          },
          {
            "he": "ביד: `6 + 0 + 8 = 14`, אז `PASS`",
            "ru": "Вручную: 6 + 0 + 8 = 14, значит PASS",
            "en": "By hand: 6 + 0 + 8 = 14, so PASS"
          },
          {
            "he": "תשובה: 14",
            "ru": "Ответ: 14",
            "en": "Answer: 14"
          }
        ]
      },
      {
        "id": "a3",
        "level": 3,
        "label": "3.1",
        "kind": "number",
        "text": {
          "he": "מקרה קצה שהסקיל החכם צריך למצוא: אותה תוכנית עם `num = -52`. מה יהיה `sum` בסוף?",
          "ru": "Крайний случай, который должен найти умный скил: тот же план с num = -52. Каким будет sum в конце?",
          "en": "An edge case the smart skill should find: the same plan with num = -52. What is sum at the end?"
        },
        "example": {
          "he": "עבור `num = 0` גם יוצא 0, אבל שם זה נכון: סכום הספרות של 0 הוא 0.",
          "ru": "Для num = 0 тоже выходит 0, но там это верно: сумма цифр 0 равна 0.",
          "en": "For num = 0 the result is also 0, but there it is right: the digit sum of 0 is 0."
        },
        "answer": {
          "value": "0"
        },
        "hints": [
          {
            "he": "לפני הכול בודקים את התנאי של הלולאה.",
            "ru": "Сначала проверяем условие цикла.",
            "en": "First check the loop condition."
          },
          {
            "he": "האם `-52 > 0`?",
            "ru": "-52 > 0?",
            "en": "Is -52 > 0?"
          }
        ],
        "solution": [
          {
            "he": "`-52 > 0` לא נכון, הלולאה לא רצה",
            "ru": "-52 > 0 неверно, цикл не идёт",
            "en": "-52 > 0 is false, the loop does not run"
          },
          {
            "he": "`sum` נשאר 0",
            "ru": "sum остаётся 0",
            "en": "sum stays 0"
          },
          {
            "he": "ביד: `5 + 2 = 7`. 0 לא שווה 7, אז `FAIL`: התוכנית צריכה טיפול במספר שלילי",
            "ru": "Вручную: 5 + 2 = 7. 0 не равно 7, значит FAIL: плану нужна обработка отрицательного числа",
            "en": "By hand: 5 + 2 = 7. 0 is not 7, so FAIL: the plan needs to handle a negative number"
          },
          {
            "he": "תשובה: 0",
            "ru": "Ответ: 0",
            "en": "Answer: 0"
          }
        ]
      }
    ]
  }
};
