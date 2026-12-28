/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Karnaugh answers were checked in Python by expanding each simplified function back to its rows; register values were checked with a small 8086 MOV simulator. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["computer-2026-11-19"] = {
  "id": "computer-2026-11-19",
  "subject": "computer",
  "date": "2026-11-19",
  "title": {
    "he": "מפת קרנו, ופתיחה לאסמבלר: רגיסטרים ו־`MOV`",
    "ru": "Карта Карно и начало ассемблера: регистры и MOV",
    "en": "The Karnaugh map, and a start in assembly: registers and MOV"
  },
  "summary": {
    "he": "השיעור האחרון במערכות ספרתיות: מפונקציה לפחות שערים בעזרת מפת קרנו של 3 ו־4 משתנים (סדר קבוע, זוגות ורביעיות, \"גליל\"). אחר כך פתיחה לאסמבלר: ביט, בית ומילה, הרגיסטרים `AX`, `BX`, `CX`, `DX` וחלוקה ל־`AH` ו־`AL`, הפקודה `MOV` וכללי הגודל.",
    "ru": "Последний урок по цифровым системам: от функции к меньшему числу вентилей с картой Карно на 3 и 4 переменные (постоянный порядок, пары и четвёрки, «цилиндр»). Потом начало ассемблера: бит, байт и слово, регистры AX, BX, CX, DX и деление на AH и AL, команда MOV и правила размера.",
    "en": "The last lesson on digital systems: from a function to fewer gates with a Karnaugh map of 3 and 4 variables (a fixed order, pairs and quads, the \"cylinder\"). Then a start in assembly: bit, byte and word, the registers AX, BX, CX, DX and the split into AH and AL, the MOV command and the size rules."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "מטבלת אמת לפונקציה, ולמה לצמצם",
        "ru": "От таблицы истинности к функции и зачем упрощать",
        "en": "From a truth table to a function, and why simplify"
      },
      "text": {
        "he": "חזרה קצרה: לוקחים מטבלת האמת את השורות שבהן יש `1`, ולכל שורה כותבים מכפלה של שלוש אותיות (עם גג אם הערך `0`). בין המכפלות `+`.\nהדוגמה מהלוח: `1` בשורות `1, 4, 6, 7`.\nכל מכפלה היא שער `AND`, ה־`+` הוא שער `OR`, וכל גג הוא `NOT`. ככל שיש יותר שערים, למעבד יש יותר עבודה: זמן, כסף ורכיבים. לכן רוצים פונקציה קצרה יותר.",
        "ru": "Коротко повторили: из таблицы истинности берём строки с 1, и для каждой пишем произведение трёх букв (с чертой, если значение 0). Между произведениями +.\nПример с доски: 1 в строках 1, 4, 6, 7.\nКаждое произведение это вентиль AND, + это вентиль OR, а каждая черта это NOT. Чем больше вентилей, тем больше работы у процессора: время, деньги и детали. Поэтому хотим функцию короче.",
        "en": "A short review: take the rows with 1 from the truth table, and for each row write a product of three letters (with a bar if the value is 0). Put + between the products.\nThe board example: 1 in rows 1, 4, 6, 7.\nEach product is an AND gate, the + is an OR gate, and each bar is a NOT. The more gates, the more work for the processor: time, money and parts. So we want a shorter function."
      },
      "math": [
        "A B C | f",
        "0 0 1 | 1   ← row 1",
        "1 0 0 | 1   ← row 4",
        "1 1 0 | 1   ← row 6",
        "1 1 1 | 1   ← row 7",
        "",
        "f = A̅B̅C + AB̅C̅ + ABC̅ + ABC"
      ],
      "why": {
        "he": "תנאי בתוכנית, כמו \"אם `A` גדול מ־`B`\", יושב בסוף על טרנזיסטורים ושערים. פחות שערים זה מעגל קטן, זול ומהיר יותר.",
        "ru": "Условие в программе, например «если A больше B», в итоге работает на транзисторах и вентилях. Меньше вентилей это схема меньше, дешевле и быстрее.",
        "en": "A condition in a program, like \"if A is greater than B\", ends up running on transistors and gates. Fewer gates means a smaller, cheaper and faster circuit."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מפת קרנו של 3 משתנים",
        "ru": "Карта Карно на 3 переменные",
        "en": "A Karnaugh map of 3 variables"
      },
      "text": {
        "he": "מפת קרנו היא סידור קבוע של כל הצירופים בטבלה, שעוזר לצמצם. עם 3 משתנים יש 8 תאים: 4 עמודות ו־2 שורות.\nהעמודות לפי `AB`: `A̅B̅`, `A̅B`, `AB`, `AB̅`. השורות: `C̅` ו־`C`.\nאת הסדר אסור לשנות. לכל מכפלה בפונקציה מסמנים `1` בתא שלה.",
        "ru": "Карта Карно это постоянный порядок всех комбинаций в таблице, который помогает упрощать. При 3 переменных 8 клеток: 4 столбца и 2 строки.\nСтолбцы по AB: A̅B̅, A̅B, AB, AB̅. Строки: C̅ и C.\nПорядок менять нельзя. Для каждого произведения функции ставим 1 в его клетку.",
        "en": "A Karnaugh map is a fixed arrangement of all the combinations in a table that helps to simplify. With 3 variables there are 8 cells: 4 columns and 2 rows.\nThe columns by AB: A̅B̅, A̅B, AB, AB̅. The rows: C̅ and C.\nThe order must not change. For each product of the function, mark 1 in its cell."
      },
      "math": [
        "         A̅B̅    A̅B    AB    AB̅",
        "C̅    |   0     0     1     1",
        "C    |   1     0     1     0"
      ],
      "why": {
        "he": "הסדר `00, 01, 11, 10` ולא `00, 01, 10, 11`: בין כל שתי עמודות שכנות משתנה רק משתנה אחד. רק כך שני `1` שכנים אומרים \"משתנה אחד לא משנה כאן\".",
        "ru": "Порядок 00, 01, 11, 10, а не 00, 01, 10, 11: между двумя соседними столбцами меняется только одна переменная. Только так две соседние 1 значат «одна переменная здесь не важна».",
        "en": "The order is 00, 01, 11, 10 and not 00, 01, 10, 11: between two neighbouring columns only one variable changes. Only then do two neighbouring 1s mean \"one variable does not matter here\"."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מקבצים `1` שכנים",
        "ru": "Объединяем соседние 1",
        "en": "Grouping neighbouring 1s"
      },
      "text": {
        "he": "מקיפים `1` צמודים בקבוצות: זוג (2), רביעייה (4), שמינייה (8). קבוצה של 3 אסורה.\nאפשר להשתמש באותו `1` בכמה קבוצות, גם אם הוא כבר תפוס.\n`1` שאין לו שכן נשאר בודד.\nהמפה היא כמו גליל: העמודה הראשונה והאחרונה שכנות. אם מגלגלים את הדף, הן נוגעות.",
        "ru": "Обводим соседние 1 группами: пара (2), четвёрка (4), восьмёрка (8). Группа из 3 нельзя.\nОдну и ту же 1 можно брать в несколько групп, даже если она уже занята.\n1 без соседа остаётся одна.\nКарта как цилиндр: первый и последний столбец соседи. Если свернуть лист, они касаются.",
        "en": "Circle neighbouring 1s in groups: a pair (2), a quad (4), an eight (8). A group of 3 is not allowed.\nThe same 1 can be used in several groups, even if it is already taken.\nA 1 with no neighbour stays alone.\nThe map is like a cylinder: the first and the last columns are neighbours. Roll the page and they touch."
      },
      "why": {
        "he": "גודל קבוצה הוא תמיד חזקה של 2, כי כל קבוצה מוחקת משתנה שלם: זוג מוחק אחד, רביעייה מוחקת שניים. בשלושה תאים אין משתנה שמופיע בדיוק חצי מהזמן עם גג וחצי בלי.",
        "ru": "Размер группы всегда степень 2, потому что каждая группа убирает целую переменную: пара убирает одну, четвёрка две. В трёх клетках нет переменной, которая ровно половину раз с чертой и половину без.",
        "en": "A group size is always a power of 2, because each group removes a whole variable: a pair removes one, a quad removes two. In three cells no variable is with a bar exactly half the time and without it the other half."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מוציאים מכל קבוצה את מה שמשותף",
        "ru": "Из каждой группы берём общее",
        "en": "From each group take what is shared"
      },
      "text": {
        "he": "לכל קבוצה כותבים רק את המשתנים שלא משתנים בתוכה. משתנה שמופיע פעם עם גג ופעם בלי, נמחק.\nבדוגמה מהלוח:\nהזוג `AB̅C̅` ו־`ABC̅`: `B` מתחלף, נשאר `AC̅`.\nהזוג `ABC̅` ו־`ABC`: `C` מתחלף, נשאר `AB`.\n`A̅B̅C` בודד ונשאר כמו שהוא.\nהתוצאה: 3 מכפלות במקום 4, וכל אחת קצרה יותר.",
        "ru": "Для каждой группы пишем только те переменные, которые внутри не меняются. Переменная, которая то с чертой, то без, пропадает.\nВ примере с доски:\nПара AB̅C̅ и ABC̅: B меняется, остаётся AC̅.\nПара ABC̅ и ABC: C меняется, остаётся AB.\nA̅B̅C одна и остаётся как есть.\nИтог: 3 произведения вместо 4, и каждое короче.",
        "en": "For each group write only the variables that do not change inside it. A variable that appears once with a bar and once without is dropped.\nIn the board example:\nThe pair AB̅C̅ and ABC̅: B changes, AC̅ remains.\nThe pair ABC̅ and ABC: C changes, AB remains.\nA̅B̅C is alone and stays as it is.\nThe result: 3 products instead of 4, and each one is shorter."
      },
      "math": [
        "AB̅C̅ + ABC̅  →  AC̅",
        "ABC̅ + ABC    →  AB",
        "A̅B̅C         →  A̅B̅C",
        "",
        "f = A̅B̅C + AC̅ + AB"
      ],
      "why": {
        "he": "כמו גורם משותף בחשבון: `ABC̅ + ABC = AB(C̅ + C)`, ו־`C̅ + C` תמיד `1`. המפה פשוט מראה את זה בעין.",
        "ru": "Как общий множитель в алгебре: ABC̅ + ABC = AB(C̅ + C), а C̅ + C всегда 1. Карта просто показывает это глазами.",
        "en": "Like a common factor in algebra: ABC̅ + ABC = AB(C̅ + C), and C̅ + C is always 1. The map just shows it to the eye."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מפה של 4 משתנים",
        "ru": "Карта на 4 переменные",
        "en": "A map of 4 variables"
      },
      "text": {
        "he": "עם 4 משתנים יש `2⁴ = 16` תאים: עמודות לפי `AB` ושורות לפי `CD`, באותו סדר `00, 01, 11, 10`.\nבניית טבלת אמת של 4 משתנים: בעמודת `A` מחליפים כל 8 שורות, ב־`B` כל 4, ב־`C` כל 2, וב־`D` כל שורה.\nכשנותנים מספר שורה, הופכים אותו לבינארי. למשל `12 = 8 + 4`, כלומר `1100`: `A = 1`, `B = 1`, `C = 0`, `D = 0`.",
        "ru": "При 4 переменных 2⁴ = 16 клеток: столбцы по AB, строки по CD, в том же порядке 00, 01, 11, 10.\nКак строить таблицу истинности на 4 переменные: в столбце A меняем каждые 8 строк, в B каждые 4, в C каждые 2, в D каждую строку.\nКогда дают номер строки, переводим его в двоичный. Например 12 = 8 + 4, то есть 1100: A = 1, B = 1, C = 0, D = 0.",
        "en": "With 4 variables there are 2⁴ = 16 cells: columns by AB and rows by CD, in the same order 00, 01, 11, 10.\nBuilding a 4-variable truth table: in column A switch every 8 rows, in B every 4, in C every 2, and in D every row.\nWhen a row number is given, turn it into binary. For example 12 = 8 + 4, that is 1100: A = 1, B = 1, C = 0, D = 0."
      },
      "math": [
        "         A̅B̅    A̅B    AB    AB̅",
        "C̅D̅   |",
        "C̅D   |",
        "CD   |",
        "CD̅   |",
        "",
        "12 = 8 + 4 = 1100  →  A B C̅ D̅"
      ],
      "why": {
        "he": "`A` הוא הספרה השמאלית, ששווה 8. לכן הוא מתחלף הכי לאט. `D` הוא הספרה הימנית, ששווה 1, ומתחלף בכל שורה.",
        "ru": "A это левая цифра, она стоит 8. Поэтому она меняется медленнее всех. D это правая цифра, она стоит 1 и меняется в каждой строке.",
        "en": "A is the leftmost digit, worth 8. So it changes the slowest. D is the rightmost digit, worth 1, and it changes on every row."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "כמה שפחות קבוצות, כמה שיותר גדולות",
        "ru": "Как можно меньше групп и как можно крупнее",
        "en": "As few groups as possible, as big as possible"
      },
      "text": {
        "he": "המטרה: לצמצם עד שאי אפשר יותר. קבוצה גדולה נותנת מכפלה קצרה, ופחות קבוצות נותנות פחות מכפלות. כך יש פחות שערים.\nאם אפשר רביעייה, לא מסתפקים בשני זוגות. ואם כל `1` כבר נמצא בקבוצה, לא מוסיפים עוד קבוצה.\nבסוף השיעור היה תרגיל מילולי עם חיישנים (חיישן תקין, טמפרטורה, רטט) ומנוע שעובד או לא: מגדירים משתנים, בונים טבלה, ממלאים מפה ומצמצמים.",
        "ru": "Цель: упрощать, пока уже нельзя. Большая группа даёт короткое произведение, а меньше групп дают меньше произведений. Так меньше вентилей.\nЕсли можно четвёрку, не берём две пары. А если каждая 1 уже в группе, лишнюю группу не добавляем.\nВ конце урока была текстовая задача с датчиками (датчик исправен, температура, вибрация) и мотором, который работает или нет: задаём переменные, строим таблицу, заполняем карту и упрощаем.",
        "en": "The goal: simplify until you cannot any more. A big group gives a short product, and fewer groups give fewer products. That means fewer gates.\nIf a quad is possible, do not settle for two pairs. And if every 1 is already in a group, do not add another group.\nAt the end of the lesson there was a word problem with sensors (sensor OK, temperature, vibration) and a motor that works or not: define variables, build a table, fill the map and simplify."
      },
      "why": {
        "he": "אותו `1` מותר בכמה קבוצות, ולכן כדאי להגדיל קבוצה גם אם חלק מהתאים כבר בשימוש. זה לא מוסיף שער, רק מקצר מכפלה.",
        "ru": "Одну 1 можно брать в несколько групп, поэтому стоит увеличить группу, даже если часть клеток уже занята. Это не добавляет вентиль, а только укорачивает произведение.",
        "en": "The same 1 may be in several groups, so it pays to enlarge a group even if some cells are already used. That adds no gate, it only shortens a product."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "אסמבלר: קרוב לשפת המכונה",
        "ru": "Ассемблер: близко к машинному языку",
        "en": "Assembly: close to machine language"
      },
      "text": {
        "he": "אחרי ההפסקה עברנו לאסמבלר. אסמבלר היא שפה קרובה לשפת המכונה (אפסים ואחדים).\nחזרה לשיעור הראשון: ה־`CPU` הוא המעבד, בנוי מהרבה טרנזיסטורים. חלק מהרכיבים שבתוכו נקראים רגיסטרים (אוגרים): תאי זיכרון קטנים ומהירים בתוך המעבד.\n`8` ביטים הם בית (`byte`). שני בתים, `16` ביטים, הם מילה (`word`).",
        "ru": "После перерыва перешли к ассемблеру. Ассемблер это язык, близкий к машинному (нули и единицы).\nПовтор с первого урока: CPU это процессор, он сделан из множества транзисторов. Часть деталей внутри называется регистрами: маленькие быстрые ячейки памяти внутри процессора.\n8 бит это байт (byte). Два байта, 16 бит, это слово (word).",
        "en": "After the break we moved to assembly. Assembly is a language close to machine language (zeros and ones).\nBack to the first lesson: the CPU is the processor, built from many transistors. Some of the parts inside it are called registers: small, fast memory cells inside the processor.\n8 bits are a byte. Two bytes, 16 bits, are a word."
      },
      "why": {
        "he": "ב־`Java` הקומפיילר מתרגם בשבילנו ובודק שגיאות. באסמבלר כל פקודה קרובה מאוד למה שהמעבד באמת עושה, ולכן רואים מה קורה בפנים.",
        "ru": "В Java компилятор переводит за нас и проверяет ошибки. В ассемблере каждая команда очень близка к тому, что процессор делает на самом деле, поэтому видно, что происходит внутри.",
        "en": "In Java the compiler translates for us and checks errors. In assembly each command is very close to what the processor really does, so you see what happens inside."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הרגיסטרים `AX`, `BX`, `CX`, `DX`",
        "ru": "Регистры AX, BX, CX, DX",
        "en": "The registers AX, BX, CX, DX"
      },
      "text": {
        "he": "ארבעת הרגיסטרים הכלליים הם `AX`, `BX`, `CX`, `DX`, כל אחד `16` ביטים.\nכל אחד מתחלק לשני חצאים של `8` ביטים: `AX` הוא `AH` (החלק הגבוה, `High`) ו־`AL` (החלק הנמוך, `Low`). כך גם `BH`/`BL`, `CH`/`CL`, `DH`/`DL`.\nלכל רגיסטר יש תפקיד. מהשיעור: `AX` הוא הצובר (`accumulator`), לפעולות חשבון ולוגיקה כמו `ADD` ו־`SUB`. `BX` חשוב לגישה לזיכרון. `DX` הוא סוג של רזרבה לנתונים.",
        "ru": "Четыре общих регистра: AX, BX, CX, DX, каждый по 16 бит.\nКаждый делится на две половины по 8 бит: AX это AH (старшая часть, High) и AL (младшая часть, Low). Так же BH/BL, CH/CL, DH/DL.\nУ каждого регистра своя роль. С урока: AX это аккумулятор (accumulator), для арифметики и логики, например ADD и SUB. BX важен для доступа к памяти. DX это как бы запас для данных.",
        "en": "The four general registers are AX, BX, CX, DX, each 16 bits.\nEach splits into two 8-bit halves: AX is AH (the high part) and AL (the low part). The same for BH/BL, CH/CL, DH/DL.\nEach register has a role. From class: AX is the accumulator, for arithmetic and logic like ADD and SUB. BX matters for memory access. DX is a kind of reserve for data."
      },
      "math": [
        "AX = | AH (8) | AL (8) |   = 16 bits",
        "BX = | BH | BL |",
        "CX = | CH | CL |",
        "DX = | DH | DL |"
      ],
      "why": {
        "he": "כשעובדים עם `AL` או `AH` לבד, משנים רק חצי, והחצי השני נשאר. אפשר לעבוד עם כל `AX` (16 ביט) או רק עם חצי (8 ביט).",
        "ru": "Когда работаешь только с AL или AH, меняется только половина, а вторая остаётся. Можно работать со всем AX (16 бит) или только с половиной (8 бит).",
        "en": "When you work with AL or AH alone, only half changes and the other half stays. You can work with the whole AX (16 bits) or just a half (8 bits)."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`MOV`: פקודה ואופרנדים",
        "ru": "MOV: команда и операнды",
        "en": "MOV: the command and its operands"
      },
      "text": {
        "he": "לפקודה קוראים `opcode` (מלשון `operation`), ולמה שהיא עובדת עליו קוראים אופרנדים. ב־`mov al, 15` הפקודה היא `mov`, והאופרנדים `al` ו־`15`.\n`MOV` מעתיקה מימין לשמאל: מה שמימין לפסיק נכנס למה שמשמאל. אחרי `mov al, 15`, ב־`AL` יש `15`, כלומר `00001111`.\n`mov bl, al` מעתיק את `AL` ל־`BL`. `AL` לא נמחק, רק הועתק.",
        "ru": "Команду называют opcode (от operation), а то, с чем она работает, операндами. В mov al, 15 команда mov, а операнды al и 15.\nMOV копирует справа налево: то, что справа от запятой, попадает в то, что слева. После mov al, 15 в AL лежит 15, то есть 00001111.\nmov bl, al копирует AL в BL. AL не стирается, а только копируется.",
        "en": "The command is called the opcode (from operation), and what it works on are the operands. In mov al, 15 the command is mov, and the operands are al and 15.\nMOV copies from right to left: what is right of the comma goes into what is left. After mov al, 15, AL holds 15, that is 00001111.\nmov bl, al copies AL into BL. AL is not erased, only copied."
      },
      "math": [
        "mov al, 15      ; AL = 15 = 00001111",
        "mov al, 12h",
        "mov bl, al      ; BL = 12h, AL still 12h"
      ],
      "why": {
        "he": "השם `MOV` (להזיז) מטעה: בפועל זו העתקה. המקור נשאר כמו שהיה.",
        "ru": "Название MOV («переместить») обманчиво: на деле это копирование. Источник остаётся как был.",
        "en": "The name MOV (\"move\") is misleading: it is really a copy. The source stays as it was."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "כללי הגודל",
        "ru": "Правила размера",
        "en": "The size rules"
      },
      "text": {
        "he": "רגיסטר לרגיסטר: שניהם באותו גודל. `mov bx, al` אסור: `BX` הוא 16 ביט ו־`AL` הוא 8.\nקבוע לרגיסטר: הקבוע צריך להיכנס. ספרה הקסדצימלית אחת היא 4 ביטים, ולכן ל־8 ביטים (`CL`) נכנסות עד 2 ספרות, כמו `1Bh`. `1ABh` הוא כבר 12 ביט ונכנס רק לרגיסטר של 16, כמו `CX`. גם `555` עשרוני גדול מ־8 ביטים (המקסימום `255`).\nמספר הקסדצימלי שמתחיל באות כותבים עם `0` לפניו: `0Ah`.",
        "ru": "Регистр в регистр: оба одного размера. mov bx, al нельзя: BX 16 бит, а AL 8.\nКонстанта в регистр: константа должна поместиться. Одна шестнадцатеричная цифра это 4 бита, поэтому в 8 бит (CL) входит до 2 цифр, например 1Bh. 1ABh это уже 12 бит, он входит только в регистр на 16, например CX. И десятичное 555 больше 8 бит (максимум 255).\nШестнадцатеричное число, которое начинается с буквы, пишем с 0 впереди: 0Ah.",
        "en": "Register to register: both the same size. mov bx, al is not allowed: BX is 16 bits and AL is 8.\nConstant to register: the constant must fit. One hex digit is 4 bits, so 8 bits (CL) fit up to 2 digits, like 1Bh. 1ABh is already 12 bits and fits only a 16-bit register, like CX. Decimal 555 is also too big for 8 bits (the maximum is 255).\nA hex number that starts with a letter is written with a 0 in front: 0Ah."
      },
      "math": [
        "mov bx, al      ; ❌ 16 ← 8",
        "mov cl, 1Bh     ; ✅ 8 bits",
        "mov cl, 1ABh    ; ❌ 12 bits into 8",
        "mov cx, 1ABh    ; ✅ 16 bits",
        "mov al, 0Ah     ; 0 before a letter"
      ],
      "why": {
        "he": "הדוגמה מהשיעור: קופסה יכולה להכיל רק קופסה בגודל שלה או קטנה ממנה. באוטובוס עם שני מושבים אין מקום לשלישי.",
        "ru": "Пример с урока: коробка может вместить только коробку своего размера или меньше. В автобусе с двумя местами нет места третьему.",
        "en": "The class example: a box can hold only a box of its size or smaller. A bus with two seats has no room for a third."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "מפת קרנו",
        "ru": "Карта Карно",
        "en": "Karnaugh map"
      },
      "text": {
        "he": "סדר `00, 01, 11, 10`. קבוצות של 1, 2, 4, 8, לא 3.",
        "ru": "Порядок 00, 01, 11, 10. Группы по 1, 2, 4, 8, не 3.",
        "en": "Order 00, 01, 11, 10. Groups of 1, 2, 4, 8, not 3."
      }
    },
    {
      "title": {
        "he": "מה נשאר",
        "ru": "Что остаётся",
        "en": "What remains"
      },
      "text": {
        "he": "רק משתנה שלא מתחלף בקבוצה.",
        "ru": "Только переменная, которая в группе не меняется.",
        "en": "Only a variable that does not change in the group."
      }
    },
    {
      "title": {
        "he": "רגיסטרים",
        "ru": "Регистры",
        "en": "Registers"
      },
      "text": {
        "he": "`AX` = `AH` + `AL`, ‏16 = 8 + 8.",
        "ru": "AX = AH + AL, 16 = 8 + 8.",
        "en": "AX = AH + AL, 16 = 8 + 8."
      }
    },
    {
      "title": {
        "he": "`MOV`",
        "ru": "MOV",
        "en": "MOV"
      },
      "text": {
        "he": "מימין לשמאל, אותו גודל.",
        "ru": "Справа налево, одинаковый размер.",
        "en": "Right to left, the same size."
      }
    }
  ],
  "tasks": {
    "groups": {
      "km": {
        "he": "מפת קרנו",
        "ru": "Карта Карно",
        "en": "Karnaugh map"
      },
      "asm": {
        "he": "רגיסטרים ו־`MOV`",
        "ru": "Регистры и MOV",
        "en": "Registers and MOV"
      }
    },
    "teacher": [
      {
        "id": "k1",
        "group": "km",
        "label": {
          "he": "זוג במפה",
          "ru": "Пара на карте",
          "en": "A pair on the map"
        },
        "kind": "choice",
        "text": {
          "he": "בדוגמה מהלוח מקבצים לזוג את `AB̅C̅` ואת `ABC̅`. איזו מכפלה יוצאת?",
          "ru": "В примере с доски в пару объединяют AB̅C̅ и ABC̅. Какое произведение выходит?",
          "en": "In the board example AB̅C̅ and ABC̅ form a pair. Which product comes out?"
        },
        "options": [
          "AC̅",
          "AB",
          "BC̅"
        ],
        "example": {
          "he": "הזוג `ABC̅` ו־`ABC`: `C` מתחלף, ונשאר `AB`.",
          "ru": "Пара ABC̅ и ABC: C меняется, остаётся AB.",
          "en": "The pair ABC̅ and ABC: C changes, AB remains."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "איזה משתנה מופיע פעם עם גג ופעם בלי?",
            "ru": "Какая переменная то с чертой, то без?",
            "en": "Which variable is once with a bar and once without?"
          }
        ],
        "solution": [
          {
            "he": "`A` בשניהם, `C̅` בשניהם",
            "ru": "A в обоих, C̅ в обоих",
            "en": "A in both, C̅ in both"
          },
          {
            "he": "`B` מתחלף: נמחק",
            "ru": "B меняется: пропадает",
            "en": "B changes: it is dropped"
          },
          {
            "he": "תשובה: `AC̅`",
            "ru": "Ответ: AC̅",
            "en": "Answer: AC̅"
          }
        ]
      },
      {
        "id": "k2",
        "group": "km",
        "label": {
          "he": "כמה מכפלות",
          "ru": "Сколько произведений",
          "en": "How many products"
        },
        "kind": "number",
        "text": {
          "he": "הפונקציה מהלוח `f = A̅B̅C + AB̅C̅ + ABC̅ + ABC`. כמה מכפלות יש בה אחרי הצמצום במפה?",
          "ru": "Функция с доски f = A̅B̅C + AB̅C̅ + ABC̅ + ABC. Сколько в ней произведений после упрощения по карте?",
          "en": "The board function f = A̅B̅C + AB̅C̅ + ABC̅ + ABC. How many products does it have after simplifying with the map?"
        },
        "example": {
          "he": "אם `f = ABC̅ + ABC`, אחרי הצמצום נשארת מכפלה אחת: `AB`.",
          "ru": "Если f = ABC̅ + ABC, после упрощения остаётся одно произведение: AB.",
          "en": "If f = ABC̅ + ABC, after simplifying one product is left: AB."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "לאיזה `1` אין שכן במפה?",
            "ru": "У какой 1 нет соседа на карте?",
            "en": "Which 1 has no neighbour on the map?"
          },
          {
            "he": "`ABC̅` נמצא בשני זוגות.",
            "ru": "ABC̅ входит в две пары.",
            "en": "ABC̅ is in two pairs."
          }
        ],
        "solution": [
          {
            "he": "זוג `AB̅C̅ + ABC̅` → `AC̅`",
            "ru": "Пара AB̅C̅ + ABC̅ → AC̅",
            "en": "Pair AB̅C̅ + ABC̅ → AC̅"
          },
          {
            "he": "זוג `ABC̅ + ABC` → `AB`",
            "ru": "Пара ABC̅ + ABC → AB",
            "en": "Pair ABC̅ + ABC → AB"
          },
          {
            "he": "`A̅B̅C` בודד",
            "ru": "A̅B̅C одна",
            "en": "A̅B̅C alone"
          },
          "f = A̅B̅C + AC̅ + AB",
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "k3",
        "group": "km",
        "label": {
          "he": "גודל קבוצה",
          "ru": "Размер группы",
          "en": "A group size"
        },
        "kind": "choice",
        "text": {
          "he": "איזה גודל קבוצה אסור במפת קרנו?",
          "ru": "Какой размер группы нельзя на карте Карно?",
          "en": "Which group size is not allowed on a Karnaugh map?"
        },
        "options": [
          "2",
          "3",
          "4"
        ],
        "example": {
          "he": "שמונה תאים (`2³`) זו קבוצה מותרת.",
          "ru": "Восемь клеток (2³) это разрешённая группа.",
          "en": "Eight cells (2³) is an allowed group."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "גודל קבוצה הוא חזקה של 2.",
            "ru": "Размер группы это степень 2.",
            "en": "A group size is a power of 2."
          }
        ],
        "solution": [
          "2 = 2¹, 4 = 2²",
          {
            "he": "`3` אינו חזקה של 2",
            "ru": "3 не степень 2",
            "en": "3 is not a power of 2"
          },
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "k4",
        "group": "km",
        "label": {
          "he": "רביעייה",
          "ru": "Четвёрка",
          "en": "A quad"
        },
        "kind": "choice",
        "text": {
          "he": "במפה של 3 משתנים יש `1` רק בשורות `4, 5, 6, 7` (נתונים לדוגמה, לא מהשיעור). מה הפונקציה המצומצמת?",
          "ru": "На карте на 3 переменные 1 есть только в строках 4, 5, 6, 7 (пример придуман, не с урока). Какая упрощённая функция?",
          "en": "On a 3-variable map there is 1 only in rows 4, 5, 6, 7 (made-up data, not from class). What is the simplified function?"
        },
        "options": [
          "A",
          "AB",
          "AC̅"
        ],
        "example": {
          "he": "`1` רק בשורות `0, 1, 2, 3`: בכולן `A = 0`, ולכן `A̅`.",
          "ru": "1 только в строках 0, 1, 2, 3: во всех A = 0, поэтому A̅.",
          "en": "1 only in rows 0, 1, 2, 3: A = 0 in all, so A̅."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "כתבו את השורות בבינארי. מה משותף לכולן?",
            "ru": "Запиши строки в двоичном. Что у всех общее?",
            "en": "Write the rows in binary. What do they all share?"
          }
        ],
        "solution": [
          "4 = 100, 5 = 101, 6 = 110, 7 = 111",
          {
            "he": "`A = 1` בכולן. `B` ו־`C` מתחלפים",
            "ru": "A = 1 во всех. B и C меняются",
            "en": "A = 1 in all. B and C change"
          },
          {
            "he": "תשובה: `A`",
            "ru": "Ответ: A",
            "en": "Answer: A"
          }
        ]
      },
      {
        "id": "k5",
        "group": "km",
        "label": {
          "he": "הגליל",
          "ru": "Цилиндр",
          "en": "The cylinder"
        },
        "kind": "choice",
        "text": {
          "he": "במפה של 3 משתנים יש `1` רק בשורות `0, 1, 4, 5` (נתונים לדוגמה, לא מהשיעור). אלה שני התאים של העמודה הראשונה (`A̅B̅`) ושני התאים של העמודה האחרונה (`AB̅`). מה הפונקציה המצומצמת?",
          "ru": "На карте на 3 переменные 1 только в строках 0, 1, 4, 5 (пример придуман, не с урока). Это две клетки первого столбца (A̅B̅) и две клетки последнего (AB̅). Какая упрощённая функция?",
          "en": "On a 3-variable map there is 1 only in rows 0, 1, 4, 5 (made-up data, not from class). These are the two cells of the first column (A̅B̅) and the two cells of the last column (AB̅). What is the simplified function?"
        },
        "options": [
          "B̅",
          "A̅B̅ + AB̅",
          "C̅"
        ],
        "example": {
          "he": "אם יש `1` רק ב־`0` וב־`4` (`A̅B̅C̅` ו־`AB̅C̅`), הם בעמודה הראשונה והאחרונה, והזוג נותן `B̅C̅`.",
          "ru": "Если 1 только в 0 и 4 (A̅B̅C̅ и AB̅C̅), они в первом и последнем столбце, и пара даёт B̅C̅.",
          "en": "If there is 1 only in 0 and 4 (A̅B̅C̅ and AB̅C̅), they are in the first and the last column, and the pair gives B̅C̅."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "העמודה הראשונה והאחרונה שכנות. כמה תאים אפשר לקבץ יחד?",
            "ru": "Первый и последний столбцы соседи. Сколько клеток можно объединить?",
            "en": "The first and last columns are neighbours. How many cells can be grouped together?"
          }
        ],
        "solution": [
          {
            "he": "בגלל הגליל, 4 התאים הם רביעייה אחת",
            "ru": "Из-за цилиндра 4 клетки это одна четвёрка",
            "en": "Because of the cylinder the 4 cells are one quad"
          },
          {
            "he": "`A` מתחלף, `C` מתחלף, `B̅` קבוע",
            "ru": "A меняется, C меняется, B̅ постоянно",
            "en": "A changes, C changes, B̅ stays"
          },
          {
            "he": "תשובה: `B̅`",
            "ru": "Ответ: B̅",
            "en": "Answer: B̅"
          }
        ]
      },
      {
        "id": "k6",
        "group": "km",
        "label": {
          "he": "תאים במפה",
          "ru": "Клетки на карте",
          "en": "Cells on the map"
        },
        "kind": "number",
        "text": {
          "he": "כמה תאים יש במפת קרנו של 4 משתנים?",
          "ru": "Сколько клеток на карте Карно на 4 переменные?",
          "en": "How many cells does a 4-variable Karnaugh map have?"
        },
        "example": {
          "he": "עם 3 משתנים: `2³ = 8` תאים.",
          "ru": "При 3 переменных: 2³ = 8 клеток.",
          "en": "With 3 variables: 2³ = 8 cells."
        },
        "answer": {
          "value": "16"
        },
        "hints": [
          {
            "he": "כמו מספר השורות בטבלת האמת.",
            "ru": "Как число строк в таблице истинности.",
            "en": "The same as the number of rows in the truth table."
          }
        ],
        "solution": [
          "2⁴ = 16",
          {
            "he": "4 עמודות × 4 שורות",
            "ru": "4 столбца × 4 строки",
            "en": "4 columns × 4 rows"
          },
          {
            "he": "תשובה: 16",
            "ru": "Ответ: 16",
            "en": "Answer: 16"
          }
        ]
      },
      {
        "id": "k7",
        "group": "km",
        "label": {
          "he": "שורה 12",
          "ru": "Строка 12",
          "en": "Row 12"
        },
        "kind": "text",
        "text": {
          "he": "בטבלה של 4 משתנים `ABCD`, מה הערכים בשורה `12`? כתבו 4 ספרות.",
          "ru": "В таблице на 4 переменные ABCD какие значения в строке 12? Напиши 4 цифры.",
          "en": "In a 4-variable table ABCD, what are the values in row 12? Write 4 digits."
        },
        "example": {
          "he": "שורה `9 = 8 + 1` היא `1001`.",
          "ru": "Строка 9 = 8 + 1 это 1001.",
          "en": "Row 9 = 8 + 1 is 1001."
        },
        "answer": {
          "accept": [
            "1100",
            "1 1 0 0"
          ]
        },
        "hints": [
          {
            "he": "פרקו ל־`8`, `4`, `2`, `1`.",
            "ru": "Разложи на 8, 4, 2, 1.",
            "en": "Split into 8, 4, 2, 1."
          }
        ],
        "solution": [
          "12 = 8 + 4",
          "A = 1 (8), B = 1 (4), C = 0, D = 0",
          {
            "he": "תשובה: `1100`",
            "ru": "Ответ: 1100",
            "en": "Answer: 1100"
          }
        ]
      },
      {
        "id": "r1",
        "group": "asm",
        "label": {
          "he": "חמש עשרה בבינארי",
          "ru": "Пятнадцать в двоичном",
          "en": "Fifteen in binary"
        },
        "kind": "text",
        "text": {
          "he": "אחרי `mov al, 15`, מה יש ב־`AL` בבינארי? כתבו 8 ביטים.",
          "ru": "После mov al, 15 что в AL в двоичном? Напиши 8 бит.",
          "en": "After mov al, 15, what is in AL in binary? Write 8 bits."
        },
        "example": {
          "he": "`mov al, 10` נותן `00001010`.",
          "ru": "mov al, 10 даёт 00001010.",
          "en": "mov al, 10 gives 00001010."
        },
        "answer": {
          "accept": [
            "00001111"
          ]
        },
        "hints": [
          {
            "he": "`15 = 8 + 4 + 2 + 1`",
            "ru": "15 = 8 + 4 + 2 + 1",
            "en": "15 = 8 + 4 + 2 + 1"
          },
          {
            "he": "`AL` הוא 8 ביטים: משלימים באפסים משמאל.",
            "ru": "AL это 8 бит: слева дополняем нулями.",
            "en": "AL is 8 bits: pad with zeros on the left."
          }
        ],
        "solution": [
          "15 = 1111",
          {
            "he": "8 ביטים: `00001111`",
            "ru": "8 бит: 00001111",
            "en": "8 bits: 00001111"
          },
          {
            "he": "תשובה: `00001111`",
            "ru": "Ответ: 00001111",
            "en": "Answer: 00001111"
          }
        ]
      },
      {
        "id": "r2",
        "group": "asm",
        "label": {
          "he": "העתקה בין רגיסטרים",
          "ru": "Копирование между регистрами",
          "en": "Copying between registers"
        },
        "kind": "text",
        "text": {
          "he": "מה יש ב־`BL` אחרי שתי הפקודות? (כתבו בלי `h`)\n```\nmov al, 12h\nmov bl, al\n```",
          "ru": "Что в BL после двух команд? (пиши без h)\n```\nmov al, 12h\nmov bl, al\n```",
          "en": "What is in BL after the two commands? (write without h)\n```\nmov al, 12h\nmov bl, al\n```"
        },
        "example": {
          "he": "`mov cl, 7h` ואז `mov dl, cl`: `DL = 7h`.",
          "ru": "mov cl, 7h, потом mov dl, cl: DL = 7h.",
          "en": "mov cl, 7h then mov dl, cl: DL = 7h."
        },
        "answer": {
          "accept": [
            "12",
            "12h"
          ]
        },
        "hints": [
          {
            "he": "מימין לשמאל: מה שב־`AL` נכנס ל־`BL`.",
            "ru": "Справа налево: то, что в AL, попадает в BL.",
            "en": "Right to left: what is in AL goes into BL."
          }
        ],
        "solution": [
          "AL = 12h",
          "BL ← AL",
          {
            "he": "תשובה: `12` (ו־`AL` עדיין `12`)",
            "ru": "Ответ: 12 (и AL всё ещё 12)",
            "en": "Answer: 12 (and AL is still 12)"
          }
        ]
      },
      {
        "id": "r3",
        "group": "asm",
        "label": {
          "he": "גדלים שונים",
          "ru": "Разные размеры",
          "en": "Different sizes"
        },
        "kind": "choice",
        "text": {
          "he": "האם הפקודה `mov bx, al` מותרת?",
          "ru": "Можно ли команду mov bx, al?",
          "en": "Is the command mov bx, al allowed?"
        },
        "options": [
          {
            "he": "כן",
            "ru": "да",
            "en": "yes"
          },
          {
            "he": "לא, הגדלים שונים",
            "ru": "нет, размеры разные",
            "en": "no, the sizes differ"
          }
        ],
        "example": {
          "he": "`mov bl, al` מותר: שניהם 8 ביטים.",
          "ru": "mov bl, al можно: оба по 8 бит.",
          "en": "mov bl, al is allowed: both are 8 bits."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "כמה ביטים ב־`BX`? וכמה ב־`AL`?",
            "ru": "Сколько бит в BX? А в AL?",
            "en": "How many bits in BX? And in AL?"
          }
        ],
        "solution": [
          "BX = 16, AL = 8",
          {
            "he": "רגיסטר לרגיסטר רק באותו גודל",
            "ru": "Регистр в регистр только одного размера",
            "en": "Register to register only at the same size"
          },
          {
            "he": "תשובה: לא",
            "ru": "Ответ: нет",
            "en": "Answer: no"
          }
        ]
      },
      {
        "id": "r4",
        "group": "asm",
        "label": {
          "he": "קבוע שנכנס",
          "ru": "Константа, которая помещается",
          "en": "A constant that fits"
        },
        "kind": "choice",
        "text": {
          "he": "איזו פקודה מותרת?",
          "ru": "Какая команда разрешена?",
          "en": "Which command is allowed?"
        },
        "options": [
          "mov cl, 1Bh",
          "mov cl, 1ABh",
          "mov cl, 555"
        ],
        "example": {
          "he": "`mov cx, 1ABh` מותר: `CX` הוא 16 ביט.",
          "ru": "mov cx, 1ABh можно: CX это 16 бит.",
          "en": "mov cx, 1ABh is allowed: CX is 16 bits."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "ל־`CL` נכנסות עד 2 ספרות הקסדצימליות (8 ביט).",
            "ru": "В CL входит до 2 шестнадцатеричных цифр (8 бит).",
            "en": "CL fits up to 2 hex digits (8 bits)."
          }
        ],
        "solution": [
          {
            "he": "`1Bh`: שתי ספרות, 8 ביט ✅",
            "ru": "1Bh: две цифры, 8 бит ✅",
            "en": "1Bh: two digits, 8 bits ✅"
          },
          {
            "he": "`1ABh`: 12 ביט ❌",
            "ru": "1ABh: 12 бит ❌",
            "en": "1ABh: 12 bits ❌"
          },
          {
            "he": "`555` גדול מ־`255` ❌",
            "ru": "555 больше 255 ❌",
            "en": "555 is more than 255 ❌"
          },
          {
            "he": "תשובה: `mov cl, 1Bh`",
            "ru": "Ответ: mov cl, 1Bh",
            "en": "Answer: mov cl, 1Bh"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 2,
        "label": {
          "he": "ארבעה משתנים",
          "ru": "Четыре переменные",
          "en": "Four variables"
        },
        "kind": "choice",
        "text": {
          "he": "במפה של 4 משתנים יש `1` רק בשורות `0, 1, 2, 3`. מה הפונקציה המצומצמת?",
          "ru": "На карте на 4 переменные 1 только в строках 0, 1, 2, 3. Какая упрощённая функция?",
          "en": "On a 4-variable map there is 1 only in rows 0, 1, 2, 3. What is the simplified function?"
        },
        "options": [
          "A̅",
          "A̅B̅",
          "C̅D̅"
        ],
        "example": {
          "he": "`1` רק ב־`12, 13, 14, 15` (`11xx`) נותן `AB`.",
          "ru": "1 только в 12, 13, 14, 15 (11xx) даёт AB.",
          "en": "1 only in 12, 13, 14, 15 (11xx) gives AB."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "בבינארי: `0000` עד `0011`. מה לא משתנה?",
            "ru": "В двоичном: от 0000 до 0011. Что не меняется?",
            "en": "In binary: 0000 to 0011. What does not change?"
          }
        ],
        "solution": [
          {
            "he": "`A = 0` ו־`B = 0` בכולן",
            "ru": "A = 0 и B = 0 во всех",
            "en": "A = 0 and B = 0 in all"
          },
          {
            "he": "`C` ו־`D` מתחלפים: רביעייה",
            "ru": "C и D меняются: четвёрка",
            "en": "C and D change: a quad"
          },
          {
            "he": "תשובה: `A̅B̅`",
            "ru": "Ответ: A̅B̅",
            "en": "Answer: A̅B̅"
          }
        ]
      }
    ]
  }
};
