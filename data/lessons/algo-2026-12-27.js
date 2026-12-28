/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value here was checked by compiling and running the Java code (javac/java). Built from a weak, fragmentary lesson transcript of 27.12: only clearly readable parts are used; the code is a possible solution where the screen was not visible. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["algo-2026-12-27"] = {
  "id": "algo-2026-12-27",
  "subject": "algo",
  "date": "2026-12-27",
  "title": {
    "he": "תווים, טבלת `ASCII` ומחרוזות",
    "ru": "Символы, таблица ASCII и строки",
    "en": "Characters, the ASCII table and strings"
  },
  "summary": {
    "he": "לכל תו יש מספר בטבלת `ASCII`: `'0'` הוא `48`, `'A'` הוא `65`. אות אקראית עם `65 + nextInt(26)`, הפרש `32` בין אות גדולה לקטנה, תרגיל סיווג תו, מתודות של `String` שמחזירות מחרוזת חדשה, ולמה משווים מחרוזות רק עם `equals`.",
    "ru": "У каждого символа есть число в таблице ASCII: '0' это 48, 'A' это 65. Случайная буква через 65 + nextInt(26), разница 32 между большой и маленькой буквой, упражнение «определи тип символа», методы String, которые возвращают новую строку, и почему строки сравнивают только через equals.",
    "en": "Every character has a number in the ASCII table: '0' is 48, 'A' is 65. A random letter with 65 + nextInt(26), the difference of 32 between a capital and a small letter, the exercise \"classify a character\", String methods that return a new string, and why strings are compared only with equals."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "לכל תו יש מספר",
        "ru": "У каждого символа есть число",
        "en": "Every character has a number"
      },
      "text": {
        "he": "המחשב שומר כל תו כמספר. המספרים כתובים בטבלה שנקראת `ASCII` (עד `126`).\nהספרה `'0'` היא `48`, ואחריה `'1'` הוא `49` וכן הלאה.\nהאות `'A'` היא `65`, והאות `'Z'` היא `90`. `90 − 65 = 25`, ועם האות עצמה יוצא `26` אותיות.\nההפרש בין אות גדולה לאות קטנה הוא `32`: כדי להפוך אות גדולה לקטנה מוסיפים `32`.\nלא צריך לזכור את הטבלה בעל פה. אפשר להדפיס אותה, או לבקש אותה מ־`AI`.",
        "ru": "Компьютер хранит каждый символ как число. Числа записаны в таблице ASCII (до 126).\nЦифра '0' это 48, за ней '1' это 49 и так далее.\nБуква 'A' это 65, а буква 'Z' это 90. 90 − 65 = 25, и вместе с самой буквой выходит 26 букв.\nРазница между большой и маленькой буквой 32: чтобы сделать большую букву маленькой, прибавляют 32.\nУчить таблицу наизусть не нужно. Её можно распечатать или попросить у AI.",
        "en": "The computer stores every character as a number. The numbers are written in a table called ASCII (up to 126).\nThe digit '0' is 48, then '1' is 49 and so on.\nThe letter 'A' is 65, and the letter 'Z' is 90. 90 − 65 = 25, and with the letter itself that makes 26 letters.\nThe difference between a capital and a small letter is 32: to turn a capital into a small letter, add 32.\nThere is no need to learn the table by heart. You can print it or ask an AI for it."
      },
      "math": [
        "(int) '0'  →  48",
        "(int) 'A'  →  65",
        "(int) 'Z'  →  90",
        "(int) 'a'  →  97     // 65 + 32"
      ],
      "why": {
        "he": "יש הבדל בין המספר `0` לבין התו `'0'` בגרש: התו `'0'` שווה במחשב `48`. בגלל שכל תו הוא מספר, אפשר להשוות תווים ולחבר להם מספרים.",
        "ru": "Есть разница между числом 0 и символом '0' в кавычках: символ '0' в компьютере равен 48. Раз каждый символ это число, символы можно сравнивать и прибавлять к ним числа.",
        "en": "There is a difference between the number 0 and the character '0' in quotes: the character '0' equals 48 inside the computer. Since every character is a number, characters can be compared and numbers can be added to them."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "אות גדולה אקראית",
        "ru": "Случайная большая буква",
        "en": "A random capital letter"
      },
      "text": {
        "he": "בשיעור: רוצים שהאות הראשונה תהיה `A`, ולכן מתחילים ב־`65`.\nמוסיפים `nextInt(26)`, מספר מ־`0` עד `25`.\nכך יוצא מספר מ־`65` (`A`) עד `90` (`Z`).\nהקוד למטה הוא פתרון אפשרי, לא העתקה מהמסך.",
        "ru": "На уроке: хотим, чтобы первая буква была A, поэтому начинаем с 65.\nПрибавляем nextInt(26), число от 0 до 25.\nТак выходит число от 65 (A) до 90 (Z).\nКод ниже это возможное решение, а не копия с экрана.",
        "en": "In class: we want the first letter to be A, so we start at 65.\nAdd nextInt(26), a number from 0 to 25.\nThis gives a number from 65 (A) to 90 (Z).\nThe code below is a possible solution, not a copy of the screen."
      },
      "math": [
        "Random random = new Random();",
        "char letter = (char) (65 + random.nextInt(26));",
        "System.out.println(letter);"
      ],
      "why": {
        "he": "`nextInt(26)` לא מגיע ל־`26`, ולכן `65 + 25 = 90` הוא המקסימום, בדיוק `Z`. `(char)` הופך את המספר בחזרה לתו.",
        "ru": "nextInt(26) не доходит до 26, поэтому 65 + 25 = 90 это максимум, ровно Z. (char) превращает число обратно в символ.",
        "en": "nextInt(26) never reaches 26, so 65 + 25 = 90 is the maximum, exactly Z. (char) turns the number back into a character."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: לסווג תו",
        "ru": "Упражнение: определить тип символа",
        "en": "Exercise: classify a character"
      },
      "text": {
        "he": "התרגיל מהשיעור: קלטו תו וסווגו אותו לאחת הקבוצות: אות אנגלית גדולה, אות אנגלית קטנה, ספרה, או תו אחר.\nאין `nextChar`. לכן קוראים מחרוזת ולוקחים רק את התו הראשון: `sc.next().charAt(0)`.\nתו שמופיע מאוחר יותר בטבלה נחשב גדול יותר, ולכן אפשר לבדוק טווח: `c >= '0' && c <= '9'` זו ספרה.\nהקוד למטה הוא פתרון אפשרי.",
        "ru": "Упражнение с урока: прочитайте символ и отнесите его к одной из групп: большая английская буква, маленькая английская буква, цифра или другой символ.\nnextChar нет. Поэтому читаем строку и берём только первый символ: sc.next().charAt(0).\nСимвол, который стоит в таблице дальше, считается больше, поэтому можно проверить диапазон: c >= '0' && c <= '9' это цифра.\nКод ниже это возможное решение.",
        "en": "The exercise from the lesson: read a character and put it in one of the groups: a capital English letter, a small English letter, a digit, or another character.\nThere is no nextChar. So read a string and take only its first character: sc.next().charAt(0).\nA character that comes later in the table counts as bigger, so you can check a range: c >= '0' && c <= '9' is a digit.\nThe code below is a possible solution."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "char c = sc.next().charAt(0);",
        "if (c >= 'A' && c <= 'Z') {",
        "    System.out.println(\"capital letter\");",
        "} else if (c >= 'a' && c <= 'z') {",
        "    System.out.println(\"small letter\");",
        "} else if (c >= '0' && c <= '9') {",
        "    System.out.println(\"digit\");",
        "} else {",
        "    System.out.println(\"other\");",
        "}"
      ],
      "why": {
        "he": "תווים בגרש אחד אפשר להשוות עם `==`, `>=`, `<=`, כי הם מספרים. `'7'` בגרשים הוא תו, ו־`7` בלי גרשים הוא מספר, ולכן כותבים `'0'` ו־`'9'` עם גרשים.",
        "ru": "Символы в одинарных кавычках можно сравнивать через ==, >=, <=, потому что это числа. '7' в кавычках это символ, а 7 без кавычек число, поэтому пишем '0' и '9' в кавычках.",
        "en": "Characters in single quotes can be compared with ==, >=, <= because they are numbers. '7' in quotes is a character and 7 without quotes is a number, so write '0' and '9' with quotes."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`String` ומתודות שמחזירות מחרוזת חדשה",
        "ru": "String и методы, которые возвращают новую строку",
        "en": "String and methods that return a new string"
      },
      "text": {
        "he": "`String` הוא רצף של תווים.\nמתודה של `String`, כמו `toUpperCase()`, לא משנה את המחרוזת. היא מחזירה מחרוזת חדשה.\nאם כותבים רק `text.toUpperCase();`, הערך של `text` נשאר אותו דבר.\nכדי לשמור את התוצאה כותבים `text = text.toUpperCase();`.\nהמיקומים מתחילים מ־`0`: במחרוזת של `4` תווים אין מקום `4`.\nגם רווח הוא תו ונספר ב־`length()`. בשיעור נאמר שעל זה הרבה נופלים.",
        "ru": "String это цепочка символов.\nМетод String, например toUpperCase(), не меняет строку. Он возвращает новую строку.\nЕсли написать только text.toUpperCase();, значение text останется прежним.\nЧтобы сохранить результат, пишут text = text.toUpperCase();.\nМеста начинаются с 0: в строке из 4 символов места 4 нет.\nПробел тоже символ и считается в length(). На уроке сказали, что на этом многие ошибаются.",
        "en": "A String is a sequence of characters.\nA String method such as toUpperCase() does not change the string. It returns a new string.\nIf you write only text.toUpperCase();, the value of text stays the same.\nTo keep the result write text = text.toUpperCase();.\nPlaces start at 0: a string of 4 characters has no place 4.\nA space is a character too and counts in length(). In class it was said that many people get this wrong."
      },
      "math": [
        "String text = \"hello\";",
        "text.toUpperCase();",
        "System.out.println(text);",
        "text = text.toUpperCase();",
        "System.out.println(text);",
        "// hello",
        "// HELLO"
      ],
      "why": {
        "he": "מחרוזת ב־`Java` לא משתנה אחרי שנוצרה. לכן כל מתודה כזו בונה מחרוזת חדשה, ואם לא שומרים אותה במשתנה, היא הולכת לאיבוד.",
        "ru": "Строка в Java не меняется после создания. Поэтому каждый такой метод строит новую строку, и если не сохранить её в переменную, она теряется.",
        "en": "A string in Java does not change after it is created. So every such method builds a new string, and if you do not save it in a variable, it is lost."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`equals` ולא `==`",
        "ru": "equals, а не ==",
        "en": "equals, not =="
      },
      "text": {
        "he": "בשיעור יצרו שתי מחרוזות `x` ו־`y` עם אותו טקסט.\nבזיכרון יש שתי מחרוזות במקומות שונים.\n`x == y` משווה את המקומות בזיכרון, ולכן יכול לצאת `false`.\n`x.equals(y)` משווה את התווים עצמם: אותו אורך ואותו סדר.\nגם אם `==` \"עבד\" אצלכם בהרצה, במבחן מורידים על זה נקודות. מחרוזות משווים רק עם `equals`.\nהוזכרה גם `equalsIgnoreCase`, שמשווה בלי לשים לב לאותיות גדולות וקטנות.",
        "ru": "На уроке создали две строки x и y с одним и тем же текстом.\nВ памяти это две строки в разных местах.\nx == y сравнивает места в памяти, поэтому может выйти false.\nx.equals(y) сравнивает сами символы: та же длина и тот же порядок.\nДаже если == у вас «сработал» при запуске, на экзамене за это снимают баллы. Строки сравнивают только через equals.\nУпомянули и equalsIgnoreCase: он сравнивает, не глядя на большие и маленькие буквы.",
        "en": "In class two strings x and y with the same text were created.\nIn memory these are two strings in different places.\nx == y compares the places in memory, so it can come out false.\nx.equals(y) compares the characters themselves: the same length and the same order.\nEven if == \"worked\" for you when running, points are taken off for it in the exam. Strings are compared only with equals.\nequalsIgnoreCase was mentioned too: it compares without caring about capital and small letters."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "String x = sc.next();",
        "String y = sc.next();",
        "System.out.println(x == y);",
        "System.out.println(x.equals(y));",
        "// input: abc abc",
        "// false",
        "// true"
      ],
      "why": {
        "he": "לתווים (`char`) מותר `==`, כי תו הוא מספר. מחרוזת היא אובייקט בזיכרון, ושתי מחרוזות מהקלט הן שני אובייקטים שונים גם כשהטקסט זהה.",
        "ru": "Для символов (char) == можно, потому что символ это число. Строка это объект в памяти, и две строки из ввода это два разных объекта, даже если текст одинаковый.",
        "en": "For characters (char) == is fine, because a character is a number. A string is an object in memory, and two strings from input are two different objects even when the text is the same."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "מספרים של תווים",
        "ru": "Числа символов",
        "en": "Character numbers"
      },
      "text": {
        "he": "`'0'` = `48`, `'A'` = `65`, `'Z'` = `90`, קטנה = גדולה ועוד `32`.",
        "ru": "'0' = 48, 'A' = 65, 'Z' = 90, маленькая = большая плюс 32.",
        "en": "'0' = 48, 'A' = 65, 'Z' = 90, small = capital plus 32."
      }
    },
    {
      "title": {
        "he": "קלט של תו",
        "ru": "Ввод символа",
        "en": "Reading a character"
      },
      "text": {
        "he": "`sc.next().charAt(0)`",
        "ru": "sc.next().charAt(0)",
        "en": "sc.next().charAt(0)"
      }
    },
    {
      "title": {
        "he": "לשמור את התוצאה",
        "ru": "Сохранить результат",
        "en": "Keep the result"
      },
      "text": {
        "he": "`text = text.toUpperCase();`",
        "ru": "text = text.toUpperCase();",
        "en": "text = text.toUpperCase();"
      }
    },
    {
      "title": {
        "he": "השוואת מחרוזות",
        "ru": "Сравнение строк",
        "en": "Comparing strings"
      },
      "text": {
        "he": "רק `equals`. `==` מוריד נקודות.",
        "ru": "Только equals. За == снимают баллы.",
        "en": "Only equals. == costs points."
      }
    }
  ],
  "tasks": {
    "groups": {
      "ch": {
        "he": "תווים",
        "ru": "Символы",
        "en": "Characters"
      },
      "str": {
        "he": "מחרוזות",
        "ru": "Строки",
        "en": "Strings"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "ch",
        "label": {
          "he": "ספרה או לא",
          "ru": "Цифра или нет",
          "en": "Digit or not"
        },
        "kind": "choice",
        "text": {
          "he": "חלק מתרגיל הסיווג. המשתמש הקליד `5kg`. מה יודפס?\n```\nScanner sc = new Scanner(System.in);\nchar c = sc.next().charAt(0);\nif (c >= '0' && c <= '9') {\n    System.out.println(\"digit\");\n} else {\n    System.out.println(\"not a digit\");\n}\n```",
          "ru": "Часть упражнения на типы символов. Пользователь ввёл 5kg. Что напечатается?\n```\nScanner sc = new Scanner(System.in);\nchar c = sc.next().charAt(0);\nif (c >= '0' && c <= '9') {\n    System.out.println(\"digit\");\n} else {\n    System.out.println(\"not a digit\");\n}\n```",
          "en": "Part of the classify exercise. The user typed 5kg. What is printed?\n```\nScanner sc = new Scanner(System.in);\nchar c = sc.next().charAt(0);\nif (c >= '0' && c <= '9') {\n    System.out.println(\"digit\");\n} else {\n    System.out.println(\"not a digit\");\n}\n```"
        },
        "options": [
          "digit",
          "not a digit",
          {
            "he": "שגיאה",
            "ru": "ошибка",
            "en": "error"
          }
        ],
        "example": {
          "he": "אם הקלידו `k5`, אז `c = 'k'` ויודפס `not a digit`.",
          "ru": "Если ввели k5, то c = 'k', и напечатается not a digit.",
          "en": "If k5 is typed, then c = 'k' and not a digit is printed."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "`next()` קורא את כל `5kg`, אבל `charAt(0)` לוקח רק תו אחד.",
            "ru": "next() читает всё 5kg, но charAt(0) берёт только один символ.",
            "en": "next() reads all of 5kg, but charAt(0) takes only one character."
          },
          {
            "he": "מהו התו במקום `0`?",
            "ru": "Какой символ на месте 0?",
            "en": "Which character is at place 0?"
          }
        ],
        "solution": [
          "c = '5'",
          "'5' >= '0'  true,   '5' <= '9'  true",
          {
            "he": "תשובה: `digit`",
            "ru": "Ответ: digit",
            "en": "Answer: digit"
          }
        ]
      },
      {
        "id": "t2",
        "group": "str",
        "label": {
          "he": "שווה או לא",
          "ru": "Равно или нет",
          "en": "Equal or not"
        },
        "kind": "text",
        "text": {
          "he": "המשתמש הקליד `abc abc`. מה יודפס? (שתי שורות)\n```\nScanner sc = new Scanner(System.in);\nString x = sc.next();\nString y = sc.next();\nSystem.out.println(x == y);\nSystem.out.println(x.equals(y));\n```",
          "ru": "Пользователь ввёл abc abc. Что напечатается? (две строки)\n```\nScanner sc = new Scanner(System.in);\nString x = sc.next();\nString y = sc.next();\nSystem.out.println(x == y);\nSystem.out.println(x.equals(y));\n```",
          "en": "The user typed abc abc. What is printed? (two lines)\n```\nScanner sc = new Scanner(System.in);\nString x = sc.next();\nString y = sc.next();\nSystem.out.println(x == y);\nSystem.out.println(x.equals(y));\n```"
        },
        "example": {
          "he": "אם הקלידו `abc abd`, שתי השורות `false`.",
          "ru": "Если ввели abc abd, обе строки false.",
          "en": "If abc abd is typed, both lines are false."
        },
        "answer": {
          "accept": [
            "false true",
            "false\ntrue",
            "false, true",
            "false,true"
          ]
        },
        "hints": [
          {
            "he": "`next()` יוצר כל פעם מחרוזת חדשה בזיכרון.",
            "ru": "next() каждый раз создаёт новую строку в памяти.",
            "en": "next() creates a new string in memory each time."
          },
          {
            "he": "`==` משווה מקומות, `equals` משווה תווים.",
            "ru": "== сравнивает места, equals сравнивает символы.",
            "en": "== compares places, equals compares characters."
          }
        ],
        "solution": [
          {
            "he": "`x` ו־`y` הם שני אובייקטים שונים",
            "ru": "x и y это два разных объекта",
            "en": "x and y are two different objects"
          },
          "x == y  →  false",
          "x.equals(y)  →  true",
          {
            "he": "תשובה: `false`, ואז `true`",
            "ru": "Ответ: false, потом true",
            "en": "Answer: false, then true"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "group": "str",
        "level": 1,
        "label": {
          "he": "לשמור את התוצאה",
          "ru": "Сохранить результат",
          "en": "Keep the result"
        },
        "kind": "text",
        "text": {
          "he": "מה יודפס? (שתי שורות)\n```\nString text = \"hello\";\ntext.toUpperCase();\nSystem.out.println(text);\ntext = text.toUpperCase();\nSystem.out.println(text);\n```",
          "ru": "Что напечатается? (две строки)\n```\nString text = \"hello\";\ntext.toUpperCase();\nSystem.out.println(text);\ntext = text.toUpperCase();\nSystem.out.println(text);\n```",
          "en": "What is printed? (two lines)\n```\nString text = \"hello\";\ntext.toUpperCase();\nSystem.out.println(text);\ntext = text.toUpperCase();\nSystem.out.println(text);\n```"
        },
        "example": {
          "he": "אותו דבר עם `toLowerCase`: `w.toLowerCase();` לבד לא משנה את `w`.",
          "ru": "То же с toLowerCase: w.toLowerCase(); сам по себе не меняет w.",
          "en": "The same with toLowerCase: w.toLowerCase(); alone does not change w."
        },
        "answer": {
          "accept": [
            "hello HELLO",
            "hello\nHELLO",
            "hello, HELLO"
          ]
        },
        "hints": [
          {
            "he": "האם `text.toUpperCase();` לבד משנה את `text`?",
            "ru": "Меняет ли text.toUpperCase(); сам по себе text?",
            "en": "Does text.toUpperCase(); alone change text?"
          }
        ],
        "solution": [
          {
            "he": "שורה 2: התוצאה לא נשמרה, `text` עדיין `hello`",
            "ru": "Строка 2: результат не сохранили, text всё ещё hello",
            "en": "Line 2: the result was not saved, text is still hello"
          },
          {
            "he": "שורה 4: שומרים, ועכשיו `text` הוא `HELLO`",
            "ru": "Строка 4: сохраняем, теперь text это HELLO",
            "en": "Line 4: we save, now text is HELLO"
          },
          {
            "he": "תשובה: `hello`, ואז `HELLO`",
            "ru": "Ответ: hello, потом HELLO",
            "en": "Answer: hello, then HELLO"
          }
        ]
      },
      {
        "id": "a2",
        "group": "str",
        "level": 1,
        "label": {
          "he": "כמה תווים",
          "ru": "Сколько символов",
          "en": "How many characters"
        },
        "kind": "number",
        "text": {
          "he": "מה יודפס?\n```\nString s = \"I love Java\";\nSystem.out.println(s.length());\n```",
          "ru": "Что напечатается?\n```\nString s = \"I love Java\";\nSystem.out.println(s.length());\n```",
          "en": "What is printed?\n```\nString s = \"I love Java\";\nSystem.out.println(s.length());\n```"
        },
        "example": {
          "he": "`\"a b\".length()` הוא `3`.",
          "ru": "\"a b\".length() это 3.",
          "en": "\"a b\".length() is 3."
        },
        "answer": {
          "value": "11"
        },
        "hints": [
          {
            "he": "גם רווח הוא תו.",
            "ru": "Пробел тоже символ.",
            "en": "A space is a character too."
          }
        ],
        "solution": [
          {
            "he": "`I` = 1, רווח = 1, `love` = 4, רווח = 1, `Java` = 4",
            "ru": "I = 1, пробел = 1, love = 4, пробел = 1, Java = 4",
            "en": "I = 1, space = 1, love = 4, space = 1, Java = 4"
          },
          "1 + 1 + 4 + 1 + 4 = 11",
          {
            "he": "תשובה: 11",
            "ru": "Ответ: 11",
            "en": "Answer: 11"
          }
        ]
      },
      {
        "id": "a3",
        "group": "str",
        "level": 2,
        "label": {
          "he": "מקום שלא קיים",
          "ru": "Места нет",
          "en": "A place that does not exist"
        },
        "kind": "choice",
        "text": {
          "he": "מה יקרה?\n```\nString w = \"Java\";\nSystem.out.println(w.charAt(4));\n```",
          "ru": "Что произойдёт?\n```\nString w = \"Java\";\nSystem.out.println(w.charAt(4));\n```",
          "en": "What happens?\n```\nString w = \"Java\";\nSystem.out.println(w.charAt(4));\n```"
        },
        "options": [
          "a",
          "J",
          {
            "he": "שגיאה בזמן ריצה",
            "ru": "ошибка во время работы",
            "en": "an error at run time"
          }
        ],
        "example": {
          "he": "`w.charAt(3)` נותן `a`, התו האחרון.",
          "ru": "w.charAt(3) даёт a, последний символ.",
          "en": "w.charAt(3) gives a, the last character."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "כמה תווים יש ב־`Java`? מאיזה מספר סופרים?",
            "ru": "Сколько символов в Java? С какого числа считаем?",
            "en": "How many characters are in Java? From which number do we count?"
          }
        ],
        "solution": [
          {
            "he": "המקומות: `0, 1, 2, 3`",
            "ru": "Места: 0, 1, 2, 3",
            "en": "Places: 0, 1, 2, 3"
          },
          {
            "he": "אין מקום `4`",
            "ru": "Места 4 нет",
            "en": "There is no place 4"
          },
          {
            "he": "תשובה: שגיאה `StringIndexOutOfBoundsException`",
            "ru": "Ответ: ошибка StringIndexOutOfBoundsException",
            "en": "Answer: a StringIndexOutOfBoundsException error"
          }
        ]
      },
      {
        "id": "a4",
        "group": "ch",
        "level": 2,
        "label": {
          "he": "מגדולה לקטנה",
          "ru": "Из большой в маленькую",
          "en": "Capital to small"
        },
        "kind": "text",
        "text": {
          "he": "מה יודפס?\n```\nchar c = 'D';\nchar small = (char) (c + 32);\nSystem.out.println(small);\n```",
          "ru": "Что напечатается?\n```\nchar c = 'D';\nchar small = (char) (c + 32);\nSystem.out.println(small);\n```",
          "en": "What is printed?\n```\nchar c = 'D';\nchar small = (char) (c + 32);\nSystem.out.println(small);\n```"
        },
        "example": {
          "he": "`(char) ('B' + 32)` נותן `b`.",
          "ru": "(char) ('B' + 32) даёт b.",
          "en": "(char) ('B' + 32) gives b."
        },
        "answer": {
          "accept": [
            "d"
          ]
        },
        "hints": [
          {
            "he": "`'D'` הוא `68`. מה זה `68 + 32`?",
            "ru": "'D' это 68. Сколько 68 + 32?",
            "en": "'D' is 68. What is 68 + 32?"
          },
          {
            "he": "`(char)` הופך את המספר בחזרה לתו.",
            "ru": "(char) превращает число обратно в символ.",
            "en": "(char) turns the number back into a character."
          }
        ],
        "solution": [
          "'D' = 68",
          "68 + 32 = 100",
          "(char) 100 = 'd'",
          {
            "he": "תשובה: `d`",
            "ru": "Ответ: d",
            "en": "Answer: d"
          }
        ]
      }
    ]
  }
};
