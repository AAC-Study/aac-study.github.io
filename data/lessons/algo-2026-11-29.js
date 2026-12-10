/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value in this file was checked by compiling and running the Java code (javac/java) with the given input. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["algo-2026-11-29"] = {
  "id": "algo-2026-11-29",
  "subject": "algo",
  "date": "2026-11-29",
  "title": {
    "he": "לולאה בתוך לולאה, ממוצע, המרת טיפוס ומחלקת `Math`",
    "ru": "Цикл в цикле, среднее, приведение типа и класс Math",
    "en": "A loop inside a loop, averages, casting and the Math class"
  },
  "summary": {
    "he": "משולש כוכביות עם לולאות מקוננות, ממוצע ציונים לכל תלמיד (`for` בחוץ ו־`while` עד `-1` בפנים), `(double)` כדי לא לאבד את השבר, `(int)` שחותך שבר, ומחלקת `Math`: `abs`, `sqrt`, `pow`.",
    "ru": "Треугольник из звёздочек вложенными циклами, средний балл каждого ученика (for снаружи и while до -1 внутри), (double), чтобы не потерять дробь, (int), который отрезает дробь, и класс Math: abs, sqrt, pow.",
    "en": "A star triangle with nested loops, the average grade of each student (for outside and while until -1 inside), (double) so the fraction is not lost, (int) which cuts a fraction, and the Math class: abs, sqrt, pow."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "לולאה בתוך לולאה: משולש כוכביות",
        "ru": "Цикл в цикле: треугольник из звёздочек",
        "en": "A loop inside a loop: a star triangle"
      },
      "text": {
        "he": "הלולאה החיצונית סופרת שורות. הפנימית מדפיסה כוכביות בשורה. בשורה מספר `o` יש `o` כוכביות, כי הפנימית רצה עד `h <= o`.\nאחרי הפנימית `System.out.println()` יורד שורה. החלק השני סופר אחורה מ־`m − 1` עד `1`, וכך המשולש יורד.",
        "ru": "Внешний цикл считает строки. Внутренний печатает звёздочки в строке. В строке номер o стоит o звёздочек, потому что внутренний цикл идёт до h <= o.\nПосле внутреннего System.out.println() переводит строку. Вторая часть считает назад от m − 1 до 1, и треугольник идёт вниз.",
        "en": "The outer loop counts rows. The inner loop prints the stars of a row. Row number o has o stars, because the inner loop runs until h <= o.\nAfter the inner loop System.out.println() moves to a new line. The second part counts back from m − 1 to 1, so the triangle goes down."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int m = sc.nextInt();",
        "",
        "for (int o = 1; o <= m; o++) {",
        "    for (int h = 1; h <= o; h++) {",
        "        System.out.print(\"* \");",
        "    }",
        "    System.out.println();",
        "}",
        "",
        "for (int i = (m - 1); i >= 1; i--) {",
        "    for (int j = 1; j <= i; j++) {",
        "        System.out.print(\"* \");",
        "    }",
        "    System.out.println();",
        "}",
        "",
        "// m = 3:",
        "* ",
        "* * ",
        "* * * ",
        "* * ",
        "* "
      ],
      "why": {
        "he": "על כל סיבוב אחד של החיצונית, הפנימית רצה מההתחלה עד הסוף. ה־`println` נמצא מחוץ לפנימית: אם הוא בפנים, כל כוכבית בשורה משלה. החלק השני מתחיל מ־`m − 1` כדי שהשורה הארוכה לא תודפס פעמיים.",
        "ru": "На каждый круг внешнего цикла внутренний проходит целиком. println стоит вне внутреннего: если поставить внутрь, каждая звёздочка будет на своей строке. Вторая часть начинается с m − 1, чтобы самая длинная строка не напечаталась два раза.",
        "en": "For each round of the outer loop the inner loop runs completely. The println is outside the inner loop: inside, each star would be on its own line. The second part starts at m − 1 so the longest row is not printed twice."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "ממוצע ציונים לכל תלמיד",
        "ru": "Средний балл каждого ученика",
        "en": "The average grade of each student"
      },
      "text": {
        "he": "קודם שואלים כמה תלמידים. `for` עובר על התלמידים. לכל תלמיד `while` קולט ציונים עד `-1`, סוכם וסופר. אחרי ה־`while` מחשבים ממוצע ומדפיסים.\n`sumGrades` ו־`countGrades` נוצרים בתוך ה־`for`, כלומר מאפסים אותם לכל תלמיד.",
        "ru": "Сначала спрашиваем, сколько учеников. for проходит по ученикам. Для каждого ученика while читает оценки до -1, суммирует и считает. После while считаем среднее и печатаем.\nsumGrades и countGrades создаются внутри for, то есть обнуляются для каждого ученика.",
        "en": "First ask how many students. for goes over the students. For each student while reads grades until -1, adds and counts. After the while, compute the average and print.\nsumGrades and countGrades are created inside the for, so they are reset for each student."
      },
      "math": [
        "Scanner input = new Scanner(System.in);",
        "System.out.println(\"Please enter count of students: \");",
        "int count = input.nextInt();",
        "for (int i = 1; i <= count; i++) {",
        "    System.out.println(\"Please enter grades of student \" + i + \" until -1 to exit the program \");",
        "    int grade = input.nextInt();",
        "    int sumGrades = 0;",
        "    int countGrades = 0;",
        "    while (grade != -1) {",
        "        sumGrades += grade;",
        "        countGrades++;",
        "        grade = input.nextInt();",
        "    }",
        "    double avg = (double) sumGrades / countGrades;",
        "    System.out.println(\"The average grade of st. \" + i + \" is \" + avg);",
        "}"
      ],
      "why": {
        "he": "אם `sumGrades` מוגדר לפני ה־`for`, הציונים של התלמיד הקודם נשארים בו, והממוצע של השני יוצא לא נכון. ה־`-1` לא נספר: קולטים ציון חדש בסוף ה־`while`, והתנאי נבדק לפני שסוכמים.",
        "ru": "Если объявить sumGrades до for, в нём останутся оценки прошлого ученика, и среднее второго выйдет неверным. -1 не считается: новую оценку читаем в конце while, а условие проверяется до сложения.",
        "en": "If sumGrades is declared before the for, the previous student grades stay in it and the second average is wrong. The -1 is not counted: the new grade is read at the end of the while, and the condition is checked before adding."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "`(double)`: לא לאבד את השבר",
        "ru": "(double): не потерять дробь",
        "en": "(double): do not lose the fraction"
      },
      "text": {
        "he": "`sumGrades` ו־`countGrades` הם `int`. `int` חלקי `int` נותן `int`, והשבר נזרק: `145 / 2` נותן `72`.\n`(double) sumGrades / countGrades` הופך את הסכום ל־`double` לפני החילוק, ואז יוצא `72.5`.",
        "ru": "sumGrades и countGrades это int. int делить на int даёт int, дробь выбрасывается: 145 / 2 даёт 72.\n(double) sumGrades / countGrades превращает сумму в double до деления, и выходит 72.5.",
        "en": "sumGrades and countGrades are int. int divided by int gives an int, the fraction is thrown away: 145 / 2 gives 72.\n(double) sumGrades / countGrades turns the sum into a double before dividing, and 72.5 comes out."
      },
      "math": [
        "int a = 7, b = 2;",
        "System.out.println(a / b);            // 3",
        "System.out.println((double) a / b);   // 3.5"
      ],
      "why": {
        "he": "ההמרה צריכה לקרות לפני החילוק. `(double) (sumGrades / countGrades)` מחלק קודם בשלמים ורק אחר כך ממיר, ואז מקבלים `72.0`.",
        "ru": "Приведение должно случиться до деления. (double) (sumGrades / countGrades) сначала делит в целых и только потом переводит, получится 72.0.",
        "en": "The cast must happen before the division. (double) (sumGrades / countGrades) divides as integers first and only then converts, giving 72.0."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`(int)`: סכום של מספרים ממשיים בלי השבר",
        "ru": "(int): сумма дробных чисел без дроби",
        "en": "(int): a sum of real numbers without the fraction"
      },
      "text": {
        "he": "קולטים `len`, ואז `len` מספרים ממשיים עם `nextDouble()`. לכל מספר `(int) num` זורק את מה שאחרי הנקודה, ורק את החלק השלם מוסיפים ל־`sum`.",
        "ru": "Читаем len, потом len дробных чисел через nextDouble(). У каждого числа (int) num отбрасывает всё после точки, и к sum прибавляется только целая часть.",
        "en": "Read len, then len real numbers with nextDouble(). For each number (int) num drops everything after the point, and only the whole part is added to sum."
      },
      "math": [
        "Scanner input = new Scanner(System.in);",
        "System.out.println(\"Please enter a integer number:\");",
        "int len = input.nextInt();",
        "int sum = 0;",
        "System.out.println(\"Please enter a \" + len + \" real numbers:\");",
        "for (int i = 1; i <= len; i++) {",
        "    double num = input.nextDouble();",
        "    sum += (int) num;",
        "}",
        "System.out.println(\"sum = \" + sum);"
      ],
      "why": {
        "he": "`(int)` לא מעגל, הוא חותך: `(int) 9.99` נותן `9`. `sum` הוא `int`, ולכן צריך להמיר במפורש.",
        "ru": "(int) не округляет, а отрезает: (int) 9.99 даёт 9. sum это int, поэтому нужно явное приведение.",
        "en": "(int) does not round, it cuts: (int) 9.99 gives 9. sum is an int, so an explicit cast is needed."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מחלקת `Math`",
        "ru": "Класс Math",
        "en": "The Math class"
      },
      "text": {
        "he": "`Math` היא מחלקה מוכנה עם פעולות מתמטיות. מהלוח:\n`Math.abs(x)` ערך מוחלט: מספר בלי מינוס.\n`Math.sqrt(x)` שורש ריבועי.\n`Math.pow(x, y)` חזקה: `x` בחזקת `y`.\nכללים מהשקף: שם המחלקה `Math` תמיד באות גדולה, שם הפעולה מתחיל באות קטנה, ואחרי שם הפעולה סוגריים עגולים ובתוכם הפרמטר.",
        "ru": "Math это готовый класс с математическими действиями. С доски:\nMath.abs(x) модуль: число без минуса.\nMath.sqrt(x) квадратный корень.\nMath.pow(x, y) степень: x в степени y.\nПравила со слайда: имя класса Math всегда с большой буквы, имя действия с маленькой, после имени действия круглые скобки, а в них параметр.",
        "en": "Math is a ready class with maths actions. From the board:\nMath.abs(x) absolute value: the number without a minus.\nMath.sqrt(x) square root.\nMath.pow(x, y) power: x to the power y.\nRules from the slide: the class name Math always starts with a capital, the action name with a small letter, and after the action name come round brackets with the parameter inside."
      },
      "math": [
        "System.out.println(Math.abs(-7));    // 7",
        "System.out.println(Math.sqrt(25));   // 5.0",
        "System.out.println(Math.pow(2, 3));  // 8.0",
        "double x = 2;",
        "double y = Math.sqrt(x * 8);         // 4.0"
      ],
      "why": {
        "he": "`sqrt` ו־`pow` מחזירים `double`, גם כשהתוצאה שלמה. לכן `Math.sqrt(25)` מדפיס `5.0`, ומקבלים אותו במשתנה `double`.",
        "ru": "sqrt и pow возвращают double, даже если результат целый. Поэтому Math.sqrt(25) печатает 5.0, и принимать его надо в переменную double.",
        "en": "sqrt and pow return a double even when the result is whole. So Math.sqrt(25) prints 5.0, and it goes into a double variable."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "לולאה בתוך לולאה",
        "ru": "Цикл в цикле",
        "en": "Nested loops"
      },
      "text": {
        "he": "החיצונית = שורות, הפנימית = מה שבשורה.",
        "ru": "Внешний = строки, внутренний = то, что в строке.",
        "en": "Outer = rows, inner = what is in a row."
      }
    },
    {
      "title": {
        "he": "`(double)`",
        "ru": "(double)",
        "en": "(double)"
      },
      "text": {
        "he": "לפני החילוק: `(double) sum / count`.",
        "ru": "До деления: (double) sum / count.",
        "en": "Before dividing: (double) sum / count."
      }
    },
    {
      "title": {
        "he": "`(int)`",
        "ru": "(int)",
        "en": "(int)"
      },
      "text": {
        "he": "חותך, לא מעגל: `(int) 9.99 = 9`.",
        "ru": "Отрезает, не округляет: (int) 9.99 = 9.",
        "en": "Cuts, does not round: (int) 9.99 = 9."
      }
    },
    {
      "title": {
        "he": "`Math`",
        "ru": "Math",
        "en": "Math"
      },
      "text": {
        "he": "`abs`, `sqrt`, `pow`. מחזירים `double` (חוץ מ־`abs` של `int`).",
        "ru": "abs, sqrt, pow. Возвращают double (кроме abs от int).",
        "en": "abs, sqrt, pow. They return double (except abs of an int)."
      }
    }
  ],
  "tasks": {
    "groups": {
      "loops": {
        "he": "לולאות",
        "ru": "Циклы",
        "en": "Loops"
      },
      "math": {
        "he": "המרות ומחלקת מתמטיקה",
        "ru": "Приведение и Math",
        "en": "Casting and Math"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "loops",
        "label": {
          "he": "כמה כוכביות",
          "ru": "Сколько звёздочек",
          "en": "How many stars"
        },
        "kind": "number",
        "text": {
          "he": "בתוכנית המשולש הקלידו `m = 4`. כמה כוכביות יודפסו בסך הכול?\n```\nScanner sc = new Scanner(System.in);\nint m = sc.nextInt();\n\nfor (int o = 1; o <= m; o++) {\n    for (int h = 1; h <= o; h++) {\n        System.out.print(\"* \");\n    }\n    System.out.println();\n}\n\nfor (int i = (m - 1); i >= 1; i--) {\n    for (int j = 1; j <= i; j++) {\n        System.out.print(\"* \");\n    }\n    System.out.println();\n}\n```",
          "ru": "В программе-треугольнике ввели m = 4. Сколько звёздочек напечатается всего?\n```\nScanner sc = new Scanner(System.in);\nint m = sc.nextInt();\n\nfor (int o = 1; o <= m; o++) {\n    for (int h = 1; h <= o; h++) {\n        System.out.print(\"* \");\n    }\n    System.out.println();\n}\n\nfor (int i = (m - 1); i >= 1; i--) {\n    for (int j = 1; j <= i; j++) {\n        System.out.print(\"* \");\n    }\n    System.out.println();\n}\n```",
          "en": "In the triangle program m = 4 was typed. How many stars are printed in total?\n```\nScanner sc = new Scanner(System.in);\nint m = sc.nextInt();\n\nfor (int o = 1; o <= m; o++) {\n    for (int h = 1; h <= o; h++) {\n        System.out.print(\"* \");\n    }\n    System.out.println();\n}\n\nfor (int i = (m - 1); i >= 1; i--) {\n    for (int j = 1; j <= i; j++) {\n        System.out.print(\"* \");\n    }\n    System.out.println();\n}\n```"
        },
        "example": {
          "he": "עם `m = 3`: `1 + 2 + 3 = 6` ועוד `2 + 1 = 3`, כלומר `9`.",
          "ru": "При m = 3: 1 + 2 + 3 = 6 и ещё 2 + 1 = 3, то есть 9.",
          "en": "With m = 3: 1 + 2 + 3 = 6 plus 2 + 1 = 3, so 9."
        },
        "answer": {
          "value": "16"
        },
        "hints": [
          {
            "he": "חלק ראשון: שורות של 1, 2, 3, 4. חלק שני: מ־`3` עד `1`.",
            "ru": "Первая часть: строки по 1, 2, 3, 4. Вторая: от 3 до 1.",
            "en": "First part: rows of 1, 2, 3, 4. Second part: from 3 to 1."
          }
        ],
        "solution": [
          "1 + 2 + 3 + 4 = 10",
          "3 + 2 + 1 = 6",
          "10 + 6 = 16",
          {
            "he": "תשובה: 16",
            "ru": "Ответ: 16",
            "en": "Answer: 16"
          }
        ]
      },
      {
        "id": "t2",
        "group": "loops",
        "label": {
          "he": "כמה שורות",
          "ru": "Сколько строк",
          "en": "How many rows"
        },
        "kind": "number",
        "text": {
          "he": "אותה תוכנית עם `m = 5`. כמה שורות יש במשולש?",
          "ru": "Та же программа с m = 5. Сколько строк в треугольнике?",
          "en": "The same program with m = 5. How many rows does the triangle have?"
        },
        "example": {
          "he": "עם `m = 3`: `3 + 2 = 5` שורות.",
          "ru": "При m = 3: 3 + 2 = 5 строк.",
          "en": "With m = 3: 3 + 2 = 5 rows."
        },
        "answer": {
          "value": "9"
        },
        "hints": [
          {
            "he": "חלק ראשון `m` שורות, חלק שני `m − 1`.",
            "ru": "Первая часть m строк, вторая m − 1.",
            "en": "First part m rows, second part m − 1."
          }
        ],
        "solution": [
          "5 + 4 = 9",
          {
            "he": "תשובה: 9",
            "ru": "Ответ: 9",
            "en": "Answer: 9"
          }
        ]
      },
      {
        "id": "t3",
        "group": "loops",
        "label": {
          "he": "ממוצע של תלמיד",
          "ru": "Среднее ученика",
          "en": "A student average"
        },
        "kind": "number",
        "text": {
          "he": "בתוכנית הממוצעים, לתלמיד 2 הקלידו: `70`, `75`, `-1`. מה הממוצע שיודפס?",
          "ru": "В программе средних для ученика 2 ввели: 70, 75, -1. Какое среднее напечатается?",
          "en": "In the averages program, for student 2 they typed: 70, 75, -1. What average is printed?"
        },
        "example": {
          "he": "`80`, `90`, `-1`: `170 / 2 = 85.0`.",
          "ru": "80, 90, -1: 170 / 2 = 85.0.",
          "en": "80, 90, -1: 170 / 2 = 85.0."
        },
        "answer": {
          "value": "72.5"
        },
        "hints": [
          {
            "he": "ה־`-1` לא נספר. יש `(double)` לפני החילוק.",
            "ru": "-1 не считается. Перед делением стоит (double).",
            "en": "The -1 is not counted. There is (double) before the division."
          }
        ],
        "solution": [
          "sumGrades = 70 + 75 = 145",
          "countGrades = 2",
          "(double) 145 / 2 = 72.5",
          {
            "he": "תשובה: 72.5",
            "ru": "Ответ: 72.5",
            "en": "Answer: 72.5"
          }
        ]
      },
      {
        "id": "t4",
        "group": "math",
        "label": {
          "he": "בלי המרה",
          "ru": "Без приведения",
          "en": "Without the cast"
        },
        "kind": "number",
        "text": {
          "he": "אם מוחקים את `(double)` וכותבים `double avg = sumGrades / countGrades;`, מה יודפס עבור `70`, `75`, `-1`?",
          "ru": "Если убрать (double) и написать double avg = sumGrades / countGrades;, что напечатается для 70, 75, -1?",
          "en": "If (double) is removed and you write double avg = sumGrades / countGrades;, what is printed for 70, 75, -1?"
        },
        "example": {
          "he": "`7 / 2` בשלמים נותן `3`, וב־`double` זה `3.0`.",
          "ru": "7 / 2 в целых даёт 3, а в double это 3.0.",
          "en": "7 / 2 as integers gives 3, and in a double that is 3.0."
        },
        "answer": {
          "value": "72.0"
        },
        "hints": [
          {
            "he": "שני `int`: החילוק קורה בשלמים, ורק אחר כך נשמר ב־`double`.",
            "ru": "Два int: деление идёт в целых, и только потом сохраняется в double.",
            "en": "Two ints: the division is done as integers, and only then stored in a double."
          }
        ],
        "solution": [
          "145 / 2 = 72",
          {
            "he": "`72` נשמר ב־`double` → `72.0`",
            "ru": "72 сохраняется в double → 72.0",
            "en": "72 is stored in a double → 72.0"
          },
          {
            "he": "תשובה: 72.0",
            "ru": "Ответ: 72.0",
            "en": "Answer: 72.0"
          }
        ]
      },
      {
        "id": "t5",
        "group": "math",
        "label": {
          "he": "חלקים שלמים",
          "ru": "Целые части",
          "en": "Whole parts"
        },
        "kind": "number",
        "text": {
          "he": "בתוכנית `(int) num` הקלידו `len = 3` ואז `2.7`, `4.2`, `1.9`. מה יהיה `sum`?",
          "ru": "В программе с (int) num ввели len = 3, потом 2.7, 4.2, 1.9. Чему будет равен sum?",
          "en": "In the (int) num program len = 3 was typed, then 2.7, 4.2, 1.9. What is sum?"
        },
        "example": {
          "he": "`3.5` ו־`0.9`: `3 + 0 = 3`.",
          "ru": "3.5 и 0.9: 3 + 0 = 3.",
          "en": "3.5 and 0.9: 3 + 0 = 3."
        },
        "answer": {
          "value": "7"
        },
        "hints": [
          {
            "he": "`(int)` חותך, לא מעגל.",
            "ru": "(int) отрезает, а не округляет.",
            "en": "(int) cuts, it does not round."
          }
        ],
        "solution": [
          "(int) 2.7 = 2",
          "(int) 4.2 = 4",
          "(int) 1.9 = 1",
          "2 + 4 + 1 = 7",
          {
            "he": "תשובה: 7",
            "ru": "Ответ: 7",
            "en": "Answer: 7"
          }
        ]
      },
      {
        "id": "t6",
        "group": "math",
        "label": {
          "he": "שורש",
          "ru": "Корень",
          "en": "Root"
        },
        "kind": "number",
        "text": {
          "he": "מה יהיה `y`?\n```\ndouble x = 2;\ndouble y = Math.sqrt(x * 8);\n```",
          "ru": "Чему равен y?\n```\ndouble x = 2;\ndouble y = Math.sqrt(x * 8);\n```",
          "en": "What is y?\n```\ndouble x = 2;\ndouble y = Math.sqrt(x * 8);\n```"
        },
        "example": {
          "he": "`Math.sqrt(25)` נותן `5.0`.",
          "ru": "Math.sqrt(25) даёт 5.0.",
          "en": "Math.sqrt(25) gives 5.0."
        },
        "answer": {
          "value": "4"
        },
        "hints": [
          {
            "he": "קודם מה שבסוגריים.",
            "ru": "Сначала то, что в скобках.",
            "en": "First what is in the brackets."
          }
        ],
        "solution": [
          "2 × 8 = 16",
          "√16 = 4",
          {
            "he": "תשובה: 4 (מודפס `4.0`)",
            "ru": "Ответ: 4 (печатается 4.0)",
            "en": "Answer: 4 (printed 4.0)"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "חזקה וערך מוחלט",
          "ru": "Степень и модуль",
          "en": "Power and absolute value"
        },
        "kind": "number",
        "text": {
          "he": "מה ידפיס `System.out.println(Math.pow(3, 2) + Math.abs(-1));`?",
          "ru": "Что напечатает System.out.println(Math.pow(3, 2) + Math.abs(-1));?",
          "en": "What does System.out.println(Math.pow(3, 2) + Math.abs(-1)); print?"
        },
        "example": {
          "he": "`Math.pow(2, 4)` נותן `16.0`.",
          "ru": "Math.pow(2, 4) даёт 16.0.",
          "en": "Math.pow(2, 4) gives 16.0."
        },
        "answer": {
          "value": "10"
        },
        "hints": [
          {
            "he": "`pow(3, 2)` זה `3 × 3`.",
            "ru": "pow(3, 2) это 3 × 3.",
            "en": "pow(3, 2) is 3 × 3."
          }
        ],
        "solution": [
          "Math.pow(3, 2) = 9.0",
          "Math.abs(-1) = 1",
          "9.0 + 1 = 10.0",
          {
            "he": "תשובה: 10 (מודפס `10.0`)",
            "ru": "Ответ: 10 (печатается 10.0)",
            "en": "Answer: 10 (printed 10.0)"
          }
        ]
      },
      {
        "id": "a2",
        "level": 1,
        "label": {
          "he": "חיתוך",
          "ru": "Отрезание",
          "en": "Cutting"
        },
        "kind": "number",
        "text": {
          "he": "מה ידפיס `System.out.println((int) 9.99);`?",
          "ru": "Что напечатает System.out.println((int) 9.99);?",
          "en": "What does System.out.println((int) 9.99); print?"
        },
        "example": {
          "he": "`(int) 5.5` נותן `5`.",
          "ru": "(int) 5.5 даёт 5.",
          "en": "(int) 5.5 gives 5."
        },
        "answer": {
          "value": "9"
        },
        "hints": [
          {
            "he": "לא מעגלים.",
            "ru": "Не округляем.",
            "en": "No rounding."
          }
        ],
        "solution": [
          "9.99  →  9",
          {
            "he": "תשובה: 9",
            "ru": "Ответ: 9",
            "en": "Answer: 9"
          }
        ]
      }
    ]
  }
};
