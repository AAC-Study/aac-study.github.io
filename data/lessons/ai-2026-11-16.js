/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Java codes checked with javac/java: syntax error message, endless loop compiles, invented import/method fail, even-sum prints 25, i<10 prints 9 numbers. Codes in t2/t3 are made-up stand-ins for the class codes. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["ai-2026-11-16"] = {
  "id": "ai-2026-11-16",
  "subject": "ai",
  "date": "2026-11-16",
  "title": {
    "he": "הזיות של בינה מלאכותית ו־`NotebookLM`",
    "ru": "Галлюцинации ИИ и NotebookLM",
    "en": "AI hallucinations and NotebookLM"
  },
  "summary": {
    "he": "למה הבינה המלאכותית \"הוזה\" בקוד, שלושה סוגי הזיות, תרגיל ב־`IntelliJ`: להריץ קוד ולהחליט איזו בעיה יש בו, הוראה קבועה ל־`Gemini` \"אם אינך יודע, אל תנחש\", והכלי `NotebookLM`: מחברות, מקורות, מפת חשיבה וכרטיסיות.",
    "ru": "Почему ИИ «галлюцинирует» в коде, три вида галлюцинаций, упражнение в IntelliJ: запустить код и решить, какая в нём проблема, постоянная инструкция для Gemini «если не знаешь, не угадывай», и инструмент NotebookLM: блокноты, источники, карта мыслей и карточки.",
    "en": "Why AI \"hallucinates\" in code, three kinds of hallucinations, an IntelliJ exercise: run code and decide what is wrong with it, a standing instruction for Gemini \"if you do not know, do not guess\", and the NotebookLM tool: notebooks, sources, a mind map and flashcards."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "מה זו הזיה של בינה מלאכותית",
        "ru": "Что такое галлюцинация ИИ",
        "en": "What an AI hallucination is"
      },
      "text": {
        "he": "לוקחים קוד מהבינה המלאכותית, מעתיקים אותו, ומקבלים שגיאה, לולאה שלא נגמרת או תשובה לא הגיונית. לזה קוראים הזיה: המודל ממציא פקודות, ספריות או לוגיקה, ומציג אותן בביטחון.\nלמה זה קורה?\n• הוא רוצה לרצות אותנו, ולכן תמיד נותן תשובה.\n• הוא מוצא משהו שנראה נכון בתחביר ואומר \"ננסה\". אם לא עבד: \"סליחה, אני מצטער, הנה קוד חדש\", ושוב, ושוב.\n• יצירת הקוד מבוססת על השלמה סטטיסטית: המודל מנחש מה הכי סביר שיבוא עכשיו.",
        "ru": "Берём код у ИИ, копируем и получаем ошибку, бесконечный цикл или нелогичный ответ. Это называется галлюцинация: модель придумывает команды, библиотеки или логику и подаёт их уверенно.\nПочему так бывает?\n• Модель хочет нам угодить, поэтому всегда что-то отвечает.\n• Она находит что-то, что выглядит правильно по синтаксису, и говорит «попробуем». Не сработало: «Извините, вот новый код». И снова, и снова.\n• Код создаётся статистическим дополнением: модель угадывает, что вероятнее всего идёт дальше.",
        "en": "We take code from the AI, copy it, and get an error, a loop that never ends, or an answer that makes no sense. This is called a hallucination: the model invents commands, libraries or logic and presents them with confidence.\nWhy does it happen?\n• It wants to please us, so it always gives an answer.\n• It finds something that looks right syntactically and says \"let's try\". If it fails: \"Sorry, I apologize, here is new code\", again and again.\n• Code generation is based on statistical completion: the model guesses what is most likely to come next."
      },
      "why": {
        "he": "המודל לא \"יודע\" אם ספרייה קיימת. הוא בונה תשובה שנשמעת סבירה לפי אנלוגיה למקורות שראה. לכן שם שנשמע נכון יכול להיות ממוצא לגמרי.",
        "ru": "Модель не «знает», есть ли такая библиотека. Она строит ответ, который звучит похоже, по аналогии с тем, что видела. Поэтому имя, которое звучит правильно, может быть полностью выдуманным.",
        "en": "The model does not \"know\" whether a library exists. It builds an answer that sounds likely, by analogy with sources it has seen. So a name that sounds right can be completely invented."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "מה זה `API`",
        "ru": "Что такое API",
        "en": "What an API is"
      },
      "text": {
        "he": "`API` = להביא נתונים ממקום אחר. דוגמה מהשיעור: בפרויקט צריך שהמשתמש יקליד עיר או יישוב (למשל כפר קטן). לא נכתוב בעצמנו את כל השמות של כל הערים והכפרים, אלא נביא את הרשימה ממקור קיים דרך `API`.\nכאן המודל אוהב להזות: הוא יכול להמציא ספרייה או פונקציה של `API` שנשמעת הגיונית, אבל לא קיימת.",
        "ru": "API = получать данные из другого места. Пример с урока: в проекте пользователь должен ввести город или посёлок (например, маленькую деревню). Мы не будем сами писать названия всех городов и деревень, а возьмём список из готового источника через API.\nЗдесь модель любит галлюцинировать: она может придумать библиотеку или функцию API, которая звучит логично, но не существует.",
        "en": "API = getting data from another place. Example from class: in a project the user has to type a city or village (say, a small village). We will not write the names of all cities and villages ourselves; we take the list from an existing source through an API.\nThis is where the model likes to hallucinate: it can invent an API library or function that sounds logical but does not exist."
      },
      "why": {
        "he": "ספרייה חיצונית היא קוד שמישהו אחר כתב. אם היא לא קיימת באמת, שום תיקון בקוד שלנו לא יעזור, וקל להתבלבל ולחפש את הטעות במקום הלא נכון.",
        "ru": "Внешняя библиотека это код, который написал кто-то другой. Если её на самом деле нет, никакая правка нашего кода не поможет. И легко запутаться и искать ошибку не там.",
        "en": "An external library is code someone else wrote. If it does not really exist, no fix in our own code will help, and it is easy to get confused and look for the mistake in the wrong place."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "שלושה סוגי הזיות",
        "ru": "Три вида галлюцинаций",
        "en": "Three kinds of hallucinations"
      },
      "text": {
        "he": "מהשקף:\n1. ספרייה שלא קיימת (`Package Hallucination`): המודל \"מוסיף\" ספרייה שנראית לו מתאימה.\n2. הזיה לוגית (`Logic Hallucination`): הקוד מתקמפל, אבל הלוגיקה בתוך התנאי או בתוך הלולאה לא נכונה.\n3. הזיית `API`: שימוש במחלקה או פונקציה חיצונית שלא קיימת.\nבתרגיל בכיתה בחרנו לכל קוד אחת משלוש תשובות: משהו שלא קיים, תחביר לא נכון, או לוגיקה לא נכונה (התחביר נכון, אבל התוכנית לא עושה מה שצריך).",
        "ru": "Со слайда:\n1. Библиотека, которой нет (Package Hallucination): модель «добавляет» библиотеку, которая ей кажется подходящей.\n2. Логическая галлюцинация (Logic Hallucination): код компилируется, но логика внутри условия или цикла неправильная.\n3. Галлюцинация API: используется внешний класс или функция, которых нет.\nВ упражнении для каждого кода выбирали один из трёх ответов: чего-то нет, синтаксис неправильный, или логика неправильная (синтаксис правильный, но программа делает не то).",
        "en": "From the slide:\n1. A library that does not exist (Package Hallucination): the model \"adds\" a library that seems right to it.\n2. A logic hallucination (Logic Hallucination): the code compiles, but the logic inside the condition or the loop is wrong.\n3. An API hallucination: using an external class or function that does not exist.\nIn the class exercise, for each code we chose one of three answers: something does not exist, the syntax is wrong, or the logic is wrong (the syntax is fine but the program does not do what it should)."
      },
      "why": {
        "he": "הסוג אומר איפה לחפש: משהו לא קיים → בודקים בתיעוד שהספרייה או הפונקציה קיימות. תחביר → `IntelliJ` מסמן ולא מקמפל. לוגיקה → הקוד רץ, ולכן רק בדיקה של התוצאה תגלה את הבעיה.",
        "ru": "Вид подсказывает, где искать: чего-то нет → проверяем в документации, есть ли такая библиотека или функция. Синтаксис → IntelliJ подчёркивает и не компилирует. Логика → код запускается, поэтому проблему покажет только проверка результата.",
        "en": "The kind tells you where to look: something does not exist → check the docs that the library or function exists. Syntax → IntelliJ marks it and does not compile. Logic → the code runs, so only checking the result will show the problem."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל בחדרים: להריץ ולהחליט",
        "ru": "Упражнение в комнатах: запустить и решить",
        "en": "Breakout-room task: run and decide"
      },
      "text": {
        "he": "קיבלנו קטעי קוד, הרצנו אותם ב־`IntelliJ` והחלטנו איזו הזיה יש בכל אחד. התשובות בכיתה:\n• קוד 1: הזיה. הוא משתמש בספרייה של `String` שלא קיימת. אין כזה דבר, ולכן אנחנו מתקמפלים ולא מבינים מה קרה.\n• קוד 2: התנאי נכתב כמו `if (grade >= 60 && <= 100)`. כאן התחביר לא נכון: אחרי `&&` צריך שוב את המשתנה, `grade <= 100`.\n• קוד 3: הקומפילציה עברה, אין שגיאות תחביר, אבל בהרצה נתקענו בלולאה אינסופית. זו שגיאה לוגית.",
        "ru": "Мы получили куски кода, запустили их в IntelliJ и решили, какая галлюцинация в каждом. Ответы на уроке:\n• Код 1: галлюцинация. Он использует библиотеку для String, которой нет. Такой вещи нет, поэтому компилируем и не понимаем, что случилось.\n• Код 2: условие написано как `if (grade >= 60 && <= 100)`. Здесь неправильный синтаксис: после && снова нужна переменная, `grade <= 100`.\n• Код 3: компиляция прошла, ошибок синтаксиса нет, но при запуске застряли в бесконечном цикле. Это логическая ошибка.",
        "en": "We got pieces of code, ran them in IntelliJ and decided which hallucination each one has. The answers in class:\n• Code 1: a hallucination. It uses a String library that does not exist. There is no such thing, so we compile and do not understand what happened.\n• Code 2: the condition is written like `if (grade >= 60 && <= 100)`. Here the syntax is wrong: after && you need the variable again, `grade <= 100`.\n• Code 3: compilation passed, no syntax errors, but when running we got stuck in an endless loop. That is a logic error."
      },
      "math": [
        "if (grade >= 60 && <= 100)        // error: illegal start of expression",
        "if (grade >= 60 && grade <= 100)  // correct"
      ],
      "why": {
        "he": "בשגיאה לוגית `IntelliJ` לא יעזור: מבחינתו הכול תקין. לכן אחרי שמעתיקים קוד מהבינה המלאכותית תמיד מריצים ובודקים את התוצאה בעצמנו.",
        "ru": "При логической ошибке IntelliJ не поможет: для него всё в порядке. Поэтому после копирования кода от ИИ всегда запускаем и сами проверяем результат.",
        "en": "With a logic error IntelliJ will not help: as far as it knows, everything is fine. So after copying code from AI, always run it and check the result yourself."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "לקרוא את הודעת השגיאה",
        "ru": "Читать сообщение об ошибке",
        "en": "Read the error message"
      },
      "text": {
        "he": "בתרגיל `IntelliJ` הראה `illegal start of expression`. `expression` = ביטוי. צריך לדעת לקרוא את ההודעה: היא מדברת על ביטוי שנכתב לא נכון במקום מסוים, ולא תמיד אומרת לנו מה סוג הבעיה. ההודעה לא מחליטה בשבילנו, אנחנו מחליטים.",
        "ru": "В упражнении IntelliJ показал `illegal start of expression`. expression = выражение. Нужно уметь читать сообщение: оно говорит о выражении, которое написано неправильно в каком-то месте, и не всегда говорит, какой это вид проблемы. Сообщение не решает за нас, решаем мы.",
        "en": "In the exercise IntelliJ showed `illegal start of expression`. expression = an expression. You need to know how to read the message: it talks about an expression written wrong at some spot, and does not always tell you what kind of problem it is. The message does not decide for us; we decide."
      },
      "why": {
        "he": "בדקנו: בדיוק התנאי `grade >= 60 && <= 100` נותן ב־`Java` את ההודעה `illegal start of expression`, כי אחרי `&&` המהדר מצפה לביטוי שלם ומוצא רק `<=`.",
        "ru": "Мы проверили: именно условие `grade >= 60 && <= 100` даёт в Java сообщение illegal start of expression, потому что после && компилятор ждёт целое выражение, а находит только <=.",
        "en": "We checked: exactly the condition `grade >= 60 && <= 100` gives the message illegal start of expression in Java, because after && the compiler expects a whole expression and finds only <=."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "הוראה קבועה ל־`Gemini`: אל תנחש",
        "ru": "Постоянная инструкция для Gemini: не угадывай",
        "en": "A standing instruction for Gemini: do not guess"
      },
      "text": {
        "he": "בהגדרות של `Gemini` אפשר לשמור הוראה שהוא יזכור בכל שיחה. ההוראה מהשיעור, בערך: \"אם אינך יודע את התשובה, אל תנחש. תגיד שאינך יודע, ופנה אותי למודל אחר.\"\nכך, כשאין לו תשובה, הוא יגיד את האמת במקום להמציא.",
        "ru": "В настройках Gemini можно сохранить инструкцию, которую он будет помнить в каждом чате. Инструкция с урока, примерно: «Если не знаешь ответа, не угадывай. Скажи, что не знаешь, и направь меня к другой модели».\nТак, когда у него нет ответа, он скажет правду, а не будет выдумывать.",
        "en": "In the Gemini settings you can save an instruction it will remember in every chat. The instruction from class, roughly: \"If you do not know the answer, do not guess. Say that you do not know, and refer me to another model.\"\nThis way, when it has no answer, it tells the truth instead of making something up."
      },
      "why": {
        "he": "המודל ממציא כדי לרצות אותנו. הוראה מפורשת שמותר לו להגיד \"לא יודע\" מורידה את הלחץ \"לתת תשובה בכל מחיר\".",
        "ru": "Модель выдумывает, чтобы нам угодить. Ясная инструкция, что можно сказать «не знаю», убирает давление «ответить любой ценой».",
        "en": "The model invents things to please us. A clear instruction that it may say \"I don't know\" removes the pressure to \"answer at any cost\"."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "`NotebookLM`: מחברות ומקורות",
        "ru": "NotebookLM: блокноты и источники",
        "en": "NotebookLM: notebooks and sources"
      },
      "text": {
        "he": "כלי יעיל לסטודנטים, ומומלץ להתחיל להשתמש בו.\n• הוא בנוי ממחברות. לכל מחברת יש נושא משלה.\n• למחברת מעלים מקורות: קבצים, מצגות, ספרי לימוד, קבצים מ־`Drive`, אתרים. בשיעור הועלו שני קובצי `PDF` של מערכות הפעלה.\n• בצד של המקורות יש סימון ליד כל מקור. כדי שיתייחס רק לקובץ אחד, מורידים את הסימון מהשני.\n• הוא עונה רק מתוך המקורות שלנו. אם רוצים מידע מהאינטרנט, מעלים אותו כמקור.\n• עד 50 מקורות במחברת אחת.",
        "ru": "Полезный инструмент для студентов, советуют начать им пользоваться.\n• Он состоит из блокнотов. У каждого блокнота своя тема.\n• В блокнот загружают источники: файлы, презентации, учебники, файлы из Drive, сайты. На уроке загрузили два PDF по операционным системам.\n• В списке источников возле каждого стоит галочка. Чтобы он смотрел только на один файл, снимаем галочку со второго.\n• Он отвечает только по нашим источникам. Нужна информация из интернета: загружаем её как источник.\n• До 50 источников в одном блокноте.",
        "en": "A useful tool for students, and you are encouraged to start using it.\n• It is made of notebooks. Each notebook has its own topic.\n• You upload sources to a notebook: files, presentations, textbooks, files from Drive, websites. In class two PDFs on operating systems were uploaded.\n• In the sources list each source has a checkbox. To make it use only one file, uncheck the other one.\n• It answers only from our sources. If you want information from the internet, upload it as a source.\n• Up to 50 sources in one notebook."
      },
      "why": {
        "he": "זה קשור ישר להזיות: כשהמודל עונה רק מתוך החומר שנתנו לו, יש לו הרבה פחות מקום להמציא, ואפשר לבדוק כל תשובה מול המקור.",
        "ru": "Это прямо связано с галлюцинациями: когда модель отвечает только по материалу, который мы дали, ей гораздо меньше места выдумывать, и каждый ответ можно сверить с источником.",
        "en": "This is directly tied to hallucinations: when the model answers only from material we gave it, it has much less room to invent, and every answer can be checked against the source."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מה אפשר ליצור במחברת",
        "ru": "Что можно создать в блокноте",
        "en": "What you can create in a notebook"
      },
      "text": {
        "he": "• שאלות: הוא מציע שאלות על החומר (למשל \"מהן בעיות הזיכרון?\", \"איך עובדים אלגוריתמי תזמון?\") ומסביר.\n• סקירה קולית: מעין פודקאסט על החומר.\n• מפת חשיבה: מחלק את החומר לנושאים ותתי נושאים. בשיעור: תהליכים, חוטים (`threads`), תקשורת בין תהליכים, תזמון תהליכים, וכל אחד יורד לפרטים.\n• כרטיסיות (כרטיסי עזר): שאלה בצד אחד, ולחיצה נותנת תשובה והסבר.\n• בוחן.\n• תשובה טובה בצ׳אט אפשר לשמור כפתק, ואחר כך להוסיף את הפתק כמקור נוסף.",
        "ru": "• Вопросы: он предлагает вопросы по материалу (например, «Какие бывают проблемы с памятью?», «Как работают алгоритмы планирования?») и объясняет.\n• Аудиообзор: что-то вроде подкаста по материалу.\n• Карта мыслей: делит материал на темы и подтемы. На уроке: процессы, потоки (threads), связь между процессами, планирование процессов, и каждая тема идёт вглубь.\n• Карточки: вопрос с одной стороны, по нажатию ответ и объяснение.\n• Тест.\n• Хороший ответ в чате можно сохранить как заметку, а потом добавить заметку как ещё один источник.",
        "en": "• Questions: it suggests questions on the material (for example \"What are the memory problems?\", \"How do scheduling algorithms work?\") and explains.\n• Audio overview: a kind of podcast about the material.\n• Mind map: splits the material into topics and subtopics. In class: processes, threads, communication between processes, process scheduling, and each one goes into detail.\n• Flashcards: a question on one side; a click gives the answer and an explanation.\n• A quiz.\n• A good answer in the chat can be saved as a note, and then the note can be added as another source."
      },
      "why": {
        "he": "כרטיסיות ובוחן מכריחים אותנו להיזכר בתשובה לפני שרואים אותה, וזה עוזר לזכור יותר מקריאה חוזרת של סיכום.",
        "ru": "Карточки и тест заставляют вспомнить ответ, прежде чем его увидеть. Это помогает запомнить лучше, чем перечитывать конспект.",
        "en": "Flashcards and a quiz make us recall the answer before seeing it, which helps memory more than re-reading a summary."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "משימה: סיכום → `PDF` → `NotebookLM`",
        "ru": "Задание: конспект → PDF → NotebookLM",
        "en": "Task: summary → PDF → NotebookLM"
      },
      "text": {
        "he": "1. ב־`ChatGPT` או ב־`Gemini` מבקשים סיכום על נושא כלשהו (לא חייב להיות מהקורס. בשיעור, למשל, היסטוריה של מלחמת העולם, או איך להרכיב מחשב).\n2. כשמורידים את הסיכום ל־`Word`, לא תמיד הוא נראה טוב. לכן שומרים אותו כ־`PDF`.\n3. מעלים את ה־`PDF` כמקור ל־`NotebookLM`.\n4. יוצרים ממנו כרטיסיות, מפת חשיבה או בוחן.\nאם העברית יוצאת הפוכה, משתמשים בסימנייה `RTL` מהשבוע שעבר: לחיצה, והטקסט מסודר מימין לשמאל.",
        "ru": "1. В ChatGPT или Gemini просим конспект на любую тему (не обязательно из курса. На уроке, например, история мировой войны или как собрать компьютер).\n2. Если скачать конспект в Word, он не всегда выглядит хорошо. Поэтому сохраняем его как PDF.\n3. Загружаем PDF как источник в NotebookLM.\n4. Создаём по нему карточки, карту мыслей или тест.\nЕсли иврит выходит перевёрнутым, используем закладку RTL с прошлой недели: одно нажатие, и текст идёт справа налево.",
        "en": "1. In ChatGPT or Gemini ask for a summary on any topic (it does not have to be from the course. In class, for example, the history of the world war, or how to build a computer).\n2. When you download the summary to Word, it does not always look good. So save it as a PDF.\n3. Upload the PDF as a source to NotebookLM.\n4. Create flashcards, a mind map or a quiz from it.\nIf the Hebrew comes out reversed, use the RTL bookmark from last week: one click and the text runs right to left."
      },
      "why": {
        "he": "`PDF` שומר את העיצוב כמו שהוא. כך `NotebookLM` קורא את הטקסט נכון, גם כשיש עברית ואנגלית יחד.",
        "ru": "PDF сохраняет оформление как есть. Так NotebookLM читает текст правильно, даже когда иврит и английский вместе.",
        "en": "A PDF keeps the layout as it is. That way NotebookLM reads the text correctly, even with Hebrew and English together."
      }
    },
    {
      "kind": "faq",
      "q": {
        "he": "למה הבינה המלאכותית מתנצלת ונותנת קוד חדש שוב ושוב, והוא עדיין לא עובד?",
        "ru": "Почему ИИ извиняется и снова и снова даёт новый код, а он всё равно не работает?",
        "en": "Why does the AI apologize and give new code again and again, and it still does not work?"
      },
      "a": {
        "he": "כי הוא לא בודק את הקוד באמת, הוא רק משלים את מה שנראה סביר. אם הבעיה היא ספרייה שלא קיימת או לוגיקה לא נכונה, עוד ניסיון \"דומה\" לא יעזור. עדיף לעצור, להריץ בעצמנו, לקרוא את השגיאה ולהחליט איזה סוג בעיה זו, ואז לבקש תיקון מדויק.",
        "ru": "Потому что он на самом деле не проверяет код, а только дополняет то, что выглядит вероятным. Если проблема в библиотеке, которой нет, или в неправильной логике, ещё одна «похожая» попытка не поможет. Лучше остановиться, запустить самим, прочитать ошибку, решить, какой это вид проблемы, и тогда попросить точное исправление.",
        "en": "Because it does not really test the code; it only completes what looks likely. If the problem is a library that does not exist or wrong logic, another \"similar\" attempt will not help. Better to stop, run it yourself, read the error, decide what kind of problem it is, and then ask for a precise fix."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "הזיה",
        "ru": "Галлюцинация",
        "en": "Hallucination"
      },
      "text": {
        "he": "המודל ממציא בביטחון: פקודה, ספרייה או לוגיקה. הסיבה: השלמה סטטיסטית ורצון לרצות.",
        "ru": "Модель уверенно выдумывает: команду, библиотеку или логику. Причина: статистическое дополнение и желание угодить.",
        "en": "The model invents with confidence: a command, a library or logic. Cause: statistical completion and wanting to please."
      }
    },
    {
      "title": {
        "he": "שלושה סוגים",
        "ru": "Три вида",
        "en": "Three kinds"
      },
      "text": {
        "he": "לא קיים (ספרייה או `API`), תחביר, לוגיקה. לוגיקה: מתקמפל, אבל התוצאה לא נכונה או לולאה אינסופית.",
        "ru": "Нет такого (библиотека или API), синтаксис, логика. Логика: компилируется, но результат неверный или бесконечный цикл.",
        "en": "Does not exist (library or API), syntax, logic. Logic: compiles, but the result is wrong or the loop never ends."
      }
    },
    {
      "title": {
        "he": "`NotebookLM`",
        "ru": "NotebookLM",
        "en": "NotebookLM"
      },
      "text": {
        "he": "מחברת לכל נושא, עד 50 מקורות, עונה רק מהמקורות. כרטיסיות, מפת חשיבה, בוחן, סקירה קולית.",
        "ru": "Блокнот на тему, до 50 источников, отвечает только по источникам. Карточки, карта мыслей, тест, аудиообзор.",
        "en": "A notebook per topic, up to 50 sources, answers only from the sources. Flashcards, mind map, quiz, audio overview."
      }
    }
  ],
  "tasks": {
    "groups": {
      "types": {
        "he": "איזו הזיה יש בקוד?",
        "ru": "Какая галлюцинация в коде?",
        "en": "Which hallucination is in the code?"
      },
      "nlm": {
        "he": "`NotebookLM`",
        "ru": "NotebookLM",
        "en": "NotebookLM"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "types",
        "label": {
          "he": "תנאי עם וגם",
          "ru": "Условие с «и»",
          "en": "A condition with and"
        },
        "kind": "choice",
        "text": {
          "he": "כמו קוד 2 מהשיעור. איזו בעיה יש בקוד?\n```\nScanner sc = new Scanner(System.in);\nint grade = sc.nextInt();\nif (grade >= 60 && <= 100) {\n    System.out.println(\"pass\");\n}\n```\n",
          "ru": "Как код 2 с урока. Какая проблема в коде?\n```\nScanner sc = new Scanner(System.in);\nint grade = sc.nextInt();\nif (grade >= 60 && <= 100) {\n    System.out.println(\"pass\");\n}\n```\n",
          "en": "Like code 2 from class. What is the problem in the code?\n```\nScanner sc = new Scanner(System.in);\nint grade = sc.nextInt();\nif (grade >= 60 && <= 100) {\n    System.out.println(\"pass\");\n}\n```\n"
        },
        "options": [
          {
            "he": "ספרייה או פונקציה שלא קיימת",
            "ru": "Библиотека или функция, которой нет",
            "en": "A library or function that does not exist"
          },
          {
            "he": "שגיאת תחביר",
            "ru": "Ошибка синтаксиса",
            "en": "A syntax error"
          },
          {
            "he": "שגיאה לוגית",
            "ru": "Логическая ошибка",
            "en": "A logic error"
          }
        ],
        "example": {
          "he": "`int x = 5` בלי `;` בסוף: הקוד לא מתקמפל, וזו שגיאת תחביר.",
          "ru": "int x = 5 без ; в конце: код не компилируется, это ошибка синтаксиса.",
          "en": "int x = 5 without ; at the end: the code does not compile, and that is a syntax error."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "נסו לקמפל בראש: האם `Java` מבין את `&& <= 100`?",
            "ru": "Попробуй скомпилировать в голове: понимает ли Java `&& <= 100`?",
            "en": "Try to compile it in your head: does Java understand `&& <= 100`?"
          },
          {
            "he": "משני הצדדים של `&&` צריך תנאי שלם, עם משתנה.",
            "ru": "С обеих сторон от && нужно целое условие, с переменной.",
            "en": "Both sides of && need a whole condition, with a variable."
          }
        ],
        "solution": [
          {
            "he": "`<= 100` לבד הוא לא תנאי: חסר מה משווים",
            "ru": "<= 100 само по себе не условие: нет того, что сравниваем",
            "en": "<= 100 alone is not a condition: what is compared is missing"
          },
          {
            "he": "המהדר עוצר: `illegal start of expression`",
            "ru": "Компилятор останавливается: illegal start of expression",
            "en": "The compiler stops: illegal start of expression"
          },
          "if (grade >= 60 && grade <= 100)",
          {
            "he": "תשובה: שגיאת תחביר",
            "ru": "Ответ: ошибка синтаксиса",
            "en": "Answer: a syntax error"
          }
        ]
      },
      {
        "id": "t2",
        "group": "types",
        "label": {
          "he": "לולאה שלא נגמרת",
          "ru": "Цикл без конца",
          "en": "A loop that never ends"
        },
        "kind": "choice",
        "text": {
          "he": "כמו קוד 3 מהשיעור (הקוד כאן לדוגמה, לא מהשיעור). הקוד מתקמפל. איזו בעיה יש בו?\n```\nint i = 1;\nwhile (i <= 5) {\n    System.out.println(i);\n}\n```\n",
          "ru": "Как код 3 с урока (код здесь придуман для примера). Код компилируется. Какая в нём проблема?\n```\nint i = 1;\nwhile (i <= 5) {\n    System.out.println(i);\n}\n```\n",
          "en": "Like code 3 from class (this code is a made-up example). The code compiles. What is the problem?\n```\nint i = 1;\nwhile (i <= 5) {\n    System.out.println(i);\n}\n```\n"
        },
        "options": [
          {
            "he": "ספרייה או פונקציה שלא קיימת",
            "ru": "Библиотека или функция, которой нет",
            "en": "A library or function that does not exist"
          },
          {
            "he": "שגיאת תחביר",
            "ru": "Ошибка синтаксиса",
            "en": "A syntax error"
          },
          {
            "he": "שגיאה לוגית",
            "ru": "Логическая ошибка",
            "en": "A logic error"
          }
        ],
        "example": {
          "he": "לולאה שצריכה לספור עד 3 אבל כתוב בה `i--` במקום `i++`: היא מתקמפלת ולא נגמרת. גם זו שגיאה לוגית.",
          "ru": "Цикл должен считать до 3, но в нём i-- вместо i++: компилируется и не кончается. Это тоже логическая ошибка.",
          "en": "A loop that should count to 3 but has i-- instead of i++: it compiles and never ends. That is also a logic error."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "הקוד מתקמפל, אז זו לא שגיאת תחביר.",
            "ru": "Код компилируется, значит, это не ошибка синтаксиса.",
            "en": "The code compiles, so it is not a syntax error."
          },
          {
            "he": "מה קורה ל־`i` בכל סיבוב?",
            "ru": "Что происходит с i на каждом круге?",
            "en": "What happens to i on each round?"
          }
        ],
        "solution": [
          {
            "he": "`i` מתחיל ב־1 ולא משתנה אף פעם",
            "ru": "i начинается с 1 и никогда не меняется",
            "en": "i starts at 1 and never changes"
          },
          {
            "he": "`i <= 5` תמיד נכון → מדפיס 1 בלי סוף",
            "ru": "i <= 5 всегда верно → печатает 1 без конца",
            "en": "i <= 5 is always true → prints 1 forever"
          },
          {
            "he": "תיקון אפשרי: להוסיף `i++;` בתוך הלולאה",
            "ru": "Возможное исправление: добавить i++; внутри цикла",
            "en": "A possible fix: add i++; inside the loop"
          },
          {
            "he": "תשובה: שגיאה לוגית",
            "ru": "Ответ: логическая ошибка",
            "en": "Answer: a logic error"
          }
        ]
      },
      {
        "id": "t3",
        "group": "types",
        "label": {
          "he": "ספרייה של מחרוזות",
          "ru": "Библиотека для строк",
          "en": "A string library"
        },
        "kind": "choice",
        "text": {
          "he": "כמו קוד 1 מהשיעור (שמות הספרייה והפונקציה כאן הומצאו לדוגמה). אין ב־`Java` ספרייה כזו. איזו בעיה יש בקוד?\n```\nimport java.util.StringMagic;\n\nString text = \"hello world\";\nSystem.out.println(StringMagic.reverseWords(text));\n```\n",
          "ru": "Как код 1 с урока (имена библиотеки и функции здесь придуманы для примера). В Java такой библиотеки нет. Какая проблема в коде?\n```\nimport java.util.StringMagic;\n\nString text = \"hello world\";\nSystem.out.println(StringMagic.reverseWords(text));\n```\n",
          "en": "Like code 1 from class (the library and function names here are made up). Java has no such library. What is the problem?\n```\nimport java.util.StringMagic;\n\nString text = \"hello world\";\nSystem.out.println(StringMagic.reverseWords(text));\n```\n"
        },
        "options": [
          {
            "he": "ספרייה או פונקציה שלא קיימת",
            "ru": "Библиотека или функция, которой нет",
            "en": "A library or function that does not exist"
          },
          {
            "he": "שגיאת תחביר",
            "ru": "Ошибка синтаксиса",
            "en": "A syntax error"
          },
          {
            "he": "שגיאה לוגית",
            "ru": "Логическая ошибка",
            "en": "A logic error"
          }
        ],
        "example": {
          "he": "`text.toBigLetters()`: אין פונקציה כזו ל־`String` (קיימת `toUpperCase()`). גם זו הזיה של משהו שלא קיים.",
          "ru": "text.toBigLetters(): у String нет такой функции (есть toUpperCase()). Это тоже галлюцинация того, чего нет.",
          "en": "text.toBigLetters(): String has no such function (there is toUpperCase()). That is also a hallucination of something that does not exist."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "השורה `import` מבקשת ספרייה. האם היא קיימת?",
            "ru": "Строка import просит библиотеку. Она существует?",
            "en": "The import line asks for a library. Does it exist?"
          }
        ],
        "solution": [
          {
            "he": "`StringMagic` לא קיימת ב־`Java`",
            "ru": "StringMagic нет в Java",
            "en": "StringMagic does not exist in Java"
          },
          {
            "he": "המודל המציא ספרייה שנשמעת הגיונית",
            "ru": "Модель придумала библиотеку, которая звучит логично",
            "en": "The model invented a library that sounds logical"
          },
          {
            "he": "תשובה: ספרייה או פונקציה שלא קיימת",
            "ru": "Ответ: библиотека или функция, которой нет",
            "en": "Answer: a library or function that does not exist"
          }
        ]
      },
      {
        "id": "t4",
        "group": "nlm",
        "label": {
          "he": "רק קובץ אחד",
          "ru": "Только один файл",
          "en": "Only one file"
        },
        "kind": "choice",
        "text": {
          "he": "במחברת יש שני מקורות: קובץ 1 וקובץ 2. רוצים שהתשובות יהיו רק מקובץ 1. מה עושים?",
          "ru": "В блокноте два источника: файл 1 и файл 2. Хотим, чтобы ответы были только по файлу 1. Что делаем?",
          "en": "The notebook has two sources: file 1 and file 2. We want answers only from file 1. What do we do?"
        },
        "options": [
          {
            "he": "פותחים מחברת חדשה לכל שאלה",
            "ru": "Открываем новый блокнот на каждый вопрос",
            "en": "Open a new notebook for every question"
          },
          {
            "he": "מורידים את הסימון מקובץ 2",
            "ru": "Снимаем галочку с файла 2",
            "en": "Uncheck file 2"
          },
          {
            "he": "כותבים בצ׳אט \"תענה מהאינטרנט\"",
            "ru": "Пишем в чат «отвечай из интернета»",
            "en": "Write in the chat \"answer from the internet\""
          }
        ],
        "example": {
          "he": "יש שלושה מקורות ורוצים רק את 2 ו־3: מורידים את הסימון מ־1.",
          "ru": "Три источника, нужны только 2 и 3: снимаем галочку с 1.",
          "en": "Three sources and you want only 2 and 3: uncheck 1."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "בשיעור לא מחקו שום קובץ.",
            "ru": "На уроке ничего не удаляли.",
            "en": "In class no file was deleted."
          },
          {
            "he": "ליד כל מקור יש סימון.",
            "ru": "Возле каждого источника есть галочка.",
            "en": "Each source has a checkbox next to it."
          }
        ],
        "solution": [
          {
            "he": "ברשימת המקורות מורידים את הסימון מקובץ 2",
            "ru": "В списке источников снимаем галочку с файла 2",
            "en": "In the sources list, uncheck file 2"
          },
          {
            "he": "תשובה: מורידים את הסימון מקובץ 2",
            "ru": "Ответ: снимаем галочку с файла 2",
            "en": "Answer: uncheck file 2"
          }
        ]
      },
      {
        "id": "t5",
        "group": "nlm",
        "label": {
          "he": "כמה מקורות",
          "ru": "Сколько источников",
          "en": "How many sources"
        },
        "kind": "number",
        "text": {
          "he": "עד כמה מקורות אפשר להכניס למחברת אחת ב־`NotebookLM` (כמו שנאמר בשיעור)?",
          "ru": "Сколько источников можно добавить в один блокнот NotebookLM (как сказали на уроке)?",
          "en": "Up to how many sources can one NotebookLM notebook hold (as said in class)?"
        },
        "example": {
          "he": "אם יש 60 קבצים על אותו נושא, אפשר לפצל אותם לשתי מחברות.",
          "ru": "Если 60 файлов на одну тему, их можно разделить на два блокнота.",
          "en": "With 60 files on one topic, you can split them into two notebooks."
        },
        "answer": {
          "value": "50"
        },
        "hints": [
          {
            "he": "זה מספר עגול, יותר מ־40.",
            "ru": "Это круглое число, больше 40.",
            "en": "It is a round number, more than 40."
          }
        ],
        "solution": [
          {
            "he": "בשיעור: עד 50 מקורות במחברת",
            "ru": "На уроке: до 50 источников в блокноте",
            "en": "In class: up to 50 sources per notebook"
          },
          {
            "he": "תשובה: 50",
            "ru": "Ответ: 50",
            "en": "Answer: 50"
          }
        ]
      },
      {
        "id": "t6",
        "group": "nlm",
        "label": {
          "he": "סיכום שנראה לא טוב",
          "ru": "Конспект выглядит плохо",
          "en": "A summary that looks bad"
        },
        "kind": "choice",
        "text": {
          "he": "הורדתם סיכום מ־`Gemini` ל־`Word`, והוא נראה לא טוב. מה עשו בשיעור לפני שמעלים ל־`NotebookLM`?",
          "ru": "Вы скачали конспект из Gemini в Word, и он выглядит плохо. Что сделали на уроке перед загрузкой в NotebookLM?",
          "en": "You downloaded a summary from Gemini to Word and it looks bad. What was done in class before uploading to NotebookLM?"
        },
        "options": [
          {
            "he": "מעתיקים את הטקסט לצ׳אט אחר",
            "ru": "Копируем текст в другой чат",
            "en": "Copy the text into another chat"
          },
          {
            "he": "מצלמים את המסך ומעלים תמונה",
            "ru": "Делаем скриншот и загружаем картинку",
            "en": "Take a screenshot and upload a picture"
          },
          {
            "he": "שומרים כ־`PDF` ומעלים",
            "ru": "Сохраняем как PDF и загружаем",
            "en": "Save as PDF and upload"
          }
        ],
        "example": {
          "he": "גם מצגת שנראית שבורה אפשר לשמור כ־`PDF` לפני שמעלים.",
          "ru": "Презентацию, которая выглядит сломанной, тоже можно сохранить как PDF перед загрузкой.",
          "en": "A presentation that looks broken can also be saved as a PDF before uploading."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "צריך פורמט ששומר את העיצוב כמו שהוא.",
            "ru": "Нужен формат, который сохраняет оформление как есть.",
            "en": "You need a format that keeps the layout as it is."
          }
        ],
        "solution": [
          {
            "he": "שומרים את הסיכום כ־`PDF`",
            "ru": "Сохраняем конспект как PDF",
            "en": "Save the summary as a PDF"
          },
          {
            "he": "מעלים את ה־`PDF` כמקור",
            "ru": "Загружаем PDF как источник",
            "en": "Upload the PDF as a source"
          },
          {
            "he": "תשובה: שומרים כ־`PDF` ומעלים",
            "ru": "Ответ: сохраняем как PDF и загружаем",
            "en": "Answer: save as PDF and upload"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "למה הוא ממציא",
          "ru": "Почему он выдумывает",
          "en": "Why it invents"
        },
        "kind": "choice",
        "text": {
          "he": "מה מהבאים הוא סיבה להזיות, כמו שנאמר בשיעור?",
          "ru": "Что из этого причина галлюцинаций, как сказали на уроке?",
          "en": "Which of these is a reason for hallucinations, as said in class?"
        },
        "options": [
          {
            "he": "הוא מנחש מה הכי סביר שיבוא",
            "ru": "Он угадывает, что вероятнее всего идёт дальше",
            "en": "It guesses what is most likely to come next"
          },
          {
            "he": "הוא בודק כל קוד במחשב לפני שהוא עונה",
            "ru": "Он проверяет каждый код на компьютере перед ответом",
            "en": "It tests every code on a computer before answering"
          },
          {
            "he": "הוא תמיד מחפש באינטרנט",
            "ru": "Он всегда ищет в интернете",
            "en": "It always searches the internet"
          }
        ],
        "example": {
          "he": "במקלדת של הטלפון ההשלמה האוטומטית מציעה מילה סבירה, גם כשהיא לא מה שרצינו.",
          "ru": "Автодополнение на клавиатуре телефона предлагает вероятное слово, даже если мы хотели другое.",
          "en": "Phone keyboard autocomplete suggests a likely word, even when it is not what we wanted."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "איך המודל בונה את התשובה, מילה אחרי מילה?",
            "ru": "Как модель строит ответ, слово за словом?",
            "en": "How does the model build its answer, word after word?"
          }
        ],
        "solution": [
          {
            "he": "יצירת הקוד מבוססת על השלמה סטטיסטית",
            "ru": "Код создаётся статистическим дополнением",
            "en": "Code generation is based on statistical completion"
          },
          {
            "he": "תשובה: הוא מנחש מה הכי סביר שיבוא",
            "ru": "Ответ: он угадывает, что вероятнее всего идёт дальше",
            "en": "Answer: it guesses what is most likely to come next"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "סכום הזוגיים",
          "ru": "Сумма чётных",
          "en": "Sum of the evens"
        },
        "kind": "number",
        "text": {
          "he": "ביקשו מהבינה המלאכותית: \"סכום המספרים הזוגיים מ־1 עד 10\". זה הקוד שהתקבל. מה הוא ידפיס?\n```\nint sum = 0;\nfor (int i = 1; i <= 10; i++) {\n    if (i % 2 == 1) {\n        sum = sum + i;\n    }\n}\nSystem.out.println(sum);\n```\n",
          "ru": "Попросили ИИ: «сумма чётных чисел от 1 до 10». Вот код, который получили. Что он напечатает?\n```\nint sum = 0;\nfor (int i = 1; i <= 10; i++) {\n    if (i % 2 == 1) {\n        sum = sum + i;\n    }\n}\nSystem.out.println(sum);\n```\n",
          "en": "The AI was asked: \"the sum of the even numbers from 1 to 10\". This is the code it gave. What does it print?\n```\nint sum = 0;\nfor (int i = 1; i <= 10; i++) {\n    if (i % 2 == 1) {\n        sum = sum + i;\n    }\n}\nSystem.out.println(sum);\n```\n"
        },
        "example": {
          "he": "אותו קוד עם `i <= 6` ידפיס `1 + 3 + 5 = 9`.",
          "ru": "Тот же код с i <= 6 напечатает 1 + 3 + 5 = 9.",
          "en": "The same code with i <= 6 prints 1 + 3 + 5 = 9."
        },
        "answer": {
          "value": "25"
        },
        "hints": [
          {
            "he": "מתי `i % 2 == 1` נכון: למספרים זוגיים או אי־זוגיים?",
            "ru": "Когда i % 2 == 1 верно: для чётных или нечётных?",
            "en": "When is i % 2 == 1 true: for even or odd numbers?"
          },
          {
            "he": "חברו רק את המספרים שעוברים את התנאי.",
            "ru": "Сложи только числа, которые проходят условие.",
            "en": "Add only the numbers that pass the condition."
          }
        ],
        "solution": [
          "i % 2 == 1  →  1, 3, 5, 7, 9",
          "1 + 3 + 5 + 7 + 9 = 25",
          {
            "he": "הקוד מתקמפל, אבל סוכם אי־זוגיים (הזוגיים היו נותנים 30). זו הזיה לוגית",
            "ru": "Код компилируется, но суммирует нечётные (чётные дали бы 30). Это логическая галлюцинация",
            "en": "The code compiles but sums the odd numbers (the evens would give 30). That is a logic hallucination"
          },
          {
            "he": "תשובה: 25",
            "ru": "Ответ: 25",
            "en": "Answer: 25"
          }
        ]
      },
      {
        "id": "a3",
        "level": 2,
        "label": {
          "he": "שורש ריבועי",
          "ru": "Квадратный корень",
          "en": "Square root"
        },
        "kind": "choice",
        "text": {
          "he": "הבינה המלאכותית נתנה את השורה הזו. איזו בעיה יש בה?\n```\nSystem.out.println(Math.squareRoot(16));\n```\n",
          "ru": "ИИ дал эту строку. Какая в ней проблема?\n```\nSystem.out.println(Math.squareRoot(16));\n```\n",
          "en": "The AI gave this line. What is the problem?\n```\nSystem.out.println(Math.squareRoot(16));\n```\n"
        },
        "options": [
          {
            "he": "ספרייה או פונקציה שלא קיימת",
            "ru": "Библиотека или функция, которой нет",
            "en": "A library or function that does not exist"
          },
          {
            "he": "שגיאת תחביר",
            "ru": "Ошибка синтаксиса",
            "en": "A syntax error"
          },
          {
            "he": "שגיאה לוגית",
            "ru": "Логическая ошибка",
            "en": "A logic error"
          }
        ],
        "example": {
          "he": "`Math.power(2, 3)`: אין כזו, הנכונה היא `Math.pow(2, 3)`.",
          "ru": "Math.power(2, 3): такой нет, правильная Math.pow(2, 3).",
          "en": "Math.power(2, 3): there is none; the right one is Math.pow(2, 3)."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "איך נקראת ב־`Java` הפונקציה של שורש ריבועי?",
            "ru": "Как в Java называется функция квадратного корня?",
            "en": "What is the square-root function called in Java?"
          }
        ],
        "solution": [
          {
            "he": "ב־`Math` אין `squareRoot`. הפונקציה הנכונה: `Math.sqrt(16)` → `4.0`",
            "ru": "В Math нет squareRoot. Правильная функция: Math.sqrt(16) → 4.0",
            "en": "Math has no squareRoot. The right function: Math.sqrt(16) → 4.0"
          },
          {
            "he": "המהדר אומר `cannot find symbol`: הוא לא מוצא את השם",
            "ru": "Компилятор пишет cannot find symbol: не находит имя",
            "en": "The compiler says cannot find symbol: it cannot find the name"
          },
          {
            "he": "תשובה: ספרייה או פונקציה שלא קיימת",
            "ru": "Ответ: библиотека или функция, которой нет",
            "en": "Answer: a library or function that does not exist"
          }
        ]
      },
      {
        "id": "a4",
        "level": 3,
        "label": {
          "he": "כמה מספרים יודפסו",
          "ru": "Сколько чисел напечатается",
          "en": "How many numbers print"
        },
        "kind": "number",
        "text": {
          "he": "ביקשו: \"הדפס את המספרים מ־1 עד 10\". כמה מספרים ידפיס הקוד?\n```\nfor (int i = 1; i < 10; i++) {\n    System.out.println(i);\n}\n```\n",
          "ru": "Попросили: «напечатай числа от 1 до 10». Сколько чисел напечатает код?\n```\nfor (int i = 1; i < 10; i++) {\n    System.out.println(i);\n}\n```\n",
          "en": "The request: \"print the numbers from 1 to 10\". How many numbers does the code print?\n```\nfor (int i = 1; i < 10; i++) {\n    System.out.println(i);\n}\n```\n"
        },
        "example": {
          "he": "`for (int i = 1; i < 5; i++)` מדפיס `1 2 3 4`: ארבעה מספרים.",
          "ru": "for (int i = 1; i < 5; i++) печатает 1 2 3 4: четыре числа.",
          "en": "for (int i = 1; i < 5; i++) prints 1 2 3 4: four numbers."
        },
        "answer": {
          "value": "9"
        },
        "hints": [
          {
            "he": "האם 10 עובר את התנאי `i < 10`?",
            "ru": "Проходит ли 10 условие i < 10?",
            "en": "Does 10 pass the condition i < 10?"
          }
        ],
        "solution": [
          "i = 1, 2, ..., 9",
          {
            "he": "כש־`i = 10`, `10 < 10` לא נכון → הלולאה נגמרת",
            "ru": "Когда i = 10, 10 < 10 неверно → цикл кончается",
            "en": "When i = 10, 10 < 10 is false → the loop ends"
          },
          {
            "he": "מתקמפל, אבל חסר 10: הזיה לוגית. תיקון: `i <= 10`",
            "ru": "Компилируется, но нет 10: логическая галлюцинация. Исправление: i <= 10",
            "en": "Compiles, but 10 is missing: a logic hallucination. Fix: i <= 10"
          },
          {
            "he": "תשובה: 9",
            "ru": "Ответ: 9",
            "en": "Answer: 9"
          }
        ]
      },
      {
        "id": "a5",
        "level": 3,
        "label": {
          "he": "הוראה שמונעת המצאות",
          "ru": "Инструкция против выдумок",
          "en": "An instruction against inventing"
        },
        "kind": "choice",
        "text": {
          "he": "איזו הוראה קבועה ל־`Gemini` הכי עוזרת נגד הזיות?",
          "ru": "Какая постоянная инструкция для Gemini лучше всего помогает против галлюцинаций?",
          "en": "Which standing instruction for Gemini helps most against hallucinations?"
        },
        "options": [
          {
            "he": "\"תמיד תן תשובה מלאה\"",
            "ru": "«Всегда давай полный ответ»",
            "en": "\"Always give a full answer\""
          },
          {
            "he": "\"תענה כמה שיותר מהר\"",
            "ru": "«Отвечай как можно быстрее»",
            "en": "\"Answer as fast as possible\""
          },
          {
            "he": "\"אם אינך יודע, אל תנחש ותגיד שאינך יודע\"",
            "ru": "«Если не знаешь, не угадывай и скажи, что не знаешь»",
            "en": "\"If you do not know, do not guess, and say you do not know\""
          }
        ],
        "example": {
          "he": "גם בשיחה רגילה אפשר לכתוב בסוף הבקשה: \"אם אינך בטוח, כתוב זאת\".",
          "ru": "И в обычном чате можно дописать в конце запроса: «Если не уверен, так и напиши».",
          "en": "In a normal chat you can also add at the end: \"If you are not sure, say so\"."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "מה המודל עושה כשאין לו תשובה?",
            "ru": "Что модель делает, когда у неё нет ответа?",
            "en": "What does the model do when it has no answer?"
          }
        ],
        "solution": [
          {
            "he": "בלי היתר להגיד \"לא יודע\", הוא ממציא כדי לרצות",
            "ru": "Без разрешения сказать «не знаю» он выдумывает, чтобы угодить",
            "en": "Without permission to say \"I don't know\", it invents to please"
          },
          {
            "he": "תשובה: \"אם אינך יודע, אל תנחש ותגיד שאינך יודע\"",
            "ru": "Ответ: «Если не знаешь, не угадывай и скажи, что не знаешь»",
            "en": "Answer: \"If you do not know, do not guess, and say you do not know\""
          }
        ]
      }
    ]
  }
};
