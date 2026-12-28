/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Built from board/slide photos. Every register and memory value here was checked with a small 8086 simulator (Python, with CMP and jumps); data in exercises 1-3 is made up and marked so. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["computer-2026-12-24"] = {
  "id": "computer-2026-12-24",
  "subject": "computer",
  "date": "2026-12-24",
  "title": {
    "he": "התניות: `CMP` וקפיצות `JMP`, `JE`, `JG` ועוד",
    "ru": "Условия: CMP и переходы JMP, JE, JG и другие",
    "en": "Conditions: CMP and the jumps JMP, JE, JG and more"
  },
  "summary": {
    "he": "איך שואלים שאלה באסמבלר: `cmp` משווה, קפיצה מותנית (`je` `jne` `jg` `jl` `jge` `jz` `jnz`) בוחרת לאן להמשיך, ו־`jmp` קופץ תמיד. שתי דוגמאות מהלוח, תבנית \"אם / אחרת\", ושלושת התרגילים מהשקף עם תאי זיכרון. בקרוב יתווסף עוד.",
    "ru": "Как задать вопрос на ассемблере: cmp сравнивает, условный переход (je jne jg jl jge jz jnz) выбирает, куда идти дальше, а jmp прыгает всегда. Два примера с доски, шаблон «если / иначе» и три задания со слайда с ячейками памяти. Скоро ещё дополнится.",
    "en": "How to ask a question in assembly: cmp compares, a conditional jump (je jne jg jl jge jz jnz) picks where to go next, and jmp always jumps. Two board examples, the \"if / else\" template, and the three slide exercises with memory cells. More coming soon."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "נושא השיעור: התניות",
        "ru": "Тема урока: условия",
        "en": "Topic of the lesson: conditions"
      },
      "text": {
        "he": "עד עכשיו התוכנית רצה שורה אחרי שורה, מלמעלה למטה. בשיעור למדנו איך לשאול שאלה ולבחור לאן להמשיך.\nשני כלים: `cmp` (השוואה, השאלה) ופקודות קפיצה (`jmp` ו\"משפחת\" הקפיצות המותנות).\nהתחביר: `cmp ax,bx`. זה כמו `a == b` בשפה רגילה: שאלה לתנאי.",
        "ru": "До сих пор программа шла строка за строкой, сверху вниз. На уроке учились задавать вопрос и выбирать, куда идти дальше.\nДва инструмента: cmp (сравнение, сам вопрос) и команды перехода (jmp и «семья» условных переходов).\nСинтаксис: cmp ax,bx. Это как a == b в обычном языке: вопрос для условия.",
        "en": "Until now the program ran line after line, top to bottom. In class we learned how to ask a question and choose where to go next.\nTwo tools: cmp (the comparison, the question) and jump commands (jmp and the \"family\" of conditional jumps).\nSyntax: cmp ax,bx. It is like a == b in a normal language: a question for a condition."
      },
      "why": {
        "he": "ל־`8086` אין `if`. במקומו: `cmp` שואל, וקפיצה מחליטה אם לדלג לשורה אחרת. כך בונים \"אם / אחרת\".",
        "ru": "У 8086 нет if. Вместо него: cmp спрашивает, а переход решает, перескочить ли на другую строку. Так строят «если / иначе».",
        "en": "The 8086 has no if. Instead: cmp asks, and a jump decides whether to skip to another line. That is how \"if / else\" is built."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`jmp`: קפיצה בלי תנאי (דוגמה א)",
        "ru": "jmp: переход без условия (пример א)",
        "en": "jmp: a jump without a condition (example א)"
      },
      "text": {
        "he": "`jmp POPYE` קופץ תמיד לשורה שמתחילה ב־`POPYE:`.\nהשורה `sub al,bl` לא מתבצעת: מדלגים עליה ישר.\nבסוף `AL = 5` (מ־`mov al,5`), ו־`BL = 88` (עשרוני, כי אין `h`).",
        "ru": "jmp POPYE всегда прыгает на строку, которая начинается с POPYE:.\nСтрока sub al,bl не выполняется: её сразу перескакиваем.\nВ конце AL = 5 (из mov al,5), а BL = 88 (десятичное, потому что нет h).",
        "en": "jmp POPYE always jumps to the line that starts with POPYE:.\nThe line sub al,bl is not executed: it is skipped.\nAt the end AL = 5 (from mov al,5), and BL = 88 (decimal, since there is no h)."
      },
      "math": [
        "mov al,3",
        "mov bl,88",
        "jmp POPYE",
        "sub al,bl",
        "POPYE: mov al,5"
      ],
      "why": {
        "he": "`POPYE` הוא תווית: שם שאנחנו ממציאים לשורה. בהגדרה כותבים נקודתיים (`POPYE:`), בקפיצה בלי (`jmp POPYE`).",
        "ru": "POPYE это метка: имя, которое мы сами даём строке. Там, где метка стоит, пишем двоеточие (POPYE:), в переходе без него (jmp POPYE).",
        "en": "POPYE is a label: a name we invent for a line. Where it is defined we write a colon (POPYE:), in the jump without it (jmp POPYE)."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`cmp`: משווה ולא משנה",
        "ru": "cmp: сравнивает и ничего не меняет",
        "en": "cmp: compares and changes nothing"
      },
      "text": {
        "he": "`cmp al,bl` משווה את `AL` ל־`BL`. אחרי `cmp` לא נשמרת שום תוצאה ברגיסטרים: `AL` ו־`BL` נשארים כמו שהיו.\nמיד אחרי `cmp` כותבים קפיצה מותנית, והיא \"עונה\" על השאלה.",
        "ru": "cmp al,bl сравнивает AL с BL. После cmp ни один регистр не меняется: AL и BL остаются как были.\nСразу после cmp пишут условный переход, и он «отвечает» на вопрос.",
        "en": "cmp al,bl compares AL with BL. After cmp no result is stored in the registers: AL and BL stay as they were.\nRight after cmp you write a conditional jump, and it \"answers\" the question."
      },
      "why": {
        "he": "איך זה עובד: `cmp` עושה בפנים `AL − BL`, כמו `sub`, אבל זורק את התוצאה ומשאיר רק את הדגלים (`ZF`, `SF`, `OF`, `CF`) מהשיעור הקודם. הקפיצה המותנית קוראת את הדגלים. למשל שווים → `ZF = 1` → `je` קופץ.",
        "ru": "Как это работает: cmp внутри делает AL − BL, как sub, но результат выбрасывает и оставляет только флаги (ZF, SF, OF, CF) с прошлого урока. Условный переход читает флаги. Например, равны → ZF = 1 → je прыгает.",
        "en": "How it works: inside, cmp does AL − BL like sub, but throws the result away and keeps only the flags (ZF, SF, OF, CF) from the last lesson. The conditional jump reads the flags. For example, equal → ZF = 1 → je jumps."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "טבלת הקפיצות המותנות (מהשקף)",
        "ru": "Таблица условных переходов (со слайда)",
        "en": "The conditional jump table (from the slide)"
      },
      "text": {
        "he": "קפיצה מותנית קופצת למקום אחר בתוכנית רק אם התנאי מתקיים. אם לא, ממשיכים לשורה הבאה.\n\"משמאל\" ו\"מימין\" = שני הצדדים של `cmp`: ב־`cmp al,bl` משמאל `AL`, מימין `BL`.",
        "ru": "Условный переход прыгает в другое место программы, только если условие выполнено. Если нет, идём на следующую строку.\n«Слева» и «справа» = две стороны cmp: в cmp al,bl слева AL, справа BL.",
        "en": "A conditional jump goes to another place in the program only if the condition holds. If not, the next line runs.\n\"Left\" and \"right\" = the two sides of cmp: in cmp al,bl the left is AL, the right is BL."
      },
      "math": [
        "JE    left = right",
        "JNE   left ≠ right",
        "JG    left > right",
        "JL    left < right",
        "JGE   left ≥ right",
        "JZ    result = 0",
        "JNZ   result ≠ 0"
      ],
      "why": {
        "he": "השמות הם ראשי תיבות באנגלית: `J` = `Jump`, `E` = `Equal`, `N` = `Not`, `G` = `Greater`, `L` = `Less`, `Z` = `Zero`. כך לא צריך לשנן: `jge` = `Jump if Greater or Equal`.",
        "ru": "Имена это английские сокращения: J = Jump, E = Equal, N = Not, G = Greater, L = Less, Z = Zero. Так не надо зубрить: jge = Jump if Greater or Equal.",
        "en": "The names are English initials: J = Jump, E = Equal, N = Not, G = Greater, L = Less, Z = Zero. So no memorizing: jge = Jump if Greater or Equal."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "דוגמה ב: \"אם / אחרת\" עם `KUKU` ו־`KUKI`",
        "ru": "Пример ב: «если / иначе» с KUKU и KUKI",
        "en": "Example ב: \"if / else\" with KUKU and KUKI"
      },
      "text": {
        "he": "`AL = 10H`, `BL = 20H`. `cmp al,bl` שואל: `al == bl`?\nאם כן, `je KUKU` קופץ ל־`KUKU`: שם `mov cl,5`, ואז `jmp END`.\nאם לא, ממשיכים לשורה הבאה: `jmp KUKI`. ב־`KUKI` מעבירים ל־`BL` את מה שיש ב־`AL`.\nכאן `10H ≠ 20H`, ולכן הולכים ל־`KUKI`: בסוף `BL = 10H`, `CL` לא השתנה.",
        "ru": "AL = 10H, BL = 20H. cmp al,bl спрашивает: al == bl?\nЕсли да, je KUKU прыгает на KUKU: там mov cl,5, потом jmp END.\nЕсли нет, идём на следующую строку: jmp KUKI. В KUKI кладём в BL то, что в AL.\nЗдесь 10H ≠ 20H, поэтому идём в KUKI: в конце BL = 10H, CL не изменился.",
        "en": "AL = 10H, BL = 20H. cmp al,bl asks: al == bl?\nIf yes, je KUKU jumps to KUKU: there mov cl,5, then jmp END.\nIf not, the next line runs: jmp KUKI. In KUKI, BL gets what is in AL.\nHere 10H ≠ 20H, so we go to KUKI: at the end BL = 10H, CL did not change."
      },
      "math": [
        "mov al,10h",
        "mov bl,20h",
        "cmp al,bl",
        "je KUKU",
        "jmp KUKI",
        "KUKU: mov cl,5",
        "jmp END",
        "KUKI: mov bl,al",
        "END: ret"
      ],
      "why": {
        "he": "למה `jmp END` אחרי `KUKU`? בלי זה המעבד ממשיך לשורה הבאה, וזו `KUKI:`. הוא היה מבצע גם את `mov bl,al`, כלומר את שני הענפים. `END: ret` הוא סוף התוכנית.",
        "ru": "Зачем jmp END после KUKU? Без него процессор идёт на следующую строку, а это KUKI:. Он выполнил бы и mov bl,al, то есть обе ветки. END: ret это конец программы.",
        "en": "Why jmp END after KUKU? Without it the CPU goes on to the next line, which is KUKI:. It would also run mov bl,al, i.e. both branches. END: ret is the end of the program."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "תבנית: \"אם / אחרת\" באסמבלר",
        "ru": "Шаблон «если / иначе» на ассемблере",
        "en": "Template: \"if / else\" in assembly"
      },
      "text": {
        "he": "כמעט כל תרגיל של השיעור בנוי כך:\n1. מביאים את הערכים לרגיסטרים (`mov`).\n2. `cmp` = השאלה.\n3. קפיצה מותנית לענף \"כן\".\n4. מיד אחריה ענף \"לא\", ובסופו `jmp END`.\n5. התווית של ענף \"כן\", והפקודות שלו.\n6. `END: ret`.",
        "ru": "Почти каждое задание урока устроено так:\n1. Кладём значения в регистры (mov).\n2. cmp = вопрос.\n3. Условный переход в ветку «да».\n4. Сразу после него ветка «нет», а в её конце jmp END.\n5. Метка ветки «да» и её команды.\n6. END: ret.",
        "en": "Almost every exercise in the lesson is built like this:\n1. Bring the values into registers (mov).\n2. cmp = the question.\n3. A conditional jump to the \"yes\" branch.\n4. Right after it the \"no\" branch, ending with jmp END.\n5. The \"yes\" branch label and its commands.\n6. END: ret."
      },
      "math": [
        "cmp ...        ; ?",
        "jg YES         ; ✅ → YES",
        "...            ; ❌",
        "jmp END        ; !",
        "YES: ...       ; ✅",
        "END: ret"
      ],
      "why": {
        "he": "ענף \"לא\" כתוב מיד אחרי הקפיצה, כי כשהתנאי לא מתקיים המעבד פשוט ממשיך לשורה הבאה. ענף \"כן\" יושב מתחת, ולכן צריך `jmp END` כדי לא ליפול לתוכו.",
        "ru": "Ветка «нет» стоит сразу после перехода, потому что, когда условие не выполнено, процессор просто идёт дальше. Ветка «да» ниже, поэтому нужен jmp END, чтобы в неё не провалиться.",
        "en": "The \"no\" branch comes right after the jump, because when the condition fails the CPU simply goes on. The \"yes\" branch sits below, so jmp END is needed so we do not fall into it."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "שלושת התרגילים מהשקף",
        "ru": "Три задания со слайда",
        "en": "The three slide exercises"
      },
      "text": {
        "he": "1. בודקים אם תא זיכרון `800H` מכיל ערך גדול מ־`2000H`. אם כן, מציבים 1 בתא `300H`. אם לא, מציבים 0.\n2. בודקים אם הסכום של ערכי התאים `400H` ו־`380H` גדול מערך התא `500H`. אם כן, מציבים 0 בתאים `600H` ו־`601H`. אם לא, מציבים `99H` בתאים `277H` ו־`278H`.\n3. מציבים בתא `890H` את הגדול מבין הערכים שבתאים `665H` ו־`667H`.\nהפתרונות המלאים בתרגילים למטה.",
        "ru": "1. Проверить, есть ли в ячейке 800H значение больше 2000H. Если да, положить 1 в ячейку 300H. Если нет, положить 0.\n2. Проверить, больше ли сумма ячеек 400H и 380H, чем значение ячейки 500H. Если да, положить 0 в ячейки 600H и 601H. Если нет, положить 99H в ячейки 277H и 278H.\n3. Положить в ячейку 890H большее из значений в ячейках 665H и 667H.\nПолные решения в заданиях ниже.",
        "en": "1. Check whether memory cell 800H holds a value greater than 2000H. If yes, put 1 in cell 300H. If not, put 0.\n2. Check whether the sum of cells 400H and 380H is greater than the value of cell 500H. If yes, put 0 in cells 600H and 601H. If not, put 99H in cells 277H and 278H.\n3. Put in cell 890H the larger of the values in cells 665H and 667H.\nFull solutions are in the tasks below."
      },
      "why": {
        "he": "`2000H` גדול מ־255, ולכן הוא לא נכנס ב־`AL`: משווים עם `AX` (16 ביט, שני תאים: `800H` ו־`801H`). גם `665H` ו־`667H` רחוקים זה מזה ב־2, כלומר כל ערך תופס שני תאים.",
        "ru": "2000H больше 255, поэтому в AL не влезает: сравниваем через AX (16 бит, две ячейки: 800H и 801H). И 665H с 667H отстоят на 2, то есть каждое значение занимает две ячейки.",
        "en": "2000H is above 255, so it does not fit in AL: compare with AX (16 bits, two cells: 800H and 801H). Also 665H and 667H are 2 apart, so each value takes two cells."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "איך פתרנו בכיתה",
        "ru": "Как решали в классе",
        "en": "How we solved it in class"
      },
      "text": {
        "he": "1. בתרגיל 2 שמים ב־`SI` את הכתובת `600H`: `mov si,600h`. אחר כך `mov [si],al` כותב לתא `600H`, ו־`mov [si+1],al` כותב לתא הבא, `601H`. ה־`SI` עצמו לא זז: הוא נשאר `600H`.\n2. אי אפשר לעבוד עם שני תאי זיכרון באותה פקודה: `mov [600h],[400h]` לא עובר. קודם מעבירים תא אחד לרגיסטר (`mov ax,[400h]`), ואז עובדים עם הרגיסטר.\n3. בכל תרגיל יש קפיצה נוספת: אם התנאי לא מתקיים, עושים את הפעולות של \"לא\" וקופצים לסוף. אם מתקיים, עושים את הפעולה של \"כן\".\n4. בשבוע הבא מתחילים לולאות.\n```\nmov si,600h\nmov al,0\nmov [si],al\nmov [si+1],al\nret\n```",
        "ru": "1. В задании 2 кладём в SI адрес 600H: mov si,600h. Потом mov [si],al пишет в ячейку 600H, а mov [si+1],al пишет в следующую, 601H. Сам SI не двигается: он остаётся 600H.\n2. Нельзя работать с двумя ячейками памяти в одной команде: mov [600h],[400h] не пройдёт. Сначала одну ячейку переносим в регистр (mov ax,[400h]), потом работаем с регистром.\n3. В каждом задании есть ещё один переход: если условие не выполнено, делаем действия ветки «нет» и прыгаем в конец. Если выполнено, делаем действие ветки «да».\n4. На следующей неделе начинаем циклы.\n```\nmov si,600h\nmov al,0\nmov [si],al\nmov [si+1],al\nret\n```",
        "en": "1. In exercise 2 we put the address 600H in SI: mov si,600h. Then mov [si],al writes to cell 600H, and mov [si+1],al writes to the next cell, 601H. SI itself does not move: it stays 600H.\n2. You cannot use two memory cells in one command: mov [600h],[400h] does not work. First move one cell into a register (mov ax,[400h]), then work with the register.\n3. Every exercise has one more jump: if the condition is false, do the \"no\" actions and jump to the end. If it is true, do the \"yes\" action.\n4. Next week we start loops.\n```\nmov si,600h\nmov al,0\nmov [si],al\nmov [si+1],al\nret\n```"
      },
      "why": {
        "he": "מה שבתוך `[ ]` הוא כתובת של תא. `[si+1]` = \"התא שאחרי הכתובת שב־`SI`\". כך כותבים לשני תאים בלי לשנות את `SI`.",
        "ru": "То, что внутри [ ], это адрес ячейки. [si+1] = «ячейка после адреса из SI». Так пишем в две ячейки и не меняем SI.",
        "en": "What is inside [ ] is a cell address. [si+1] = \"the cell after the address in SI\". That is how we write two cells without changing SI."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "טעויות נפוצות בתרגילים",
        "ru": "Частые ошибки в заданиях",
        "en": "Common mistakes in the exercises"
      },
      "text": {
        "he": "1. שורה בלי פקודה: `si,0h` לא אומר כלום. צריך `mov` בהתחלה.\n2. שוכחים `jmp END` אחרי ענף \"לא\": המעבד נופל לענף \"כן\" ודורס את התוצאה.\n3. כתובת מול מספר: `mov si,300h` שם את המספר `300H` ב־`SI`. כדי לכתוב לתא: `mov [300h],al`. הסוגריים `[ ]` = \"התא שבכתובת\".\n4. שמות רגיסטרים: `SI` (אות `I`, לא הספרה 1), `AX`, `BX`, `CX`, `DX`, `AL`, `BL`... שם אחר המעבד לא מכיר.\n5. כדי לשים מספר בתא, קודם שמים אותו ברגיסטר: `mov al,1` ואז `mov [300h],al`.",
        "ru": "1. Строка без команды: si,0h ничего не значит. В начале нужен mov.\n2. Забыли jmp END после ветки «нет»: процессор проваливается в ветку «да» и затирает результат.\n3. Адрес и число: mov si,300h кладёт число 300H в SI. Чтобы записать в ячейку: mov [300h],al. Скобки [ ] = «ячейка по адресу».\n4. Имена регистров: SI (буква I, не цифра 1), AX, BX, CX, DX, AL, BL... Другое имя процессор не знает.\n5. Чтобы положить число в ячейку, сначала кладём его в регистр: mov al,1, потом mov [300h],al.",
        "en": "1. A line without a command: si,0h means nothing. It needs mov at the start.\n2. Forgetting jmp END after the \"no\" branch: the CPU falls into the \"yes\" branch and overwrites the result.\n3. Address vs number: mov si,300h puts the number 300H into SI. To write to a cell: mov [300h],al. Brackets [ ] = \"the cell at this address\".\n4. Register names: SI (letter I, not the digit 1), AX, BX, CX, DX, AL, BL... The CPU does not know any other name.\n5. To put a number in a cell, first put it in a register: mov al,1, then mov [300h],al."
      },
      "why": {
        "he": "ב־`mov [300h],1` לא ברור אם לכתוב תא אחד (8 ביט) או שניים (16 ביט). עם רגיסטר הגודל ידוע: `AL` = תא אחד, `AX` = שניים.",
        "ru": "В mov [300h],1 непонятно, писать одну ячейку (8 бит) или две (16 бит). С регистром размер ясен: AL = одна ячейка, AX = две.",
        "en": "In mov [300h],1 it is unclear whether to write one cell (8 bits) or two (16 bits). With a register the size is known: AL = one cell, AX = two."
      }
    },
    {
      "kind": "faq",
      "title": {
        "he": "תוויות: מה מותר?",
        "ru": "Метки: что можно?",
        "en": "Labels: what is allowed?"
      },
      "why": {
        "he": "אם אותה תווית מוגדרת פעמיים, המעבד לא יודע לאן לקפוץ, וה־`emu8086` נותן שגיאה. שם ברור (`YES`, `NO`, `END`) עוזר לקרוא את התוכנית.",
        "ru": "Если одна метка определена дважды, процессор не знает, куда прыгать, и emu8086 даёт ошибку. Понятное имя (YES, NO, END) помогает читать программу.",
        "en": "If the same label is defined twice, the CPU does not know where to jump, and emu8086 gives an error. A clear name (YES, NO, END) helps read the program."
      },
      "q": {
        "he": "איך בוחרים שם לתווית, ומה אסור?",
        "ru": "Как выбрать имя метки и чего нельзя?",
        "en": "How do I name a label, and what is not allowed?"
      },
      "a": {
        "he": "שם התווית ממציאים לבד (`POPYE`, `KUKU`, `END`, `YES`). בלי רווחים, לא מתחילים בספרה, ולא שם של פקודה או רגיסטר. כל תווית מוגדרת פעם אחת, וקופצים אליה כמה שרוצים.",
        "ru": "Имя метки придумываем сами (POPYE, KUKU, END, YES). Без пробелов, не с цифры и не имя команды или регистра. Каждая метка определяется один раз, а прыгать на неё можно сколько угодно.",
        "en": "You invent the label name yourself (POPYE, KUKU, END, YES). No spaces, not starting with a digit, and not the name of a command or register. Each label is defined once, and you can jump to it as often as you like."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`cmp`",
        "ru": "cmp",
        "en": "cmp"
      },
      "text": {
        "he": "שאלה: משווה שמאל וימין, לא משנה רגיסטרים.",
        "ru": "Вопрос: сравнивает левое и правое, регистры не меняет.",
        "en": "A question: compares left and right, changes no registers."
      }
    },
    {
      "title": {
        "he": "`jmp`",
        "ru": "jmp",
        "en": "jmp"
      },
      "text": {
        "he": "קופץ תמיד לתווית.",
        "ru": "Всегда прыгает на метку.",
        "en": "Always jumps to the label."
      }
    },
    {
      "title": {
        "he": "`je` `jne` `jg` `jl` `jge`",
        "ru": "je jne jg jl jge",
        "en": "je jne jg jl jge"
      },
      "text": {
        "he": "קופצים רק אם התנאי נכון. אחרת השורה הבאה.",
        "ru": "Прыгают, только если условие верно. Иначе следующая строка.",
        "en": "Jump only if the condition holds. Otherwise the next line."
      }
    },
    {
      "title": {
        "he": "`jmp END`",
        "ru": "jmp END",
        "en": "jmp END"
      },
      "text": {
        "he": "בסוף ענף \"לא\", כדי לא ליפול לענף \"כן\".",
        "ru": "В конце ветки «нет», чтобы не провалиться в «да».",
        "en": "At the end of the \"no\" branch, so we do not fall into \"yes\"."
      }
    }
  ],
  "tasks": {
    "groups": {
      "b": {
        "he": "דוגמאות מהלוח",
        "ru": "Примеры с доски",
        "en": "Board examples"
      },
      "x": {
        "he": "התרגילים מהשקף",
        "ru": "Задания со слайда",
        "en": "Slide exercises"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "b",
        "label": {
          "he": "קפיצה בלי תנאי",
          "ru": "Переход без условия",
          "en": "Jump without a condition"
        },
        "kind": "number",
        "text": {
          "he": "דוגמה א מהלוח. מה יהיה ב־`AL` בסוף?\n```\nmov al,3\nmov bl,88\njmp POPYE\nsub al,bl\nPOPYE: mov al,5\n```",
          "ru": "Пример א с доски. Что будет в AL в конце?\n```\nmov al,3\nmov bl,88\njmp POPYE\nsub al,bl\nPOPYE: mov al,5\n```",
          "en": "Example א from the board. What is in AL at the end?\n```\nmov al,3\nmov bl,88\njmp POPYE\nsub al,bl\nPOPYE: mov al,5\n```"
        },
        "example": {
          "he": "`mov al,7` / `jmp X` / `inc al` / `X: dec al`: מדלגים על `inc`, ולכן `AL = 6`.",
          "ru": "mov al,7 / jmp X / inc al / X: dec al: inc пропускаем, поэтому AL = 6.",
          "en": "mov al,7 / jmp X / inc al / X: dec al: inc is skipped, so AL = 6."
        },
        "answer": {
          "value": "5"
        },
        "hints": [
          {
            "he": "האם השורה `sub al,bl` מתבצעת?",
            "ru": "Выполняется ли строка sub al,bl?",
            "en": "Does the line sub al,bl run?"
          },
          {
            "he": "`jmp` קופץ תמיד. מה השורה אחרי התווית?",
            "ru": "jmp прыгает всегда. Какая строка после метки?",
            "en": "jmp always jumps. What is the line after the label?"
          }
        ],
        "solution": [
          "AL = 3, BL = 88",
          {
            "he": "`jmp POPYE` → מדלגים על `sub al,bl`",
            "ru": "jmp POPYE → перескакиваем sub al,bl",
            "en": "jmp POPYE → sub al,bl is skipped"
          },
          "POPYE: mov al,5 → AL = 5",
          {
            "he": "תשובה: 5",
            "ru": "Ответ: 5",
            "en": "Answer: 5"
          }
        ]
      },
      {
        "id": "t2",
        "group": "b",
        "label": {
          "he": "דוגמה ב מהלוח",
          "ru": "Пример ב с доски",
          "en": "Board example ב"
        },
        "kind": "text",
        "text": {
          "he": "דוגמה ב מהלוח. מה יהיה ב־`BL` בסוף?\n```\nmov al,10h\nmov bl,20h\ncmp al,bl\nje KUKU\njmp KUKI\nKUKU: mov cl,5\njmp END\nKUKI: mov bl,al\nEND: ret\n```",
          "ru": "Пример ב с доски. Что будет в BL в конце?\n```\nmov al,10h\nmov bl,20h\ncmp al,bl\nje KUKU\njmp KUKI\nKUKU: mov cl,5\njmp END\nKUKI: mov bl,al\nEND: ret\n```",
          "en": "Example ב from the board. What is in BL at the end?\n```\nmov al,10h\nmov bl,20h\ncmp al,bl\nje KUKU\njmp KUKI\nKUKU: mov cl,5\njmp END\nKUKI: mov bl,al\nEND: ret\n```"
        },
        "example": {
          "he": "אם בהתחלה `mov bl,10h`, הערכים שווים: `je` קופץ ל־`KUKU`, `CL = 5`, ואז `jmp END`.",
          "ru": "Если в начале mov bl,10h, значения равны: je прыгает на KUKU, CL = 5, потом jmp END.",
          "en": "If it starts with mov bl,10h, the values are equal: je jumps to KUKU, CL = 5, then jmp END."
        },
        "answer": {
          "accept": [
            "10H",
            "10",
            "10h"
          ]
        },
        "hints": [
          {
            "he": "`10H` שווה ל־`20H`? אז `je` קופץ או לא?",
            "ru": "10H равно 20H? Тогда je прыгает или нет?",
            "en": "Is 10H equal to 20H? So does je jump or not?"
          },
          {
            "he": "אם `je` לא קופץ, השורה הבאה היא `jmp KUKI`.",
            "ru": "Если je не прыгает, следующая строка jmp KUKI.",
            "en": "If je does not jump, the next line is jmp KUKI."
          }
        ],
        "solution": [
          "cmp al,bl: 10H ≠ 20H",
          {
            "he": "`je KUKU` לא קופץ",
            "ru": "je KUKU не прыгает",
            "en": "je KUKU does not jump"
          },
          "jmp KUKI",
          "KUKI: mov bl,al → BL = 10H",
          {
            "he": "תשובה: `10H`",
            "ru": "Ответ: 10H",
            "en": "Answer: 10H"
          }
        ]
      },
      {
        "id": "t3",
        "group": "x",
        "label": {
          "he": "תרגיל 1",
          "ru": "Задание 1",
          "en": "Exercise 1"
        },
        "kind": "number",
        "text": {
          "he": "תרגיל 1 מהשקף: כתבו תוכנית שבודקת אם בתא `800H` יש ערך גדול מ־`2000H`. אם כן, מציבים 1 בתא `300H`. אם לא, 0.\nבדיקה: אם בתא `800H` יש `1F00H`, מה יהיה בתא `300H`? (נתון לדוגמה, לא מהשיעור)",
          "ru": "Задание 1 со слайда: напиши программу, которая проверяет, больше ли значение в ячейке 800H, чем 2000H. Если да, кладёт 1 в ячейку 300H. Если нет, 0.\nПроверка: если в ячейке 800H 1F00H, что будет в ячейке 300H? (пример придуман)",
          "en": "Exercise 1 from the slide: write a program that checks whether cell 800H holds a value greater than 2000H. If yes, put 1 in cell 300H. If not, 0.\nCheck: if cell 800H holds 1F00H, what is in cell 300H? (made-up value)"
        },
        "example": {
          "he": "אם בתא `800H` יש `2500H`: `2500H > 2000H`, `jg` קופץ ל־`YES`, ובתא `300H` יהיה 1.",
          "ru": "Если в ячейке 800H 2500H: 2500H > 2000H, jg прыгает на YES, и в 300H будет 1.",
          "en": "If cell 800H holds 2500H: 2500H > 2000H, jg jumps to YES, and cell 300H gets 1."
        },
        "answer": {
          "value": "0"
        },
        "hints": [
          {
            "he": "`2000H` גדול מ־255: איזה רגיסטר צריך, `AL` או `AX`?",
            "ru": "2000H больше 255: какой регистр нужен, AL или AX?",
            "en": "2000H is above 255: which register, AL or AX?"
          },
          {
            "he": "השאלה \"גדול מ־\" = `jg`. מה ענף \"לא\", ומה צריך בסופו?",
            "ru": "Вопрос «больше» = jg. Что в ветке «нет» и что нужно в её конце?",
            "en": "\"Greater than\" = jg. What is the \"no\" branch, and what does it need at its end?"
          }
        ],
        "solution": [
          {
            "he": "פתרון אפשרי:",
            "ru": "Возможное решение:",
            "en": "A possible solution:"
          },
          "mov ax,[800h]",
          "cmp ax,2000h",
          "jg YES",
          "mov al,0",
          "mov [300h],al",
          "jmp END",
          "YES: mov al,1",
          "mov [300h],al",
          "END: ret",
          "1F00H > 2000H ? ❌",
          {
            "he": "`jg` לא קופץ → ענף \"לא\": `[300H] = 0`",
            "ru": "jg не прыгает → ветка «нет»: [300H] = 0",
            "en": "jg does not jump → \"no\" branch: [300H] = 0"
          },
          {
            "he": "תשובה: 0",
            "ru": "Ответ: 0",
            "en": "Answer: 0"
          }
        ]
      },
      {
        "id": "t4",
        "group": "x",
        "label": {
          "he": "תרגיל 2",
          "ru": "Задание 2",
          "en": "Exercise 2"
        },
        "kind": "choice",
        "text": {
          "he": "תרגיל 2 מהשקף: אם `[400H] + [380H]` גדול מ־`[500H]`, מציבים 0 בתאים `600H` ו־`601H`. אחרת `99H` בתאים `277H` ו־`278H`.\nנתונים לדוגמה (לא מהשיעור): `[400H] = 0120H`, `[380H] = 0035H`, `[500H] = 0200H`. מה התוכנית תעשה?",
          "ru": "Задание 2 со слайда: если [400H] + [380H] больше [500H], положить 0 в ячейки 600H и 601H. Иначе 99H в ячейки 277H и 278H.\nПример придуман: [400H] = 0120H, [380H] = 0035H, [500H] = 0200H. Что сделает программа?",
          "en": "Exercise 2 from the slide: if [400H] + [380H] is greater than [500H], put 0 in cells 600H and 601H. Otherwise 99H in cells 277H and 278H.\nMade-up data: [400H] = 0120H, [380H] = 0035H, [500H] = 0200H. What does the program do?"
        },
        "options": [
          {
            "he": "מציבה 0 בתאים `600H` ו־`601H`",
            "ru": "кладёт 0 в 600H и 601H",
            "en": "puts 0 in 600H and 601H"
          },
          {
            "he": "מציבה `99H` בתאים `277H` ו־`278H`",
            "ru": "кладёт 99H в 277H и 278H",
            "en": "puts 99H in 277H and 278H"
          },
          {
            "he": "עושה את שניהם",
            "ru": "делает и то, и другое",
            "en": "does both"
          }
        ],
        "example": {
          "he": "עם `[400H] = 0150H`, `[380H] = 00B0H`: הסכום `200H`, לא גדול מ־`200H` (שווה), ולכן גם אז ענף \"לא\".",
          "ru": "При [400H] = 0150H, [380H] = 00B0H сумма 200H, не больше 200H (равна), поэтому тоже ветка «нет».",
          "en": "With [400H] = 0150H, [380H] = 00B0H the sum is 200H, not greater than 200H (equal), so also the \"no\" branch."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "קודם מחברים ב־`hex`: `120H + 35H`.",
            "ru": "Сначала складываем в hex: 120H + 35H.",
            "en": "First add in hex: 120H + 35H."
          },
          {
            "he": "משווים את הסכום ל־`200H`.",
            "ru": "Сравниваем сумму с 200H.",
            "en": "Compare the sum with 200H."
          }
        ],
        "solution": [
          {
            "he": "פתרון אפשרי:",
            "ru": "Возможное решение:",
            "en": "A possible solution:"
          },
          "mov ax,[400h]",
          "add ax,[380h]",
          "cmp ax,[500h]",
          "jg YES",
          "mov al,99h",
          "mov [277h],al",
          "mov [278h],al",
          "jmp END",
          "YES: mov al,0",
          "mov [600h],al",
          "mov [601h],al",
          "END: ret",
          "120H + 35H = 155H",
          "155H > 200H ? ❌",
          {
            "he": "ענף \"לא\": `[277H] = 99H`, `[278H] = 99H`",
            "ru": "Ветка «нет»: [277H] = 99H, [278H] = 99H",
            "en": "\"No\" branch: [277H] = 99H, [278H] = 99H"
          }
        ]
      },
      {
        "id": "t5",
        "group": "x",
        "label": {
          "he": "תרגיל 3",
          "ru": "Задание 3",
          "en": "Exercise 3"
        },
        "kind": "text",
        "text": {
          "he": "תרגיל 3 מהשקף: מציבים בתא `890H` את הגדול מבין הערכים שבתאים `665H` ו־`667H`.\nנתונים לדוגמה (לא מהשיעור): `[665H] = 0350H`, `[667H] = 0420H`. מה יהיה ב־`890H` (שני תאים, ב־`hex`)?",
          "ru": "Задание 3 со слайда: положить в ячейку 890H большее из значений в ячейках 665H и 667H.\nПример придуман: [665H] = 0350H, [667H] = 0420H. Что будет в 890H (две ячейки, в hex)?",
          "en": "Exercise 3 from the slide: put in cell 890H the larger of the values in cells 665H and 667H.\nMade-up data: [665H] = 0350H, [667H] = 0420H. What is in 890H (two cells, in hex)?"
        },
        "example": {
          "he": "עם `[665H] = 0500H`, `[667H] = 0420H`: `500H > 420H`, `jg` קופץ, ו־`[890H] = 0500H`.",
          "ru": "При [665H] = 0500H, [667H] = 0420H: 500H > 420H, jg прыгает, и [890H] = 0500H.",
          "en": "With [665H] = 0500H, [667H] = 0420H: 500H > 420H, jg jumps, and [890H] = 0500H."
        },
        "answer": {
          "accept": [
            "420H",
            "0420H",
            "420",
            "0420",
            "420h",
            "0420h"
          ]
        },
        "hints": [
          {
            "he": "שימו כל ערך ברגיסטר משלו (`AX`, `CX`) והשוו.",
            "ru": "Положи каждое значение в свой регистр (AX, CX) и сравни.",
            "en": "Put each value in its own register (AX, CX) and compare."
          },
          {
            "he": "הכתובת `890H` יכולה לשבת ב־`BX`, ואז כותבים `mov [bx],...`.",
            "ru": "Адрес 890H можно держать в BX и писать mov [bx],...",
            "en": "The address 890H can sit in BX, then write mov [bx],...."
          }
        ],
        "solution": [
          {
            "he": "פתרון אפשרי:",
            "ru": "Возможное решение:",
            "en": "A possible solution:"
          },
          "mov bx,890h",
          "mov ax,[665h]",
          "mov cx,[667h]",
          "cmp ax,cx",
          "jg BIG",
          "mov [bx],cx",
          "jmp END",
          "BIG: mov [bx],ax",
          "END: ret",
          "350H > 420H ? ❌",
          {
            "he": "`jg` לא קופץ → `mov [bx],cx`",
            "ru": "jg не прыгает → mov [bx],cx",
            "en": "jg does not jump → mov [bx],cx"
          },
          {
            "he": "תשובה: `0420H`",
            "ru": "Ответ: 0420H",
            "en": "Answer: 0420H"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 2,
        "label": {
          "he": "שכחנו קפיצה לסוף",
          "ru": "Забыли переход в конец",
          "en": "Forgot the jump to the end"
        },
        "kind": "number",
        "text": {
          "he": "בתוכנית הזאת חסר `jmp END`. בתא `800H` יש `1000H`. מה יהיה בתא `300H` בסוף?\n```\nmov ax,[800h]\ncmp ax,2000h\njg YES\nmov al,0\nmov [300h],al\nYES: mov al,1\nmov [300h],al\nEND: ret\n```",
          "ru": "В этой программе нет jmp END. В ячейке 800H 1000H. Что будет в ячейке 300H в конце?\n```\nmov ax,[800h]\ncmp ax,2000h\njg YES\nmov al,0\nmov [300h],al\nYES: mov al,1\nmov [300h],al\nEND: ret\n```",
          "en": "This program is missing jmp END. Cell 800H holds 1000H. What is in cell 300H at the end?\n```\nmov ax,[800h]\ncmp ax,2000h\njg YES\nmov al,0\nmov [300h],al\nYES: mov al,1\nmov [300h],al\nEND: ret\n```"
        },
        "example": {
          "he": "בדוגמה ב מהלוח `jmp END` אחרי `mov cl,5` הוא בדיוק מה שמונע ליפול ל־`KUKI`.",
          "ru": "В примере ב с доски jmp END после mov cl,5 как раз не даёт провалиться в KUKI.",
          "en": "In board example ב, jmp END after mov cl,5 is exactly what stops it falling into KUKI."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "`jg` קופץ? לאן ממשיכים אחרי `mov [300h],al` הראשון?",
            "ru": "jg прыгает? Куда идём после первого mov [300h],al?",
            "en": "Does jg jump? Where does it go after the first mov [300h],al?"
          },
          {
            "he": "תווית לא עוצרת את המעבד: הוא פשוט ממשיך לשורה שאחריה.",
            "ru": "Метка процессор не останавливает: он просто идёт на следующую строку.",
            "en": "A label does not stop the CPU: it just goes on to the next line."
          }
        ],
        "solution": [
          "1000H > 2000H ? ❌ → jg ❌",
          "[300H] = 0",
          {
            "he": "אין `jmp END` → ממשיכים ל־`YES:`",
            "ru": "Нет jmp END → идём в YES:",
            "en": "No jmp END → continue into YES:"
          },
          "[300H] = 1",
          {
            "he": "תשובה: 1 (וזו טעות: צריך 0)",
            "ru": "Ответ: 1 (и это ошибка: должно быть 0)",
            "en": "Answer: 1 (and that is wrong: it should be 0)"
          }
        ]
      },
      {
        "id": "a2",
        "label": {
          "he": "כתובת או מספר",
          "ru": "Адрес или число",
          "en": "Address or number"
        },
        "kind": "choice",
        "text": {
          "he": "מה מכניס את המספר 1 לתא הזיכרון `300H`?",
          "ru": "Что кладёт число 1 в ячейку памяти 300H?",
          "en": "What puts the number 1 into memory cell 300H?"
        },
        "options": [
          "mov si,300h",
          "mov al,1  →  mov [300h],al",
          "mov al,[300h]"
        ],
        "example": {
          "he": "`mov bl,[500h]` קורא את התא `500H` לתוך `BL`. `mov bl,500h` לא חוקי בכלל: `500H` גדול מ־255.",
          "ru": "mov bl,[500h] читает ячейку 500H в BL. mov bl,500h вообще нельзя: 500H больше 255.",
          "en": "mov bl,[500h] reads cell 500H into BL. mov bl,500h is not allowed at all: 500H is above 255."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "איפה יש סוגריים מרובעים?",
            "ru": "Где квадратные скобки?",
            "en": "Where are the square brackets?"
          }
        ],
        "solution": [
          {
            "he": "`mov si,300h`: המספר `300H` נכנס לרגיסטר `SI`. התא לא השתנה ❌",
            "ru": "mov si,300h: число 300H попадает в регистр SI. Ячейка не изменилась ❌",
            "en": "mov si,300h: the number 300H goes into register SI. The cell did not change ❌"
          },
          {
            "he": "`mov al,[300h]`: קורא מהתא, לא כותב ❌",
            "ru": "mov al,[300h]: читает из ячейки, а не пишет ❌",
            "en": "mov al,[300h]: reads from the cell, does not write ❌"
          },
          {
            "he": "`mov al,1` ואז `mov [300h],al` ✅",
            "ru": "mov al,1, потом mov [300h],al ✅",
            "en": "mov al,1 then mov [300h],al ✅"
          }
        ]
      },
      {
        "id": "a3",
        "level": 1,
        "label": {
          "he": "שורה בלי פקודה",
          "ru": "Строка без команды",
          "en": "A line without a command"
        },
        "kind": "choice",
        "text": {
          "he": "מה לא בסדר בשורה הזאת?\n```\nsi,0h\n```",
          "ru": "Что не так в этой строке?\n```\nsi,0h\n```",
          "en": "What is wrong with this line?\n```\nsi,0h\n```"
        },
        "options": [
          {
            "he": "חסרה פקודה (`mov`)",
            "ru": "не хватает команды (mov)",
            "en": "the command (mov) is missing"
          },
          {
            "he": "צריך לכתוב 0 בלי `h`",
            "ru": "надо писать 0 без h",
            "en": "it must be 0 without h"
          },
          {
            "he": "`SI` הוא לא רגיסטר",
            "ru": "SI не регистр",
            "en": "SI is not a register"
          }
        ],
        "example": {
          "he": "`ax,5` שגוי, `mov ax,5` נכון.",
          "ru": "ax,5 неверно, mov ax,5 верно.",
          "en": "ax,5 is wrong, mov ax,5 is right."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "כל שורה מתחילה בשם של פקודה.",
            "ru": "Каждая строка начинается с имени команды.",
            "en": "Every line starts with a command name."
          }
        ],
        "solution": [
          {
            "he": "אין פקודה, המעבד לא יודע מה לעשות",
            "ru": "Нет команды, процессор не знает, что делать",
            "en": "There is no command, the CPU does not know what to do"
          },
          {
            "he": "תשובה: חסר `mov`",
            "ru": "Ответ: не хватает mov",
            "en": "Answer: mov is missing"
          },
          {
            "he": "ובתרגיל 1 צריך לכתוב לתא, לא ל־`SI`: `mov al,0` ואז `mov [300h],al`",
            "ru": "А в задании 1 надо писать в ячейку, а не в SI: mov al,0, потом mov [300h],al",
            "en": "And in exercise 1 you write to the cell, not to SI: mov al,0 then mov [300h],al"
          }
        ]
      },
      {
        "id": "a4",
        "level": 1,
        "label": {
          "he": "שם של רגיסטר",
          "ru": "Имя регистра",
          "en": "A register name"
        },
        "kind": "choice",
        "text": {
          "he": "באיזו שורה שם הרגיסטר שגוי?",
          "ru": "В какой строке неверное имя регистра?",
          "en": "In which line is the register name wrong?"
        },
        "options": [
          "mov si,800h",
          "mov s1,800h",
          "mov bl,al"
        ],
        "example": {
          "he": "רגיסטרים שלמדנו: `AX` `BX` `CX` `DX` (וחצאים `AL` `AH`...), `SI` `DI`.",
          "ru": "Регистры, которые учили: AX BX CX DX (и половины AL AH...), SI DI.",
          "en": "Registers we learned: AX BX CX DX (and halves AL AH...), SI DI."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "בדקו אות אחרי אות: ספרה במקום אות?",
            "ru": "Проверь буква за буквой: нет ли цифры вместо буквы?",
            "en": "Check letter by letter: a digit instead of a letter?"
          }
        ],
        "solution": [
          {
            "he": "`SI` = רגיסטר ✅, `BL` = חצי של `BX` ✅",
            "ru": "SI = регистр ✅, BL = половина BX ✅",
            "en": "SI = a register ✅, BL = half of BX ✅"
          },
          {
            "he": "`S1` עם הספרה 1: אין רגיסטר כזה ❌",
            "ru": "S1 с цифрой 1: такого регистра нет ❌",
            "en": "S1 with the digit 1: no such register ❌"
          }
        ]
      },
      {
        "id": "a5",
        "level": 2,
        "label": {
          "he": "גדול או שווה",
          "ru": "Больше или равно",
          "en": "Greater or equal"
        },
        "kind": "number",
        "text": {
          "he": "מה יהיה ב־`CL` בסוף?\n```\nmov al,7\nmov bl,7\ncmp al,bl\njg A\nmov cl,1\njmp E\nA: mov cl,2\nE: ret\n```",
          "ru": "Что будет в CL в конце?\n```\nmov al,7\nmov bl,7\ncmp al,bl\njg A\nmov cl,1\njmp E\nA: mov cl,2\nE: ret\n```",
          "en": "What is in CL at the end?\n```\nmov al,7\nmov bl,7\ncmp al,bl\njg A\nmov cl,1\njmp E\nA: mov cl,2\nE: ret\n```"
        },
        "example": {
          "he": "עם `jge` במקום `jg`: `7 ≥ 7`, קופצים ל־`A`, ו־`CL = 2`.",
          "ru": "С jge вместо jg: 7 ≥ 7, прыгаем на A, и CL = 2.",
          "en": "With jge instead of jg: 7 ≥ 7, jump to A, and CL = 2."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "`7` גדול מ־`7`?",
            "ru": "7 больше 7?",
            "en": "Is 7 greater than 7?"
          }
        ],
        "solution": [
          "cmp al,bl: 7 = 7",
          {
            "he": "`jg` = רק גדול ממש → לא קופץ",
            "ru": "jg = только строго больше → не прыгает",
            "en": "jg = strictly greater only → no jump"
          },
          "mov cl,1 → jmp E",
          {
            "he": "תשובה: 1",
            "ru": "Ответ: 1",
            "en": "Answer: 1"
          }
        ]
      },
      {
        "id": "a6",
        "level": 2,
        "label": {
          "he": "קפיצה אם אפס",
          "ru": "Переход, если ноль",
          "en": "Jump if zero"
        },
        "kind": "number",
        "text": {
          "he": "מה יהיה ב־`DL` בסוף?\n```\nmov cl,3\nsub cl,3\njz Z\nmov dl,1\njmp E\nZ: mov dl,2\nE: ret\n```",
          "ru": "Что будет в DL в конце?\n```\nmov cl,3\nsub cl,3\njz Z\nmov dl,1\njmp E\nZ: mov dl,2\nE: ret\n```",
          "en": "What is in DL at the end?\n```\nmov cl,3\nsub cl,3\njz Z\nmov dl,1\njmp E\nZ: mov dl,2\nE: ret\n```"
        },
        "example": {
          "he": "עם `sub cl,2`: `CL = 1`, לא אפס, `jz` לא קופץ, ו־`DL = 1`.",
          "ru": "С sub cl,2: CL = 1, не ноль, jz не прыгает, и DL = 1.",
          "en": "With sub cl,2: CL = 1, not zero, jz does not jump, and DL = 1."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "מה התוצאה של `sub cl,3`? מה עושה `jz` כשהתוצאה 0?",
            "ru": "Какой результат у sub cl,3? Что делает jz, когда результат 0?",
            "en": "What is the result of sub cl,3? What does jz do when the result is 0?"
          }
        ],
        "solution": [
          "3 − 3 = 0 → ZF = 1",
          {
            "he": "`jz Z` קופץ",
            "ru": "jz Z прыгает",
            "en": "jz Z jumps"
          },
          "Z: mov dl,2",
          {
            "he": "תשובה: 2",
            "ru": "Ответ: 2",
            "en": "Answer: 2"
          }
        ]
      },
      {
        "id": "a7",
        "level": 1,
        "label": {
          "he": "השוואה לא משנה",
          "ru": "Сравнение не меняет",
          "en": "A compare changes nothing"
        },
        "kind": "number",
        "text": {
          "he": "מה יהיה ב־`AL` אחרי שתי השורות? (התשובה בעשרוני)\n```\nmov al,9\ncmp al,4\n```",
          "ru": "Что будет в AL после двух строк? (ответ в десятичной)\n```\nmov al,9\ncmp al,4\n```",
          "en": "What is in AL after the two lines? (answer in decimal)\n```\nmov al,9\ncmp al,4\n```"
        },
        "example": {
          "he": "`mov al,9` ואז `sub al,4` כן משנה: `AL = 5`.",
          "ru": "mov al,9, потом sub al,4 меняет: AL = 5.",
          "en": "mov al,9 then sub al,4 does change it: AL = 5."
        },
        "answer": {
          "value": "9"
        },
        "hints": [
          {
            "he": "`cmp` שומר תוצאה ב־`AL`?",
            "ru": "cmp сохраняет результат в AL?",
            "en": "Does cmp store a result in AL?"
          }
        ],
        "solution": [
          "mov al,9 → AL = 9",
          {
            "he": "`cmp al,4` רק משנה דגלים",
            "ru": "cmp al,4 меняет только флаги",
            "en": "cmp al,4 only changes flags"
          },
          {
            "he": "תשובה: 9",
            "ru": "Ответ: 9",
            "en": "Answer: 9"
          }
        ]
      },
      {
        "id": "a8",
        "label": {
          "he": "שני תאי זיכרון",
          "ru": "Две ячейки памяти",
          "en": "Two memory cells"
        },
        "kind": "choice",
        "text": {
          "he": "איזו שורה לא תעבוד?",
          "ru": "Какая строка не сработает?",
          "en": "Which line will not work?"
        },
        "options": [
          "mov ax,[400h]",
          "add ax,[380h]",
          "mov [600h],[400h]",
          "mov [600h],al"
        ],
        "example": {
          "he": "במקום `mov [700h],[300h]` כותבים שתי שורות: `mov al,[300h]` ואז `mov [700h],al`.",
          "ru": "Вместо mov [700h],[300h] пишем две строки: mov al,[300h], потом mov [700h],al.",
          "en": "Instead of mov [700h],[300h] write two lines: mov al,[300h], then mov [700h],al."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "בכמה מהשורות יש שני תאי זיכרון (שני זוגות `[ ]`)?",
            "ru": "В какой строке две ячейки памяти (две пары [ ])?",
            "en": "Which line has two memory cells (two pairs of [ ])?"
          }
        ],
        "solution": [
          {
            "he": "`mov ax,[400h]`: תא → רגיסטר ✅",
            "ru": "mov ax,[400h]: ячейка → регистр ✅",
            "en": "mov ax,[400h]: cell → register ✅"
          },
          {
            "he": "`add ax,[380h]`: רגיסטר + תא ✅",
            "ru": "add ax,[380h]: регистр + ячейка ✅",
            "en": "add ax,[380h]: register + cell ✅"
          },
          {
            "he": "`mov [600h],[400h]`: תא → תא ❌",
            "ru": "mov [600h],[400h]: ячейка → ячейка ❌",
            "en": "mov [600h],[400h]: cell → cell ❌"
          },
          {
            "he": "תשובה: `mov [600h],[400h]`",
            "ru": "Ответ: mov [600h],[400h]",
            "en": "Answer: mov [600h],[400h]"
          }
        ]
      },
      {
        "id": "a9",
        "label": {
          "he": "הכתובת שברגיסטר",
          "ru": "Адрес в SI",
          "en": "The address in SI"
        },
        "kind": "choice",
        "text": {
          "he": "מה נכון אחרי התוכנית?\n```\nmov si,600h\nmov al,5\nmov [si+1],al\nret\n```",
          "ru": "Что верно после программы?\n```\nmov si,600h\nmov al,5\nmov [si+1],al\nret\n```",
          "en": "What is true after the program?\n```\nmov si,600h\nmov al,5\nmov [si+1],al\nret\n```"
        },
        "options": [
          {
            "he": "`SI = 600H`, ובתא `601H` יש 5",
            "ru": "SI = 600H, и в ячейке 601H 5",
            "en": "SI = 600H, and cell 601H holds 5"
          },
          {
            "he": "`SI = 601H`, ובתא `601H` יש 5",
            "ru": "SI = 601H, и в ячейке 601H 5",
            "en": "SI = 601H, and cell 601H holds 5"
          },
          {
            "he": "`SI = 600H`, ובתא `600H` יש 5",
            "ru": "SI = 600H, и в ячейке 600H 5",
            "en": "SI = 600H, and cell 600H holds 5"
          }
        ],
        "example": {
          "he": "`mov si,300h` ואז `mov [si],al`: ה־`AL` נכתב לתא `300H`, ו־`SI` נשאר `300H`.",
          "ru": "mov si,300h, потом mov [si],al: AL пишется в ячейку 300H, а SI остаётся 300H.",
          "en": "mov si,300h then mov [si],al: AL is written to cell 300H, and SI stays 300H."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "`[si+1]` משנה את `SI` או רק בוחר תא?",
            "ru": "[si+1] меняет SI или только выбирает ячейку?",
            "en": "Does [si+1] change SI or only pick a cell?"
          }
        ],
        "solution": [
          "mov si,600h → SI = 600H",
          "mov al,5 → AL = 5",
          {
            "he": "`[si+1]` = התא `601H` → בו 5",
            "ru": "[si+1] = ячейка 601H → в ней 5",
            "en": "[si+1] = cell 601H → it gets 5"
          },
          {
            "he": "`SI` לא השתנה: `600H`",
            "ru": "SI не изменился: 600H",
            "en": "SI did not change: 600H"
          }
        ]
      }
    ]
  }
};
