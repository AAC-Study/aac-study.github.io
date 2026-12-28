/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value in this file was checked by compiling and running the Java code (javac/java) with the given input. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["algo-2026-11-17"] = {
  "id": "algo-2026-11-17",
  "subject": "algo",
  "date": "2026-11-17",
  "title": {
    "he": "תרגול: סכום זוגיים, מקסימום ומינימום, לולאה בתוך לולאה",
    "ru": "Практика: сумма чётных, максимум и минимум, цикл в цикле",
    "en": "Practice: a sum of evens, max and min, a loop inside a loop"
  },
  "summary": {
    "he": "תרגול נוסף ב־`Java`: סכום המספרים הזוגיים בין שני מספרים (`%` מול קפיצות של 2), מעקב אחרי הלולאה צעד אחר צעד, קליטת `n` מספרים והדפסת הגדול, הקטן וההפרש, `if` מול `else if`, סוגריים בהדפסה, `\\n`, והסבר קצר על לולאה בתוך לולאה.",
    "ru": "Ещё практика по Java: сумма чётных чисел между двумя числами (% или шаг 2), разбор цикла по шагам, ввод n чисел и печать самого большого, самого маленького и разницы, if или else if, скобки при печати, \\n и коротко про цикл в цикле.",
    "en": "More Java practice: the sum of the even numbers between two numbers (% vs steps of 2), tracing the loop step by step, reading n numbers and printing the largest, the smallest and the difference, if vs else if, brackets when printing, \\n, and a short look at a loop inside a loop."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: סכום הזוגיים בין שני מספרים",
        "ru": "Задача: сумма чётных между двумя числами",
        "en": "Exercise: the sum of the evens between two numbers"
      },
      "text": {
        "he": "קולטים שני מספרים, `start` ו־`end`, עם `Scanner`. סוכמים את המספרים הזוגיים שביניהם ומדפיסים את הסכום.\nבתרגיל לא היה כתוב אם \"בין\" כולל את הקצוות. בשיעור הלכו לפי הדוגמה שבתרגיל: הלולאה מתחילה ב־`start + 1`. כך עם `1` ו־`10` יוצא `2 + 4 + 6 + 8 + 10 = 30`.",
        "ru": "Читаем два числа, start и end, через Scanner. Складываем чётные числа между ними и печатаем сумму.\nВ задаче не было сказано, входят ли края. На уроке пошли по примеру из задачи: цикл начинается с start + 1. Так с 1 и 10 выходит 2 + 4 + 6 + 8 + 10 = 30.",
        "en": "Read two numbers, start and end, with Scanner. Add up the even numbers between them and print the sum.\nThe exercise did not say whether \"between\" includes the ends. In class we followed the example in the exercise: the loop starts at start + 1. So with 1 and 10 we get 2 + 4 + 6 + 8 + 10 = 30."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int start = sc.nextInt();",
        "int end = sc.nextInt();",
        "int sum = 0;",
        "for (int i = start + 1; i <= end; i++) {",
        "    if (i % 2 == 0) {",
        "        sum += i;",
        "    }",
        "}",
        "System.out.println(sum);",
        "",
        "// 1  10  →  30"
      ],
      "why": {
        "he": "כשההוראה לא ברורה, הדוגמה בתרגיל אומרת מה רוצים. זה נכון גם בעבודות להגשה: בודקים את הדוגמה ובונים את הלולאה לפיה.",
        "ru": "Когда условие непонятно, пример в задаче показывает, что хотят. Это верно и для домашних работ: смотрим на пример и строим цикл по нему.",
        "en": "When the instructions are unclear, the example in the exercise shows what is wanted. The same goes for assignments: check the example and build the loop to match it."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "`sum` מתחיל ב־0, וההדפסה מחוץ ללולאה",
        "ru": "sum начинается с 0, а печать вне цикла",
        "en": "sum starts at 0, and the print is outside the loop"
      },
      "text": {
        "he": "`sum` מתחיל ב־`0`, כי עוד לא הוספנו שום מספר. בכל סיבוב מוסיפים: `sum += i`.\nאת `sum` מדפיסים אחרי הלולאה. אם ה־`println` בתוך הלולאה, מקבלים הדפסה בכל סיבוב, ורוצים רק אחת: הסכום הסופי.",
        "ru": "sum начинается с 0, потому что мы ещё ничего не прибавили. В каждом круге прибавляем: sum += i.\nsum печатаем после цикла. Если println стоит внутри цикла, печать будет на каждом круге, а нужна одна: итоговая сумма.",
        "en": "sum starts at 0, because nothing has been added yet. Each round adds: sum += i.\nsum is printed after the loop. If the println is inside the loop, it prints every round, and we want one print: the final sum."
      },
      "why": {
        "he": "`0` לא משנה סכום, ולכן הוא נקודת התחלה בטוחה. ההדפסה בפנים לא שוברת את הסכום, אבל מדפיסה גם את כל הסכומים בדרך.",
        "ru": "0 не меняет сумму, поэтому это надёжное начало. Печать внутри не ломает сумму, но печатает ещё и все промежуточные суммы.",
        "en": "0 does not change a sum, so it is a safe start. A print inside does not break the sum, but it also prints all the sums along the way."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "רק זוגיים: `%` ולא קפיצות של 2",
        "ru": "Только чётные: % , а не шаг 2",
        "en": "Only evens: % and not steps of 2"
      },
      "text": {
        "he": "בודקים זוגיות עם שארית: `i % 2 == 0`.\nבשיעור עלה רעיון לקפוץ ב־2 (`i += 2`) במקום לבדוק. זה עובד רק אם מתחילים ממספר זוגי. אם `start + 1` אי־זוגי, הקפיצות עוברות רק על אי־זוגיים.",
        "ru": "Чётность проверяем остатком: i % 2 == 0.\nНа уроке была идея шагать по 2 (i += 2) вместо проверки. Это работает, только если начать с чётного. Если start + 1 нечётное, шаги пройдут только по нечётным.",
        "en": "Check evenness with the remainder: i % 2 == 0.\nIn class someone suggested stepping by 2 (i += 2) instead of checking. That works only when you start on an even number. If start + 1 is odd, the steps land only on odd numbers."
      },
      "math": [
        "for (int i = start + 1; i <= end; i += 2)   // ❌ start = 2 → 3, 5, 7, 9",
        "if (i % 2 == 0)                            // ✅ any start"
      ],
      "why": {
        "he": "עם `start = 2`: הלולאה מתחילה ב־`3`, ואז `3, 5, 7, 9`. כולם אי־זוגיים. הבדיקה עם `%` נכונה לכל `start`.",
        "ru": "При start = 2 цикл начнётся с 3: 3, 5, 7, 9. Все нечётные. Проверка через % верна при любом start.",
        "en": "With start = 2 the loop starts at 3: 3, 5, 7, 9. All odd. The % check is right for any start."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מעקב: מה הלולאה עושה בכל סיבוב",
        "ru": "Разбор: что цикл делает на каждом круге",
        "en": "Tracing: what the loop does each round"
      },
      "text": {
        "he": "עם `1` ו־`10`:\n`i = 2`: זוגי, `sum = 2`. אחר כך `i++`.\n`i = 3`: לא זוגי, מדלגים. `i = 4`: זוגי, `sum = 6`.\nכך עד `i = 10`: `sum = 30`.\n`i = 11`: התנאי `i <= end` כבר לא מתקיים, ויוצאים מהלולאה.",
        "ru": "С 1 и 10:\ni = 2: чётное, sum = 2. Потом i++.\ni = 3: нечётное, пропускаем. i = 4: чётное, sum = 6.\nТак до i = 10: sum = 30.\ni = 11: условие i <= end уже не выполняется, выходим из цикла.",
        "en": "With 1 and 10:\ni = 2: even, sum = 2. Then i++.\ni = 3: not even, skip. i = 4: even, sum = 6.\nAnd so on until i = 10: sum = 30.\ni = 11: the condition i <= end no longer holds, and we leave the loop."
      },
      "math": [
        "i | even? | sum",
        "2 | ✅ | 2",
        "3 | ❌ | 2",
        "4 | ✅ | 6",
        "...",
        "10 | ✅ | 30",
        "11 → exit"
      ],
      "why": {
        "he": "סדר הסיבוב: בדיקת תנאי, גוף הלולאה, ורק בסוף `i++`. כשהתנאי נכשל, `Java` לא נכנסת לגוף וממשיכה לשורה שאחרי הלולאה.",
        "ru": "Порядок круга: проверка условия, тело цикла и только в конце i++. Когда условие не выполнено, Java не входит в тело и идёт к строке после цикла.",
        "en": "The order of a round: check the condition, the loop body, and only at the end i++. When the condition fails, Java does not enter the body and goes on to the line after the loop."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: הגדול, הקטן וההפרש",
        "ru": "Задача: самое большое, самое маленькое и разница",
        "en": "Exercise: the largest, the smallest and the difference"
      },
      "text": {
        "he": "קודם קולטים `n`: כמה מספרים יגיעו. ואז קולטים `n` מספרים ומדפיסים את הגדול, את הקטן ואת ההפרש ביניהם.\nאת המספר הראשון קולטים לפני הלולאה, ו־`max` ו־`min` מתחילים ממנו. לכן הלולאה רצה מ־`1` ולא מ־`0`: נשארו רק `n − 1` מספרים.\nבדוגמה מהשיעור יצא גדול `23`, קטן `4` והפרש `19`. בקוד כאן נתונים לדוגמה, לא מהשיעור.",
        "ru": "Сначала читаем n: сколько будет чисел. Потом читаем n чисел и печатаем самое большое, самое маленькое и разницу между ними.\nПервое число читаем до цикла, и max и min начинаются с него. Поэтому цикл идёт с 1, а не с 0: осталось только n − 1 чисел.\nВ примере на уроке вышло: большое 23, маленькое 4, разница 19. Числа в коде здесь придуманы, они не с урока.",
        "en": "First read n: how many numbers will come. Then read n numbers and print the largest, the smallest and the difference between them.\nThe first number is read before the loop, and max and min start from it. So the loop runs from 1, not 0: only n − 1 numbers are left.\nIn the class example the largest was 23, the smallest 4 and the difference 19. The numbers in the code here are made up, not from class."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int n = sc.nextInt();",
        "int num = sc.nextInt();",
        "int max = num;",
        "int min = num;",
        "for (int i = 1; i < n; i++) {",
        "    num = sc.nextInt();",
        "    if (num > max) {",
        "        max = num;",
        "    } else if (num < min) {",
        "        min = num;",
        "    }",
        "}",
        "System.out.println(\"max = \" + max + \"\\nmin = \" + min);",
        "System.out.println(\"diff = \" + (max - min));",
        "",
        "// 5  7 3 9 2 6  →  max = 9, min = 2, diff = 7"
      ],
      "why": {
        "he": "אם `max` מתחיל ב־`0`, ויש רק מספרים שליליים, `0` יישאר \"הגדול\" למרות שהוא לא הוקלד. כשמתחילים מהמספר הראשון, התשובה תמיד אחד המספרים שהוקלדו. ואם הלולאה הייתה מתחילה ב־`0`, התוכנית הייתה מחכה למספר אחד יותר מדי.\nעוד דבר מהשיעור: לא יוצרים משתנה חדש לכל מספר. משתמשים שוב ב־`num` וחוסכים מקום.",
        "ru": "Если max начать с 0, а все числа отрицательные, 0 останется «самым большим», хотя его не вводили. Если начать с первого числа, ответ всегда одно из введённых. А если бы цикл начинался с 0, программа ждала бы на одно число больше.\nЕщё с урока: не создаём новую переменную на каждое число. Снова используем num и экономим место.",
        "en": "If max starts at 0 and all the numbers are negative, 0 stays the \"largest\" although nobody typed it. Starting from the first number, the answer is always one of the typed numbers. And if the loop started at 0, the program would wait for one number too many.\nOne more point from class: do not create a new variable for each number. Reuse num and save space."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "`if` נפרד או `else if`?",
        "ru": "Отдельный if или else if?",
        "en": "A separate if or else if?"
      },
      "text": {
        "he": "בשיעור התחילו עם שני `if` נפרדים: אחד ל־`max` ואחד ל־`min`, \"כי התנאים לא קשורים\". אחר כך תוקן: גם `else if` עובד. מספר שגדול מ־`max` לא יכול להיות גם קטן מ־`min`, כי `min <= max` תמיד.\nשתי הדרכים נותנות אותה תוצאה. עם `else if` חוסכים בדיקה אחת כשמצאנו מקסימום חדש.",
        "ru": "На уроке начали с двух отдельных if: один для max, другой для min, «потому что условия не связаны». Потом поправили: else if тоже работает. Число больше max не может быть ещё и меньше min, потому что всегда min <= max.\nОба способа дают один результат. С else if экономим одну проверку, когда нашли новый максимум.",
        "en": "In class we started with two separate ifs: one for max and one for min, \"because the conditions are not related\". Then it was corrected: else if works too. A number bigger than max cannot also be smaller than min, because min <= max always.\nBoth ways give the same result. With else if we skip one check when a new maximum is found."
      },
      "why": {
        "he": "זה עובד כי `max` ו־`min` מתחילים מאותו מספר ראשון. לכן תמיד `min <= max`, ואין מספר שעובר את שניהם.",
        "ru": "Это работает, потому что max и min начинаются с одного и того же первого числа. Поэтому всегда min <= max, и нет числа, которое пройдёт оба условия.",
        "en": "It works because max and min start from the same first number. So min <= max always, and no number passes both conditions."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "סוגריים בהדפסה ו־`\\n`",
        "ru": "Скобки при печати и \\n",
        "en": "Brackets when printing, and \\n"
      },
      "text": {
        "he": "`\"diff = \" + max - min` לא עובר קומפילציה: `Java` מחברת קודם את הטקסט עם `max`, ואי אפשר לחסר מספר מטקסט. כותבים `\"diff = \" + (max - min)`: הסוגריים מחשבים קודם את ההפרש.\n`\\n` בתוך מחרוזת יורד שורה. כך `\"max = \" + max + \"\\nmin = \" + min` מדפיס שתי שורות ב־`println` אחד.",
        "ru": "\"diff = \" + max - min не компилируется: Java сначала склеивает текст с max, а вычесть число из текста нельзя. Пишем \"diff = \" + (max - min): скобки сначала считают разницу.\n\\n внутри строки переводит строку. Так \"max = \" + max + \"\\nmin = \" + min печатает две строки одним println.",
        "en": "\"diff = \" + max - min does not compile: Java first joins the text with max, and you cannot subtract a number from text. Write \"diff = \" + (max - min): the brackets compute the difference first.\n\\n inside a string moves to a new line. So \"max = \" + max + \"\\nmin = \" + min prints two lines with one println."
      },
      "math": [
        "System.out.println(\"diff = \" + max - min);    // ❌ compile error",
        "System.out.println(\"diff = \" + (max - min));  // ✅ diff = 7"
      ],
      "why": {
        "he": "`+` עם טקסט פירושו \"הדבקה\". הפעולות נעשות משמאל לימין, ולכן בלי סוגריים המספרים כבר הפכו לטקסט לפני החיסור.",
        "ru": "+ с текстом значит «склеить». Действия идут слева направо, поэтому без скобок числа уже стали текстом до вычитания.",
        "en": "+ with text means \"join\". The operations go left to right, so without brackets the numbers have already become text before the subtraction."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הסבר קצר: לולאה בתוך לולאה",
        "ru": "Коротко: цикл в цикле",
        "en": "A short look: a loop inside a loop"
      },
      "text": {
        "he": "בסוף השיעור הייתה הקדמה ללולאה מקוננת: `for` בתוך `for`. הלולאה הפנימית צריכה משתנה משלה (`j`). אי אפשר להשתמש שוב ב־`i`, כי הוא כבר קיים בלולאה החיצונית.\nבכל סיבוב של החיצונית, הפנימית רצה עד הסוף, ורק אז חוזרים ל־`i++`. כאן הפנימית מדפיסה 3 כוכביות עם `print` (בלי ירידת שורה), ואחריה `println()` יורד שורה.\nהקוד כאן דומה לזה מהלוח, לא העתק מדויק.",
        "ru": "В конце урока было введение во вложенный цикл: for внутри for. Внутреннему циклу нужна своя переменная (j). Снова использовать i нельзя, она уже есть во внешнем цикле.\nНа каждом круге внешнего внутренний проходит до конца, и только потом идёт i++. Здесь внутренний печатает 3 звёздочки через print (без перевода строки), а после него println() переводит строку.\nКод здесь похож на код с доски, но это не точная копия.",
        "en": "At the end of the lesson there was an intro to nested loops: a for inside a for. The inner loop needs its own variable (j). You cannot reuse i, it already exists in the outer loop.\nFor each round of the outer loop the inner one runs to the end, and only then comes i++. Here the inner loop prints 3 stars with print (no new line), and after it println() moves to a new line.\nThe code here is similar to the board, not an exact copy."
      },
      "math": [
        "for (int i = 0; i < 4; i++) {",
        "    for (int j = 0; j < 3; j++) {",
        "        System.out.print(\"*\");",
        "    }",
        "    System.out.println();",
        "}",
        "",
        "***",
        "***",
        "***",
        "***"
      ],
      "why": {
        "he": "`i` של החיצונית לא משתנה בזמן שהפנימית רצה. רק `j` עולה. לכן מספר הכוכביות הוא מספר השורות כפול מספר הכוכביות בשורה.",
        "ru": "i внешнего цикла не меняется, пока работает внутренний. Растёт только j. Поэтому звёздочек столько: строки × звёздочки в строке.",
        "en": "The outer i does not change while the inner loop runs. Only j grows. So the number of stars is rows × stars per row."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "זוגי",
        "ru": "Чётное",
        "en": "Even"
      },
      "text": {
        "he": "`i % 2 == 0`. קפיצות של 2 רק אם מתחילים בזוגי.",
        "ru": "i % 2 == 0. Шаг 2, только если начали с чётного.",
        "en": "i % 2 == 0. Steps of 2 only if you start on an even."
      }
    },
    {
      "title": {
        "he": "סכום",
        "ru": "Сумма",
        "en": "Sum"
      },
      "text": {
        "he": "מתחיל ב־`0`, מודפס אחרי הלולאה.",
        "ru": "Начинается с 0, печатается после цикла.",
        "en": "Starts at 0, printed after the loop."
      }
    },
    {
      "title": {
        "he": "`max` ו־`min`",
        "ru": "max и min",
        "en": "max and min"
      },
      "text": {
        "he": "מתחילים מהמספר הראשון. הלולאה מ־`1` עד `n − 1`.",
        "ru": "Начинаются с первого числа. Цикл с 1 до n − 1.",
        "en": "Start from the first number. The loop goes from 1 to n − 1."
      }
    },
    {
      "title": {
        "he": "סוגריים",
        "ru": "Скобки",
        "en": "Brackets"
      },
      "text": {
        "he": "`\"diff = \" + (max - min)`",
        "ru": "\"diff = \" + (max - min)",
        "en": "\"diff = \" + (max - min)"
      }
    }
  ],
  "tasks": {
    "groups": {
      "sum": {
        "he": "סכום זוגיים",
        "ru": "Сумма чётных",
        "en": "A sum of evens"
      },
      "mm": {
        "he": "גדול, קטן והפרש",
        "ru": "Большое, маленькое и разница",
        "en": "Largest, smallest and difference"
      },
      "nest": {
        "he": "לולאה בתוך לולאה",
        "ru": "Цикл в цикле",
        "en": "Nested loops"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "sum",
        "label": {
          "he": "סכום הזוגיים",
          "ru": "Сумма чётных",
          "en": "The sum of evens"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד בתורו `4` ואז `12`. מה תדפיס התוכנית?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```",
          "ru": "Пользователь ввёл по очереди 4, потом 12. Что напечатает программа?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```",
          "en": "The user typed 4, then 12. What does the program print?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```"
        },
        "example": {
          "he": "עם `3` ו־`9`: הזוגיים `4, 6, 8`, והסכום `18`.",
          "ru": "С 3 и 9: чётные 4, 6, 8, сумма 18.",
          "en": "With 3 and 9: the evens are 4, 6, 8, and the sum is 18."
        },
        "answer": {
          "value": "36"
        },
        "hints": [
          {
            "he": "הלולאה מתחילה ב־`start + 1`, כלומר ב־`5`.",
            "ru": "Цикл начинается с start + 1, то есть с 5.",
            "en": "The loop starts at start + 1, that is at 5."
          },
          {
            "he": "אילו מספרים מ־`5` עד `12` זוגיים?",
            "ru": "Какие числа от 5 до 12 чётные?",
            "en": "Which numbers from 5 to 12 are even?"
          }
        ],
        "solution": [
          {
            "he": "`i` רץ מ־`5` עד `12`",
            "ru": "i идёт от 5 до 12",
            "en": "i runs from 5 to 12"
          },
          {
            "he": "זוגיים: `6, 8, 10, 12`",
            "ru": "Чётные: 6, 8, 10, 12",
            "en": "Evens: 6, 8, 10, 12"
          },
          "6 + 8 + 10 + 12 = 36",
          {
            "he": "תשובה: 36",
            "ru": "Ответ: 36",
            "en": "Answer: 36"
          }
        ]
      },
      {
        "id": "t2",
        "group": "sum",
        "label": {
          "he": "קפיצות של שתיים",
          "ru": "Шаг по два",
          "en": "Steps of two"
        },
        "kind": "number",
        "text": {
          "he": "מישהו כתב את התוכנית עם קפיצות של 2 ובלי בדיקת זוגיות. המשתמש הקליד בתורו `2` ואז `10`. מה יודפס?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i += 2) {\n    sum += i;\n}\nSystem.out.println(sum);\n```",
          "ru": "Кто-то написал программу с шагом 2 и без проверки на чётность. Пользователь ввёл по очереди 2, потом 10. Что напечатается?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i += 2) {\n    sum += i;\n}\nSystem.out.println(sum);\n```",
          "en": "Someone wrote the program with steps of 2 and no even check. The user typed 2, then 10. What is printed?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i += 2) {\n    sum += i;\n}\nSystem.out.println(sum);\n```"
        },
        "example": {
          "he": "עם `1` ו־`10` הקפיצות מתחילות ב־`2`, ויוצא נכון: `30`.",
          "ru": "С 1 и 10 шаги начинаются с 2, и выходит верно: 30.",
          "en": "With 1 and 10 the steps start at 2, and it comes out right: 30."
        },
        "answer": {
          "value": "24"
        },
        "hints": [
          {
            "he": "מאיזה מספר מתחילה הלולאה?",
            "ru": "С какого числа начинается цикл?",
            "en": "Which number does the loop start from?"
          },
          {
            "he": "מ־`3` בקפיצות של 2: אילו מספרים יוצאים?",
            "ru": "С 3 шагами по 2: какие числа получаются?",
            "en": "From 3 in steps of 2: which numbers come out?"
          }
        ],
        "solution": [
          {
            "he": "`i` מתחיל ב־`3`",
            "ru": "i начинается с 3",
            "en": "i starts at 3"
          },
          {
            "he": "`i = 3, 5, 7, 9`. אחר כך `11 > 10`, יציאה",
            "ru": "i = 3, 5, 7, 9. Потом 11 > 10, выход",
            "en": "i = 3, 5, 7, 9. Then 11 > 10, exit"
          },
          "3 + 5 + 7 + 9 = 24",
          {
            "he": "תשובה: 24, סכום של אי־זוגיים. לכן בודקים עם `%`.",
            "ru": "Ответ: 24, это сумма нечётных. Поэтому проверяют через %.",
            "en": "Answer: 24, a sum of odd numbers. That is why we check with %."
          }
        ]
      },
      {
        "id": "t3",
        "group": "sum",
        "label": {
          "he": "כמה סיבובים",
          "ru": "Сколько кругов",
          "en": "How many rounds"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד `1` ואז `10`. כמה פעמים תתבצע הפקודה `sum += i`?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```",
          "ru": "Пользователь ввёл 1, потом 10. Сколько раз выполнится команда sum += i?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```",
          "en": "The user typed 1, then 10. How many times does sum += i run?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```"
        },
        "example": {
          "he": "עם `3` ו־`9`: `4, 6, 8`, כלומר 3 פעמים.",
          "ru": "С 3 и 9: 4, 6, 8, то есть 3 раза.",
          "en": "With 3 and 9: 4, 6, 8, so 3 times."
        },
        "answer": {
          "value": "5"
        },
        "hints": [
          {
            "he": "`sum += i` נמצא בתוך ה־`if`.",
            "ru": "sum += i стоит внутри if.",
            "en": "sum += i is inside the if."
          }
        ],
        "solution": [
          {
            "he": "`i` מ־`2` עד `10`",
            "ru": "i от 2 до 10",
            "en": "i from 2 to 10"
          },
          {
            "he": "זוגיים: `2, 4, 6, 8, 10`",
            "ru": "Чётные: 2, 4, 6, 8, 10",
            "en": "Evens: 2, 4, 6, 8, 10"
          },
          {
            "he": "תשובה: 5",
            "ru": "Ответ: 5",
            "en": "Answer: 5"
          }
        ]
      },
      {
        "id": "t4",
        "group": "mm",
        "label": {
          "he": "ההפרש",
          "ru": "Разница",
          "en": "The difference"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד בתורו: `4`, ואז `10`, `15`, `4`, `8`. מה יודפס בשורה האחרונה אחרי `diff = `?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint num = sc.nextInt();\nint max = num;\nint min = num;\nfor (int i = 1; i < n; i++) {\n    num = sc.nextInt();\n    if (num > max) {\n        max = num;\n    } else if (num < min) {\n        min = num;\n    }\n}\nSystem.out.println(\"max = \" + max + \"\\nmin = \" + min);\nSystem.out.println(\"diff = \" + (max - min));\n```",
          "ru": "Пользователь ввёл по очереди: 4, потом 10, 15, 4, 8. Что напечатается в последней строке после diff = ?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint num = sc.nextInt();\nint max = num;\nint min = num;\nfor (int i = 1; i < n; i++) {\n    num = sc.nextInt();\n    if (num > max) {\n        max = num;\n    } else if (num < min) {\n        min = num;\n    }\n}\nSystem.out.println(\"max = \" + max + \"\\nmin = \" + min);\nSystem.out.println(\"diff = \" + (max - min));\n```",
          "en": "The user typed: 4, then 10, 15, 4, 8. What is printed on the last line after diff = ?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint num = sc.nextInt();\nint max = num;\nint min = num;\nfor (int i = 1; i < n; i++) {\n    num = sc.nextInt();\n    if (num > max) {\n        max = num;\n    } else if (num < min) {\n        min = num;\n    }\n}\nSystem.out.println(\"max = \" + max + \"\\nmin = \" + min);\nSystem.out.println(\"diff = \" + (max - min));\n```"
        },
        "example": {
          "he": "`5`, ואז `7 3 9 2 6`: `max = 9`, `min = 2`, `diff = 7`.",
          "ru": "5, потом 7 3 9 2 6: max = 9, min = 2, diff = 7.",
          "en": "5, then 7 3 9 2 6: max = 9, min = 2, diff = 7."
        },
        "answer": {
          "value": "11"
        },
        "hints": [
          {
            "he": "`n = 4`. המספר הראשון הוא `10`, ו־`max` ו־`min` מתחילים ממנו.",
            "ru": "n = 4. Первое число 10, max и min начинаются с него.",
            "en": "n = 4. The first number is 10, and max and min start from it."
          },
          {
            "he": "עקבו אחרי `max` ו־`min` אחרי כל מספר.",
            "ru": "Следи за max и min после каждого числа.",
            "en": "Track max and min after each number."
          }
        ],
        "solution": [
          "max = 10, min = 10",
          "15 → max = 15",
          "4 → min = 4",
          {
            "he": "`8`: לא גדול מ־`15` ולא קטן מ־`4`",
            "ru": "8: не больше 15 и не меньше 4",
            "en": "8: not above 15 and not below 4"
          },
          "15 − 4 = 11",
          {
            "he": "תשובה: 11",
            "ru": "Ответ: 11",
            "en": "Answer: 11"
          }
        ]
      },
      {
        "id": "t5",
        "group": "mm",
        "label": {
          "he": "מספרים שליליים",
          "ru": "Отрицательные числа",
          "en": "Negative numbers"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד בתורו: `3`, ואז `-5`, `-1`, `-9`. מה יודפס אחרי `max = `?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint num = sc.nextInt();\nint max = num;\nint min = num;\nfor (int i = 1; i < n; i++) {\n    num = sc.nextInt();\n    if (num > max) {\n        max = num;\n    } else if (num < min) {\n        min = num;\n    }\n}\nSystem.out.println(\"max = \" + max + \"\\nmin = \" + min);\nSystem.out.println(\"diff = \" + (max - min));\n```",
          "ru": "Пользователь ввёл по очереди: 3, потом -5, -1, -9. Что напечатается после max = ?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint num = sc.nextInt();\nint max = num;\nint min = num;\nfor (int i = 1; i < n; i++) {\n    num = sc.nextInt();\n    if (num > max) {\n        max = num;\n    } else if (num < min) {\n        min = num;\n    }\n}\nSystem.out.println(\"max = \" + max + \"\\nmin = \" + min);\nSystem.out.println(\"diff = \" + (max - min));\n```",
          "en": "The user typed: 3, then -5, -1, -9. What is printed after max = ?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint num = sc.nextInt();\nint max = num;\nint min = num;\nfor (int i = 1; i < n; i++) {\n    num = sc.nextInt();\n    if (num > max) {\n        max = num;\n    } else if (num < min) {\n        min = num;\n    }\n}\nSystem.out.println(\"max = \" + max + \"\\nmin = \" + min);\nSystem.out.println(\"diff = \" + (max - min));\n```"
        },
        "example": {
          "he": "`2`, ואז `-3`, `-8`: `max = -3`.",
          "ru": "2, потом -3, -8: max = -3.",
          "en": "2, then -3, -8: max = -3."
        },
        "answer": {
          "value": "-1"
        },
        "hints": [
          {
            "he": "`max` מתחיל מהמספר הראשון, לא מ־`0`.",
            "ru": "max начинается с первого числа, а не с 0.",
            "en": "max starts from the first number, not 0."
          }
        ],
        "solution": [
          "max = -5",
          {
            "he": "`-1 > -5` → `max = -1`",
            "ru": "-1 > -5 → max = -1",
            "en": "-1 > -5 → max = -1"
          },
          {
            "he": "`-9`: לא גדול",
            "ru": "-9: не больше",
            "en": "-9: not bigger"
          },
          {
            "he": "תשובה: -1",
            "ru": "Ответ: -1",
            "en": "Answer: -1"
          }
        ]
      },
      {
        "id": "t6",
        "group": "mm",
        "label": {
          "he": "בלי סוגריים",
          "ru": "Без скобок",
          "en": "Without brackets"
        },
        "kind": "choice",
        "text": {
          "he": "מה יקרה עם השורה הזאת?\n```\nSystem.out.println(\"diff = \" + max - min);\n```",
          "ru": "Что будет с этой строкой?\n```\nSystem.out.println(\"diff = \" + max - min);\n```",
          "en": "What happens with this line?\n```\nSystem.out.println(\"diff = \" + max - min);\n```"
        },
        "options": [
          {
            "he": "יודפס ההפרש",
            "ru": "напечатается разница",
            "en": "the difference is printed"
          },
          {
            "he": "יודפס `max` ואחריו `min`",
            "ru": "напечатается max, а за ним min",
            "en": "max is printed and then min"
          },
          {
            "he": "שגיאת קומפילציה",
            "ru": "ошибка компиляции",
            "en": "a compile error"
          }
        ],
        "example": {
          "he": "`\"sum = \" + (a + b)` עם `a = 2`, `b = 3` מדפיס `sum = 5`, ובלי סוגריים `sum = 23`.",
          "ru": "\"sum = \" + (a + b) при a = 2, b = 3 печатает sum = 5, а без скобок sum = 23.",
          "en": "\"sum = \" + (a + b) with a = 2, b = 3 prints sum = 5, and without brackets sum = 23."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "מה `Java` מחשבת קודם: `\"diff = \" + max` או `max - min`?",
            "ru": "Что Java считает сначала: \"diff = \" + max или max - min?",
            "en": "What does Java compute first: \"diff = \" + max or max - min?"
          }
        ],
        "solution": [
          {
            "he": "משמאל לימין: `\"diff = \" + max` נותן טקסט",
            "ru": "Слева направо: \"diff = \" + max даёт текст",
            "en": "Left to right: \"diff = \" + max gives text"
          },
          {
            "he": "טקסט פחות מספר: אסור",
            "ru": "Текст минус число: нельзя",
            "en": "Text minus a number: not allowed"
          },
          {
            "he": "תשובה: שגיאת קומפילציה",
            "ru": "Ответ: ошибка компиляции",
            "en": "Answer: a compile error"
          }
        ]
      },
      {
        "id": "t7",
        "group": "nest",
        "label": {
          "he": "כמה כוכביות",
          "ru": "Сколько звёздочек",
          "en": "How many stars"
        },
        "kind": "number",
        "text": {
          "he": "כמה כוכביות ידפיס הקוד?\n```\nfor (int i = 0; i < 4; i++) {\n    for (int j = 0; j < 3; j++) {\n        System.out.print(\"*\");\n    }\n    System.out.println();\n}\n```",
          "ru": "Сколько звёздочек напечатает код?\n```\nfor (int i = 0; i < 4; i++) {\n    for (int j = 0; j < 3; j++) {\n        System.out.print(\"*\");\n    }\n    System.out.println();\n}\n```",
          "en": "How many stars does the code print?\n```\nfor (int i = 0; i < 4; i++) {\n    for (int j = 0; j < 3; j++) {\n        System.out.print(\"*\");\n    }\n    System.out.println();\n}\n```"
        },
        "example": {
          "he": "עם `i < 2` ו־`j < 5`: שתי שורות של 5, כלומר 10.",
          "ru": "С i < 2 и j < 5: две строки по 5, то есть 10.",
          "en": "With i < 2 and j < 5: two rows of 5, so 10."
        },
        "answer": {
          "value": "12"
        },
        "hints": [
          {
            "he": "כמה סיבובים עושה החיצונית? וכמה כוכביות בכל סיבוב?",
            "ru": "Сколько кругов делает внешний цикл? А сколько звёздочек на каждом круге?",
            "en": "How many rounds does the outer loop make? And how many stars each round?"
          }
        ],
        "solution": [
          {
            "he": "החיצונית: `i = 0, 1, 2, 3`, כלומר 4 שורות",
            "ru": "Внешний: i = 0, 1, 2, 3, то есть 4 строки",
            "en": "Outer: i = 0, 1, 2, 3, so 4 rows"
          },
          {
            "he": "הפנימית: `j = 0, 1, 2`, כלומר 3 כוכביות",
            "ru": "Внутренний: j = 0, 1, 2, то есть 3 звёздочки",
            "en": "Inner: j = 0, 1, 2, so 3 stars"
          },
          "4 × 3 = 12",
          {
            "he": "תשובה: 12",
            "ru": "Ответ: 12",
            "en": "Answer: 12"
          }
        ]
      },
      {
        "id": "t8",
        "group": "nest",
        "label": {
          "he": "ירידת שורה",
          "ru": "Перевод строки",
          "en": "A new line"
        },
        "kind": "number",
        "text": {
          "he": "כמה שורות ידפיס הקוד?\n```\nSystem.out.println(\"a\\nb\");\nSystem.out.print(\"c\");\nSystem.out.println(\"d\");\n```",
          "ru": "Сколько строк напечатает код?\n```\nSystem.out.println(\"a\\nb\");\nSystem.out.print(\"c\");\nSystem.out.println(\"d\");\n```",
          "en": "How many lines does the code print?\n```\nSystem.out.println(\"a\\nb\");\nSystem.out.print(\"c\");\nSystem.out.println(\"d\");\n```"
        },
        "example": {
          "he": "`System.out.println(\"x\\ny\\nz\");` מדפיס 3 שורות.",
          "ru": "System.out.println(\"x\\ny\\nz\"); печатает 3 строки.",
          "en": "System.out.println(\"x\\ny\\nz\"); prints 3 lines."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "`\\n` יורד שורה בתוך הטקסט. `print` לא יורד שורה בסוף.",
            "ru": "\\n переводит строку внутри текста. print не переводит строку в конце.",
            "en": "\\n starts a new line inside the text. print does not end the line."
          }
        ],
        "solution": [
          {
            "he": "שורה 1: `a`, שורה 2: `b`",
            "ru": "Строка 1: a, строка 2: b",
            "en": "Line 1: a, line 2: b"
          },
          {
            "he": "`c` ואחריו `d` באותה שורה: `cd`",
            "ru": "c и за ним d на одной строке: cd",
            "en": "c and then d on the same line: cd"
          },
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "כמה זוגיים",
          "ru": "Сколько чётных",
          "en": "How many evens"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד בתורו `5` ואז `15`. מה יודפס?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint count = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        count++;\n    }\n}\nSystem.out.println(count);\n```",
          "ru": "Пользователь ввёл по очереди 5, потом 15. Что напечатается?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint count = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        count++;\n    }\n}\nSystem.out.println(count);\n```",
          "en": "The user typed 5, then 15. What is printed?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint count = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 == 0) {\n        count++;\n    }\n}\nSystem.out.println(count);\n```"
        },
        "example": {
          "he": "עם `1` ו־`10`: `2, 4, 6, 8, 10`, גם 5.",
          "ru": "С 1 и 10: 2, 4, 6, 8, 10, тоже 5.",
          "en": "With 1 and 10: 2, 4, 6, 8, 10, also 5."
        },
        "answer": {
          "value": "5"
        },
        "hints": [
          {
            "he": "כאן סופרים, לא סוכמים.",
            "ru": "Здесь считаем количество, а не сумму.",
            "en": "Here we count, not add."
          },
          {
            "he": "הלולאה מ־`6` עד `15`.",
            "ru": "Цикл от 6 до 15.",
            "en": "The loop goes from 6 to 15."
          }
        ],
        "solution": [
          {
            "he": "זוגיים מ־`6` עד `15`: `6, 8, 10, 12, 14`",
            "ru": "Чётные от 6 до 15: 6, 8, 10, 12, 14",
            "en": "Evens from 6 to 15: 6, 8, 10, 12, 14"
          },
          {
            "he": "תשובה: 5",
            "ru": "Ответ: 5",
            "en": "Answer: 5"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "סכום האי־זוגיים",
          "ru": "Сумма нечётных",
          "en": "The sum of odds"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד בתורו `0` ואז `9`. מה יודפס?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 != 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```",
          "ru": "Пользователь ввёл по очереди 0, потом 9. Что напечатается?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 != 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```",
          "en": "The user typed 0, then 9. What is printed?\n```\nScanner sc = new Scanner(System.in);\nint start = sc.nextInt();\nint end = sc.nextInt();\nint sum = 0;\nfor (int i = start + 1; i <= end; i++) {\n    if (i % 2 != 0) {\n        sum += i;\n    }\n}\nSystem.out.println(sum);\n```"
        },
        "example": {
          "he": "עם `2` ו־`7`: `3 + 5 + 7 = 15`.",
          "ru": "С 2 и 7: 3 + 5 + 7 = 15.",
          "en": "With 2 and 7: 3 + 5 + 7 = 15."
        },
        "answer": {
          "value": "25"
        },
        "hints": [
          {
            "he": "`!=` פירושו \"לא שווה\": כאן נכנסים מספרים עם שארית.",
            "ru": "!= значит «не равно»: тут проходят числа с остатком.",
            "en": "!= means \"not equal\": numbers with a remainder get in."
          }
        ],
        "solution": [
          {
            "he": "`i` מ־`1` עד `9`",
            "ru": "i от 1 до 9",
            "en": "i from 1 to 9"
          },
          "1 + 3 + 5 + 7 + 9 = 25",
          {
            "he": "תשובה: 25",
            "ru": "Ответ: 25",
            "en": "Answer: 25"
          }
        ]
      },
      {
        "id": "a3",
        "level": 3,
        "label": {
          "he": "כתבו תוכנית: ממוצע",
          "ru": "Напиши программу: среднее",
          "en": "Write a program: the average"
        },
        "kind": "number",
        "text": {
          "he": "כתבו תוכנית שקולטת `n` ואז `n` מספרים שלמים, ומדפיסה את הממוצע שלהם כ־`double`. אם המשתמש הקליד בתורו `4`, ואז `3`, `8`, `6`, `4`, מה יודפס?",
          "ru": "Напиши программу: читает n, потом n целых чисел и печатает их среднее как double. Если пользователь ввёл по очереди 4, потом 3, 8, 6, 4, что напечатается?",
          "en": "Write a program that reads n and then n whole numbers, and prints their average as a double. If the user typed 4, then 3, 8, 6, 4, what is printed?"
        },
        "example": {
          "he": "`2`, ואז `5`, `6`: `11 / 2 = 5.5`.",
          "ru": "2, потом 5, 6: 11 / 2 = 5.5.",
          "en": "2, then 5, 6: 11 / 2 = 5.5."
        },
        "answer": {
          "value": "5.25"
        },
        "hints": [
          {
            "he": "סכום בלולאה כמו בתרגיל הזוגיים, ואחרי הלולאה מחלקים ב־`n`.",
            "ru": "Сумма в цикле, как в задаче про чётные, а после цикла делим на n.",
            "en": "A sum in a loop like the evens exercise, and after the loop divide by n."
          },
          {
            "he": "`(double)` לפני החילוק.",
            "ru": "(double) перед делением.",
            "en": "(double) before dividing."
          }
        ],
        "solution": [
          {
            "he": "פתרון אפשרי:",
            "ru": "Возможное решение:",
            "en": "A possible solution:"
          },
          "int sum = 0;",
          "for (int i = 0; i < n; i++) { sum += sc.nextInt(); }",
          "System.out.println((double) sum / n);",
          "3 + 8 + 6 + 4 = 21",
          "21 / 4 = 5.25",
          {
            "he": "תשובה: 5.25",
            "ru": "Ответ: 5.25",
            "en": "Answer: 5.25"
          }
        ]
      }
    ]
  }
};
