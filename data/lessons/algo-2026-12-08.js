/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value in this file was checked by compiling and running the Java code (javac/java) with the given input. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["algo-2026-12-08"] = {
  "id": "algo-2026-12-08",
  "subject": "algo",
  "date": "2026-12-08",
  "title": {
    "he": "תרגול: מחרוזות ב־`Java`",
    "ru": "Практика: строки в Java",
    "en": "Practice: strings in Java"
  },
  "summary": {
    "he": "תרגול עם `String`: `charAt` ומיקום מ־`0`, `length()`, לולאה על כל התווים, `char` בגרש אחד, ספירת אות, `next()` במקום `toString()`, `next().charAt(0)` לקלט של תו, `startsWith` ו־`toLowerCase`.",
    "ru": "Практика со String: charAt и позиция с 0, length(), цикл по всем символам, char в одинарных кавычках, подсчёт буквы, next() вместо toString(), next().charAt(0) для ввода символа, startsWith и toLowerCase.",
    "en": "Practice with String: charAt and position from 0, length(), a loop over all characters, char in single quotes, counting a letter, next() instead of toString(), next().charAt(0) to read a character, startsWith and toLowerCase."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "`charAt`: תו לפי מקום",
        "ru": "charAt: символ по месту",
        "en": "charAt: a character by position"
      },
      "text": {
        "he": "`x.charAt(1)` מחזיר את התו במקום `1`. הספירה מתחילה מ־`0`, ולכן ב־`\"world\"`: `w` במקום `0`, `o` במקום `1`.\n`x.length()` נותן כמה תווים יש: ב־`\"world\"` יש `5`, והמקום האחרון הוא `4`.",
        "ru": "x.charAt(1) возвращает символ на месте 1. Счёт начинается с 0, поэтому в \"world\": w на месте 0, o на месте 1.\nx.length() даёт количество символов: в \"world\" их 5, а последнее место 4.",
        "en": "x.charAt(1) returns the character at position 1. Counting starts at 0, so in \"world\": w at 0, o at 1.\nx.length() gives the number of characters: \"world\" has 5, and the last position is 4."
      },
      "math": [
        "String x = \"world\";",
        "System.out.println(x.charAt(1));     // o",
        "// w o r l d",
        "// 0 1 2 3 4"
      ],
      "why": {
        "he": "בגלל שמתחילים מ־`0`, המקום האחרון הוא `length() − 1`. `charAt(5)` ב־`\"world\"` נותן שגיאה בזמן ריצה.",
        "ru": "Так как счёт с 0, последнее место это length() − 1. charAt(5) у \"world\" даёт ошибку во время работы.",
        "en": "Because counting starts at 0, the last position is length() − 1. charAt(5) on \"world\" gives a runtime error."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "לולאה על כל התווים, ו־`char` בגרש אחד",
        "ru": "Цикл по всем символам и char в одинарных кавычках",
        "en": "A loop over all characters, and char in single quotes"
      },
      "text": {
        "he": "`for` מ־`0` עד `i < x.length()` עובר על כל התווים. בכל סיבוב `x.charAt(i)` הוא התו הנוכחי.\nבשיעור נכתב קודם `x.charAt(i) == \"l\"` והקוד סומן באדום. `charAt` מחזיר `char`, ותו כותבים בגרש אחד: `'l'`. בגרשיים `\"l\"` זה `String`, ואי אפשר להשוות ביניהם עם `==`.",
        "ru": "for от 0 до i < x.length() проходит по всем символам. На каждом круге x.charAt(i) это текущий символ.\nНа уроке сначала написали x.charAt(i) == \"l\", и код подчеркнуло красным. charAt возвращает char, а символ пишется в одинарных кавычках: 'l'. В двойных кавычках \"l\" это String, и сравнить их через == нельзя.",
        "en": "for from 0 while i < x.length() goes over all characters. In each round x.charAt(i) is the current character.\nIn class it was first written x.charAt(i) == \"l\" and the code was underlined red. charAt returns a char, and a character is written in single quotes: 'l'. In double quotes \"l\" is a String, and they cannot be compared with ==."
      },
      "math": [
        "String x = \"world\";",
        "for (int i = 0; i < x.length(); i++) {",
        "    if (x.charAt(i) == 'l') {",
        "        System.out.println(\"!!!\");",
        "    }",
        "}"
      ],
      "why": {
        "he": "ב־`Java` `char` הוא תו אחד, ו־`String` הוא רצף של תווים. שני סוגים שונים. גם `x == 'l'` לא עובד, כי `x` הוא כל המחרוזת ולא תו.",
        "ru": "В Java char это один символ, а String цепочка символов. Это разные типы. И x == 'l' тоже не работает: x вся строка, а не символ.",
        "en": "In Java a char is one character and a String is a sequence of characters. Different types. x == 'l' does not work either: x is the whole string, not a character."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "לספור אות",
        "ru": "Посчитать букву",
        "en": "Counting a letter"
      },
      "text": {
        "he": "מוסיפים מונה `y = 0`. בכל פעם שהתו הוא `'l'`, `y++`. אחרי הלולאה מדפיסים.",
        "ru": "Добавляем счётчик y = 0. Каждый раз, когда символ 'l', делаем y++. После цикла печатаем.",
        "en": "Add a counter y = 0. Every time the character is 'l', do y++. After the loop, print."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "String x = sc.next();",
        "int y = 0;",
        "for (int i = 0; i < x.length(); i++) {",
        "    if (x.charAt(i) == 'l') {",
        "        y++;",
        "    }",
        "}",
        "System.out.println(y);"
      ],
      "why": {
        "he": "זו אותה תבנית מונה מהלולאות: מונה לפני הלולאה, `++` בתוך תנאי, הדפסה אחרי.",
        "ru": "Это тот же шаблон счётчика из циклов: счётчик до цикла, ++ внутри условия, печать после.",
        "en": "This is the same counter pattern from loops: the counter before the loop, ++ inside a condition, print after."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "`next()` ולא `toString()`",
        "ru": "next(), а не toString()",
        "en": "next(), not toString()"
      },
      "text": {
        "he": "בשיעור ניסו `String x = sc.toString();` כדי לקלוט מילה. התוכנית לא חיכתה לקלט, והדפיסה משהו כמו `java.util.Scanner[delimiters=...]`.\n`toString()` מתאר את האובייקט `Scanner` עצמו. כדי לקלוט מילה כותבים `sc.next()`.",
        "ru": "На уроке попробовали String x = sc.toString(); чтобы прочитать слово. Программа не ждала ввода и напечатала что-то вроде java.util.Scanner[delimiters=...].\ntoString() описывает сам объект Scanner. Чтобы прочитать слово, пишут sc.next().",
        "en": "In class String x = sc.toString(); was tried to read a word. The program did not wait for input and printed something like java.util.Scanner[delimiters=...].\ntoString() describes the Scanner object itself. To read a word, write sc.next()."
      },
      "math": [
        "String x = sc.toString();   // ❌ java.util.Scanner[...]",
        "String x = sc.next();       // ✅ the typed word"
      ],
      "why": {
        "he": "לכל אובייקט ב־`Java` יש `toString()`: הוא הופך את האובייקט לטקסט. זה לא קלט. `next()` קורא מילה עד רווח, `nextLine()` את כל השורה.",
        "ru": "У любого объекта в Java есть toString(): он превращает объект в текст. Это не ввод. next() читает слово до пробела, nextLine() всю строку.",
        "en": "Every Java object has toString(): it turns the object into text. It is not input. next() reads a word up to a space, nextLine() the whole line."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "קלט של תו אחד: `next().charAt(0)`",
        "ru": "Ввод одного символа: next().charAt(0)",
        "en": "Reading one character: next().charAt(0)"
      },
      "text": {
        "he": "ל־`Scanner` אין `nextChar()`. לכן קוראים מילה עם `next()` ולוקחים ממנה את התו הראשון: `scanner.next().charAt(0)`.\nבשיעור גם הדפיסו כל תו של מילה בשורה משלו.",
        "ru": "У Scanner нет nextChar(). Поэтому читают слово через next() и берут из него первый символ: scanner.next().charAt(0).\nНа уроке ещё печатали каждый символ слова на своей строке.",
        "en": "Scanner has no nextChar(). So read a word with next() and take its first character: scanner.next().charAt(0).\nIn class each character of a word was also printed on its own line."
      },
      "math": [
        "Scanner scanner = new Scanner(System.in);",
        "String word = scanner.next();",
        "for (int i = 0; i < word.length(); i++) {",
        "    System.out.println(word.charAt(i));",
        "}"
      ],
      "why": {
        "he": "`next()` מחזיר `String`, ומיד על התוצאה אפשר לקרוא `charAt(0)`. כך מקבלים `char` שאפשר להשוות עם `==`.",
        "ru": "next() возвращает String, и прямо у результата можно вызвать charAt(0). Так получаем char, который можно сравнивать через ==.",
        "en": "next() returns a String, and you can call charAt(0) on the result right away. This gives a char that can be compared with ==."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`startsWith` ו־`toLowerCase`",
        "ru": "startsWith и toLowerCase",
        "en": "startsWith and toLowerCase"
      },
      "text": {
        "he": "`word.startsWith(s)` בודק אם `word` מתחיל ב־`s`, ומחזיר `true` או `false`. `\"hello\".startsWith(\"he\")` נותן `true`.\n`word.toLowerCase()` מחזיר את המילה באותיות קטנות.",
        "ru": "word.startsWith(s) проверяет, начинается ли word с s, и возвращает true или false. \"hello\".startsWith(\"he\") даёт true.\nword.toLowerCase() возвращает слово маленькими буквами.",
        "en": "word.startsWith(s) checks whether word starts with s and returns true or false. \"hello\".startsWith(\"he\") gives true.\nword.toLowerCase() returns the word in small letters."
      },
      "math": [
        "String word = \"hello\";",
        "String s = \"he\";",
        "System.out.println(word.startsWith(s));",
        "",
        "String w = \"HeLLo\";",
        "System.out.println(w.toLowerCase());   // hello"
      ],
      "why": {
        "he": "`toLowerCase` לא משנה את `word` עצמו, הוא מחזיר מחרוזת חדשה. כדי לשמור: `word = word.toLowerCase();`. זה עוזר להשוות בלי לשים לב לאותיות גדולות.",
        "ru": "toLowerCase не меняет сам word, а возвращает новую строку. Чтобы сохранить: word = word.toLowerCase();. Это помогает сравнивать, не глядя на большие буквы.",
        "en": "toLowerCase does not change word itself, it returns a new string. To keep it: word = word.toLowerCase();. This helps compare without caring about capitals."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "מקום מ־0",
        "ru": "Место с 0",
        "en": "Position from 0"
      },
      "text": {
        "he": "`\"world\".charAt(1)` = `o`. האחרון: `length() − 1`.",
        "ru": "\"world\".charAt(1) = o. Последний: length() − 1.",
        "en": "\"world\".charAt(1) = o. The last: length() − 1."
      }
    },
    {
      "title": {
        "he": "תו מול מחרוזת",
        "ru": "Символ и строка",
        "en": "Char vs string"
      },
      "text": {
        "he": "`'l'` הוא `char`, `\"l\"` הוא `String`.",
        "ru": "'l' это char, \"l\" это String.",
        "en": "'l' is a char, \"l\" is a String."
      }
    },
    {
      "title": {
        "he": "קלט",
        "ru": "Ввод",
        "en": "Input"
      },
      "text": {
        "he": "מילה: `next()`. תו: `next().charAt(0)`.",
        "ru": "Слово: next(). Символ: next().charAt(0).",
        "en": "A word: next(). A char: next().charAt(0)."
      }
    }
  ],
  "tasks": {
    "groups": {
      "str": {
        "he": "מחרוזות",
        "ru": "Строки",
        "en": "Strings"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "str",
        "label": {
          "he": "תו במקום 1",
          "ru": "Символ на месте 1",
          "en": "Character at 1"
        },
        "kind": "text",
        "text": {
          "he": "מה יודפס?\n```\nString x = \"world\";\nSystem.out.println(x.charAt(1));\n```",
          "ru": "Что напечатается?\n```\nString x = \"world\";\nSystem.out.println(x.charAt(1));\n```",
          "en": "What is printed?\n```\nString x = \"world\";\nSystem.out.println(x.charAt(1));\n```"
        },
        "example": {
          "he": "`\"java\".charAt(2)` נותן `v`.",
          "ru": "\"java\".charAt(2) даёт v.",
          "en": "\"java\".charAt(2) gives v."
        },
        "answer": {
          "accept": [
            "o"
          ]
        },
        "hints": [
          {
            "he": "הספירה מתחילה מ־`0`.",
            "ru": "Счёт начинается с 0.",
            "en": "Counting starts at 0."
          }
        ],
        "solution": [
          "w = 0,  o = 1",
          {
            "he": "תשובה: `o`",
            "ru": "Ответ: o",
            "en": "Answer: o"
          }
        ]
      },
      {
        "id": "t2",
        "group": "str",
        "label": {
          "he": "כמה סימני קריאה",
          "ru": "Сколько «!!!»",
          "en": "How many !!!"
        },
        "kind": "number",
        "text": {
          "he": "כמה פעמים יודפס `!!!`?\n```\nString x = \"world\";\nfor (int i = 0; i < x.length(); i++) {\n    if (x.charAt(i) == 'l') {\n        System.out.println(\"!!!\");\n    }\n}\n```",
          "ru": "Сколько раз напечатается !!!?\n```\nString x = \"world\";\nfor (int i = 0; i < x.length(); i++) {\n    if (x.charAt(i) == 'l') {\n        System.out.println(\"!!!\");\n    }\n}\n```",
          "en": "How many times is !!! printed?\n```\nString x = \"world\";\nfor (int i = 0; i < x.length(); i++) {\n    if (x.charAt(i) == 'l') {\n        System.out.println(\"!!!\");\n    }\n}\n```"
        },
        "example": {
          "he": "עם `\"hello\"` יודפס פעמיים.",
          "ru": "С \"hello\" напечатается два раза.",
          "en": "With \"hello\" it is printed twice."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "כמה `l` יש ב־`world`?",
            "ru": "Сколько l в world?",
            "en": "How many l are in world?"
          }
        ],
        "solution": [
          "w o r l d",
          {
            "he": "רק `charAt(3)` הוא `l`",
            "ru": "Только charAt(3) это l",
            "en": "Only charAt(3) is l"
          },
          {
            "he": "תשובה: 1",
            "ru": "Ответ: 1",
            "en": "Answer: 1"
          }
        ]
      },
      {
        "id": "t3",
        "group": "str",
        "label": {
          "he": "ספירת אות",
          "ru": "Подсчёт буквы",
          "en": "Counting a letter"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד `lollipop`. מה יודפס?\n```\nScanner sc = new Scanner(System.in);\nString x = sc.next();\nint y = 0;\nfor (int i = 0; i < x.length(); i++) {\n    if (x.charAt(i) == 'l') {\n        y++;\n    }\n}\nSystem.out.println(y);\n```",
          "ru": "Пользователь ввёл lollipop. Что напечатается?\n```\nScanner sc = new Scanner(System.in);\nString x = sc.next();\nint y = 0;\nfor (int i = 0; i < x.length(); i++) {\n    if (x.charAt(i) == 'l') {\n        y++;\n    }\n}\nSystem.out.println(y);\n```",
          "en": "The user typed lollipop. What is printed?\n```\nScanner sc = new Scanner(System.in);\nString x = sc.next();\nint y = 0;\nfor (int i = 0; i < x.length(); i++) {\n    if (x.charAt(i) == 'l') {\n        y++;\n    }\n}\nSystem.out.println(y);\n```"
        },
        "example": {
          "he": "`hello` נותן `2`.",
          "ru": "hello даёт 2.",
          "en": "hello gives 2."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "עברו אות אות וספרו את `l`.",
            "ru": "Пройди букву за буквой и посчитай l.",
            "en": "Go letter by letter and count l."
          }
        ],
        "solution": [
          "l o l l i p o p",
          {
            "he": "`l` במקומות `0`, `2`, `3`",
            "ru": "l на местах 0, 2, 3",
            "en": "l at positions 0, 2, 3"
          },
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "t4",
        "group": "str",
        "label": {
          "he": "תו מהקלט",
          "ru": "Символ из ввода",
          "en": "A character from input"
        },
        "kind": "number",
        "text": {
          "he": "הקלידו `banana` ואז `nice`. מה יודפס?\n```\nScanner scanner = new Scanner(System.in);\nString word = scanner.next();\nchar c = scanner.next().charAt(0);\nint count = 0;\nfor (int i = 0; i < word.length(); i++) {\n    if (word.charAt(i) == c) {\n        count++;\n    }\n}\nSystem.out.println(count);\n```",
          "ru": "Ввели banana, потом nice. Что напечатается?\n```\nScanner scanner = new Scanner(System.in);\nString word = scanner.next();\nchar c = scanner.next().charAt(0);\nint count = 0;\nfor (int i = 0; i < word.length(); i++) {\n    if (word.charAt(i) == c) {\n        count++;\n    }\n}\nSystem.out.println(count);\n```",
          "en": "They typed banana, then nice. What is printed?\n```\nScanner scanner = new Scanner(System.in);\nString word = scanner.next();\nchar c = scanner.next().charAt(0);\nint count = 0;\nfor (int i = 0; i < word.length(); i++) {\n    if (word.charAt(i) == c) {\n        count++;\n    }\n}\nSystem.out.println(count);\n```"
        },
        "example": {
          "he": "`banana` ו־`apple`: `c = 'a'`, יש 3.",
          "ru": "banana и apple: c = 'a', их 3.",
          "en": "banana and apple: c = 'a', there are 3."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "`c` הוא רק התו הראשון של `nice`.",
            "ru": "c это только первый символ слова nice.",
            "en": "c is only the first character of nice."
          }
        ],
        "solution": [
          "c = 'n'",
          {
            "he": "ב־`banana` יש שני `n`",
            "ru": "В banana две n",
            "en": "banana has two n"
          },
          {
            "he": "תשובה: 2",
            "ru": "Ответ: 2",
            "en": "Answer: 2"
          }
        ]
      },
      {
        "id": "t5",
        "group": "str",
        "label": {
          "he": "מתחיל ב...",
          "ru": "Начинается с...",
          "en": "Starts with..."
        },
        "kind": "choice",
        "text": {
          "he": "מה ידפיס `System.out.println(\"hello\".startsWith(\"lo\"));`?",
          "ru": "Что напечатает System.out.println(\"hello\".startsWith(\"lo\"));?",
          "en": "What does System.out.println(\"hello\".startsWith(\"lo\")); print?"
        },
        "options": [
          "true",
          "false",
          {
            "he": "שגיאה",
            "ru": "ошибка",
            "en": "error"
          }
        ],
        "example": {
          "he": "`\"hello\".startsWith(\"he\")` נותן `true`.",
          "ru": "\"hello\".startsWith(\"he\") даёт true.",
          "en": "\"hello\".startsWith(\"he\") gives true."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "`startsWith` בודק רק את ההתחלה.",
            "ru": "startsWith проверяет только начало.",
            "en": "startsWith checks only the beginning."
          }
        ],
        "solution": [
          {
            "he": "`hello` מתחיל ב־`he`, לא ב־`lo`",
            "ru": "hello начинается с he, а не с lo",
            "en": "hello starts with he, not lo"
          },
          {
            "he": "תשובה: `false`",
            "ru": "Ответ: false",
            "en": "Answer: false"
          }
        ]
      },
      {
        "id": "t6",
        "group": "str",
        "label": {
          "he": "גרשיים",
          "ru": "Кавычки",
          "en": "Quotes"
        },
        "kind": "choice",
        "text": {
          "he": "איזה תנאי נכון כדי לבדוק שהתו הוא האות `l`?",
          "ru": "Какое условие правильное, чтобы проверить, что символ это буква l?",
          "en": "Which condition is correct to check that the character is the letter l?"
        },
        "options": [
          "x.charAt(i) == 'l'",
          "x.charAt(i) == \"l\"",
          "x == 'l'"
        ],
        "example": {
          "he": "לבדיקת ספרה: `x.charAt(i) == '7'`.",
          "ru": "Для цифры: x.charAt(i) == '7'.",
          "en": "For a digit: x.charAt(i) == '7'."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "`charAt` מחזיר `char`. איך כותבים `char`?",
            "ru": "charAt возвращает char. Как пишется char?",
            "en": "charAt returns a char. How is a char written?"
          }
        ],
        "solution": [
          {
            "he": "`char` בגרש אחד",
            "ru": "char в одинарных кавычках",
            "en": "char in single quotes"
          },
          {
            "he": "תשובה: `x.charAt(i) == 'l'`",
            "ru": "Ответ: x.charAt(i) == 'l'",
            "en": "Answer: x.charAt(i) == 'l'"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 2,
        "label": {
          "he": "התו האחרון",
          "ru": "Последний символ",
          "en": "The last character"
        },
        "kind": "text",
        "text": {
          "he": "מה יודפס?\n```\nString w = \"Java\";\nSystem.out.println(w.length() + \" \" + w.charAt(w.length() - 1));\n```",
          "ru": "Что напечатается?\n```\nString w = \"Java\";\nSystem.out.println(w.length() + \" \" + w.charAt(w.length() - 1));\n```",
          "en": "What is printed?\n```\nString w = \"Java\";\nSystem.out.println(w.length() + \" \" + w.charAt(w.length() - 1));\n```"
        },
        "example": {
          "he": "עם `\"cat\"`: `3 t`.",
          "ru": "С \"cat\": 3 t.",
          "en": "With \"cat\": 3 t."
        },
        "answer": {
          "accept": [
            "4 a"
          ]
        },
        "hints": [
          {
            "he": "`length()` = 4, והמקום האחרון `3`.",
            "ru": "length() = 4, а последнее место 3.",
            "en": "length() = 4, and the last position is 3."
          }
        ],
        "solution": [
          "w.length() = 4",
          "w.charAt(3) = a",
          {
            "he": "תשובה: `4 a`",
            "ru": "Ответ: 4 a",
            "en": "Answer: 4 a"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "קטנות ואז התחלה",
          "ru": "Маленькие, потом начало",
          "en": "Lower, then start"
        },
        "kind": "choice",
        "text": {
          "he": "מה ידפיס `System.out.println(\"ABC\".toLowerCase().startsWith(\"a\"));`?",
          "ru": "Что напечатает System.out.println(\"ABC\".toLowerCase().startsWith(\"a\"));?",
          "en": "What does System.out.println(\"ABC\".toLowerCase().startsWith(\"a\")); print?"
        },
        "options": [
          "true",
          "false"
        ],
        "example": {
          "he": "`\"ABC\".startsWith(\"a\")` בלי `toLowerCase` נותן `false`.",
          "ru": "\"ABC\".startsWith(\"a\") без toLowerCase даёт false.",
          "en": "\"ABC\".startsWith(\"a\") without toLowerCase gives false."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "קודם `toLowerCase`, ואז `startsWith` על התוצאה.",
            "ru": "Сначала toLowerCase, потом startsWith у результата.",
            "en": "First toLowerCase, then startsWith on the result."
          }
        ],
        "solution": [
          "\"ABC\" → \"abc\"",
          "\"abc\".startsWith(\"a\") → true",
          {
            "he": "תשובה: `true`",
            "ru": "Ответ: true",
            "en": "Answer: true"
          }
        ]
      }
    ]
  }
};
