/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value in this file was checked by compiling and running the Java code (javac/java) with the given input. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["algo-2026-11-29"] = {
  "id": "algo-2026-11-29",
  "subject": "algo",
  "date": "2026-11-29",
  "title": {
    "he": "לולאות מקוננות, מחלקת `Math`, `Random` ומערך ראשון",
    "ru": "Вложенные циклы, Math, Random и первый массив",
    "en": "Nested loops, the Math class, Random and a first array"
  },
  "summary": {
    "he": "ריבוע, לוח כפל, משולשים ומשולש שווה שוקיים עם לולאות מקוננות; ממוצע ציונים לכל תלמיד עם `while` עד `-1`; `(double)` ו־`(int)`; מחלקת `Math` (`abs`, `sqrt`, `pow`, `max`, `min`, `round`, `ceil`, `floor`, `PI`, פיתגורס); מספרים אקראיים עם `Random` וסכומי ספרות; מערך חד־ממדי וכמה ציונים מעל הממוצע.",
    "ru": "Квадрат, таблица умножения, треугольники и равнобедренный треугольник вложенными циклами; средний балл каждого ученика через while до -1; (double) и (int); класс Math (abs, sqrt, pow, max, min, round, ceil, floor, PI, Пифагор); случайные числа через Random и суммы цифр; одномерный массив и сколько оценок выше среднего.",
    "en": "A square, a times table, triangles and an isosceles triangle with nested loops; the average grade of each student with while until -1; (double) and (int); the Math class (abs, sqrt, pow, max, min, round, ceil, floor, PI, Pythagoras); random numbers with Random and digit sums; a one-dimensional array and how many grades are above average."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "`print` ו־`println`: ריבוע של כוכביות",
        "ru": "print и println: квадрат из звёздочек",
        "en": "print and println: a square of stars"
      },
      "text": {
        "he": "כוכבית אחת מדפיסים עם `System.out.print(\"*\")`. כדי לקבל חמש כוכביות בלי לשכפל קוד, שמים את ההדפסה בלולאה.\n`println` יורד שורה אחרי כל הדפסה, ולכן יוצא טור. `print` לא יורד שורה, ולכן כל הכוכביות באותה שורה.\nלולאה בתוך לולאה: בתוך ה־`for` של `i` כותבים `for` של `j`. `i` אחראי על השורות, `j` על העמודות. אחרי ה־`for` הפנימי `System.out.println()` ריק יורד שורה, וכך מתקבל ריבוע 5 על 5.",
        "ru": "Одну звёздочку печатаем через System.out.print(\"*\"). Чтобы получить пять звёздочек без копирования кода, ставим печать в цикл.\nprintln переводит строку после каждой печати, поэтому выходит столбик. print строку не переводит, поэтому все звёздочки в одной строке.\nЦикл в цикле: внутри for по i пишем for по j. i отвечает за строки, j за столбцы. После внутреннего for пустой System.out.println() переводит строку, и получается квадрат 5 на 5.",
        "en": "One star is printed with System.out.print(\"*\"). To get five stars without copying code, the print goes into a loop.\nprintln moves to a new line after each print, so you get a column. print does not, so all the stars are on one line.\nA loop inside a loop: inside the for of i you write a for of j. i is in charge of the rows, j of the columns. After the inner for, an empty System.out.println() moves to a new line, and a 5 by 5 square comes out."
      },
      "math": [
        "for (int i = 0; i < 5; i++) {",
        "    for (int j = 0; j < 5; j++) {",
        "        System.out.print(\"* \");",
        "    }",
        "    System.out.println();",
        "}"
      ],
      "why": {
        "he": "על כל סיבוב של `i` הלולאה של `j` רצה כולה, כלומר 5 × 5 = 25 כוכביות. רווח אחרי הכוכבית (`\"* \"`) רק עושה את הציור פחות צפוף. ב־`for` עם פקודה אחת אפשר בלי סוגריים מסולסלים, אבל עם שתי לולאות עדיף לשים אותם.",
        "ru": "На каждый круг i цикл по j проходит целиком, то есть 5 × 5 = 25 звёздочек. Пробел после звёздочки (\"* \") просто делает рисунок не таким плотным. В for с одной командой можно без фигурных скобок, но с двумя циклами лучше их ставить.",
        "en": "For each round of i the loop of j runs completely, so 5 × 5 = 25 stars. A space after the star (\"* \") just makes the picture less crowded. A for with one command can go without curly brackets, but with two loops it is better to put them."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מספרים במקום כוכביות: לוח הכפל",
        "ru": "Числа вместо звёздочек: таблица умножения",
        "en": "Numbers instead of stars: the times table"
      },
      "text": {
        "he": "אם מדפיסים `j` במקום כוכבית, בכל שורה מופיע `0 1 2 3 4`. כדי לקבל `1 2 3 4 5` יש שתי דרכים: להדפיס `j + 1`, או לשנות את הלולאה ל־`j = 1; j <= 5`.\nאם מדפיסים `i`, מקבלים בכל שורה את מספר השורה. אם מדפיסים `i * j`, מקבלים לוח כפל.\nכדי שהמספרים לא יידבקו, מוסיפים אחריהם רווח, או `\"\\t\"` (טאב), שמיישר את העמודות.",
        "ru": "Если печатать j вместо звёздочки, в каждой строке будет 0 1 2 3 4. Чтобы получить 1 2 3 4 5, есть два способа: печатать j + 1 или изменить цикл на j = 1; j <= 5.\nЕсли печатать i, в каждой строке будет номер строки. Если печатать i * j, получается таблица умножения.\nЧтобы числа не слипались, после них добавляют пробел или \"\\t\" (табуляция), она выравнивает столбцы.",
        "en": "If you print j instead of a star, each row shows 0 1 2 3 4. To get 1 2 3 4 5 there are two ways: print j + 1, or change the loop to j = 1; j <= 5.\nIf you print i, each row shows the row number. If you print i * j, you get a times table.\nSo the numbers do not stick together, add a space after them, or \"\\t\" (a tab), which lines up the columns."
      },
      "math": [
        "for (int i = 1; i <= 5; i++) {",
        "    for (int j = 1; j <= 5; j++) {",
        "        System.out.print(i * j + \"\\t\");",
        "    }",
        "    System.out.println();",
        "}"
      ],
      "why": {
        "he": "`j` הוא מספר העמודה ו־`i` מספר השורה. במקום שורה `i` ועמודה `j` בלוח הכפל עומד בדיוק `i × j`. אותו קוד עד `30` נותן לוח כפל גדול יותר: משנים רק את הגבול.",
        "ru": "j это номер столбца, а i номер строки. В строке i и столбце j таблицы умножения стоит ровно i × j. Тот же код до 30 даёт таблицу побольше: меняем только границу.",
        "en": "j is the column number and i is the row number. In row i and column j of a times table there is exactly i × j. The same code up to 30 gives a bigger table: only the limit changes."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "משולש: הלולאה הפנימית עד `i`",
        "ru": "Треугольник: внутренний цикл до i",
        "en": "A triangle: the inner loop up to i"
      },
      "text": {
        "he": "משנים בריבוע דבר אחד: הלולאה הפנימית רצה עד `j <= i` ולא עד `5`. בשורה הראשונה כוכבית אחת, בשנייה שתיים, וכך הלאה: יוצא משולש.\nאת גודל המשולש מחליט המשתמש: קולטים `n` עם `Scanner` ושמים אותו בגבול של הלולאה החיצונית.\nמשולש הפוך: הלולאה החיצונית מתחילה מ־`n` ויורדת (`i--`).",
        "ru": "В квадрате меняем одно: внутренний цикл идёт до j <= i, а не до 5. В первой строке одна звёздочка, во второй две и так далее: выходит треугольник.\nРазмер треугольника выбирает пользователь: читаем n через Scanner и ставим его в границу внешнего цикла.\nПеревёрнутый треугольник: внешний цикл начинается с n и идёт вниз (i--).",
        "en": "Change one thing in the square: the inner loop runs until j <= i, not until 5. The first row has one star, the second two, and so on: a triangle.\nThe user decides the size: read n with Scanner and put it as the limit of the outer loop.\nAn upside-down triangle: the outer loop starts at n and goes down (i--)."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int n = sc.nextInt();",
        "for (int i = 1; i <= n; i++) {",
        "    for (int j = 1; j <= i; j++) {",
        "        System.out.print(\"* \");",
        "    }",
        "    System.out.println();",
        "}",
        "",
        "// n = 3:",
        "* ",
        "* * ",
        "* * * "
      ],
      "why": {
        "he": "הגבול של הלולאה הפנימית תלוי במספר השורה, ולכן בכל שורה מספר כוכביות אחר. בריבוע הגבול היה קבוע, ולכן כל השורות היו שוות.",
        "ru": "Граница внутреннего цикла зависит от номера строки, поэтому в каждой строке своё число звёздочек. В квадрате граница была постоянной, и все строки были одинаковые.",
        "en": "The limit of the inner loop depends on the row number, so each row has a different number of stars. In the square the limit was fixed, so all rows were the same."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "שני משולשים: עולה ואז יורד",
        "ru": "Два треугольника: вверх, потом вниз",
        "en": "Two triangles: up, then down"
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
        "he": "משולש שווה שוקיים: רווחים ואז כוכביות",
        "ru": "Равнобедренный треугольник: пробелы, потом звёздочки",
        "en": "An isosceles triangle: spaces, then stars"
      },
      "text": {
        "he": "רוצים 1, 3, 5, 7 כוכביות, כל שורה ממורכזת. מתחילים מריבוע 7 על 7, ואז מוחקים כוכביות מצד שמאל ומחליפים אותן ברווחים.\nבתוך ה־`for` של `i` יש עכשיו שתי לולאות: `j` מדפיסה רווחים, `k` מדפיסה כוכביות.\nעם 4 שורות: רווחים `4 − i` (3, 2, 1, 0), כוכביות `2 × i − 1` (1, 3, 5, 7). עם 6 שורות הרווחים הם `6 − i`.",
        "ru": "Нужно 1, 3, 5, 7 звёздочек, каждая строка по центру. Начинаем с квадрата 7 на 7, потом слева убираем звёздочки и ставим вместо них пробелы.\nВнутри for по i теперь два цикла: j печатает пробелы, k печатает звёздочки.\nПри 4 строках: пробелов 4 − i (3, 2, 1, 0), звёздочек 2 × i − 1 (1, 3, 5, 7). При 6 строках пробелов 6 − i.",
        "en": "We want 1, 3, 5, 7 stars, each row centred. Start from a 7 by 7 square, then remove stars on the left and put spaces instead.\nInside the for of i there are now two loops: j prints spaces, k prints stars.\nWith 4 rows: spaces 4 − i (3, 2, 1, 0), stars 2 × i − 1 (1, 3, 5, 7). With 6 rows the spaces are 6 − i."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int n = sc.nextInt();",
        "for (int i = 1; i <= n; i++) {",
        "    for (int j = 1; j <= n - i; j++) {",
        "        System.out.print(\" \");",
        "    }",
        "    for (int k = 1; k <= 2 * i - 1; k++) {",
        "        System.out.print(\"*\");",
        "    }",
        "    System.out.println();",
        "}",
        "",
        "// n = 4:",
        "   *",
        "  ***",
        " *****",
        "*******"
      ],
      "why": {
        "he": "איך מוצאים את `2 × i − 1`: מחפשים קשר בין מספר השורה למספר הכוכביות. 1→1, 2→3, 3→5, 4→7: כל פעם כפול 2 פחות 1. בלי הרווחים הכוכביות היו מתחילות כולן מהקצה, ויוצא משולש ישר זווית.",
        "ru": "Как найти 2 × i − 1: ищем связь между номером строки и числом звёздочек. 1→1, 2→3, 3→5, 4→7: каждый раз умножить на 2 и вычесть 1. Без пробелов все звёздочки начинались бы с края, и вышел бы прямоугольный треугольник.",
        "en": "How to find 2 × i − 1: look for the link between the row number and the number of stars. 1→1, 2→3, 3→5, 4→7: each time times 2 minus 1. Without the spaces all stars would start at the edge and you would get a right triangle."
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
    },
    {
      "kind": "board",
      "title": {
        "he": "עוד ממחלקת `Math`: מקסימום, עיגול, פאי ופיתגורס",
        "ru": "Ещё из Math: максимум, округление, пи и Пифагор",
        "en": "More from Math: max, rounding, pi and Pythagoras"
      },
      "text": {
        "he": "`Math.max(a, b)` ו־`Math.min(a, b)` מחזירים את הגדול ואת הקטן, בלי `if`. לשלושה מספרים מרכיבים: `Math.max(Math.max(a, b), c)`.\n`Math.PI` הוא פאי, מודפס עם 15 ספרות אחרי הנקודה.\nעיגול: `Math.round` לשלם הקרוב, `Math.ceil` כלפי מעלה, `Math.floor` כלפי מטה. `round` מחזיר `long`, ולכן כדי לשמור ב־`int` כותבים `(int) Math.round(x)`.\nמשפט פיתגורס: היתר `c` במשולש ישר זווית עם ניצבים `a` ו־`b` הוא `Math.sqrt(a * a + b * b)`.",
        "ru": "Math.max(a, b) и Math.min(a, b) возвращают большее и меньшее, без if. Для трёх чисел вкладываем: Math.max(Math.max(a, b), c).\nMath.PI это число пи, печатается с 15 цифрами после точки.\nОкругление: Math.round до ближайшего целого, Math.ceil вверх, Math.floor вниз. round возвращает long, поэтому чтобы сохранить в int, пишем (int) Math.round(x).\nТеорема Пифагора: гипотенуза c прямоугольного треугольника с катетами a и b равна Math.sqrt(a * a + b * b).",
        "en": "Math.max(a, b) and Math.min(a, b) return the bigger and the smaller, with no if. For three numbers nest them: Math.max(Math.max(a, b), c).\nMath.PI is pi, printed with 15 digits after the point.\nRounding: Math.round to the nearest whole number, Math.ceil up, Math.floor down. round returns a long, so to keep it in an int write (int) Math.round(x).\nPythagoras: the hypotenuse c of a right triangle with legs a and b is Math.sqrt(a * a + b * b)."
      },
      "math": [
        "System.out.println(Math.max(11, 16));             // 16",
        "System.out.println(Math.min(11, 16));             // 11",
        "System.out.println(Math.max(Math.max(4, 9), 7));  // 9",
        "System.out.println(Math.PI);    // 3.141592653589793",
        "System.out.println(Math.round(3.5));  // 4",
        "System.out.println(Math.ceil(3.1));   // 4.0",
        "System.out.println(Math.floor(3.9));  // 3.0",
        "int r = (int) Math.round(2.6);        // 3",
        "",
        "Scanner sc = new Scanner(System.in);",
        "System.out.println(\"Enter two legs:\");",
        "int a = sc.nextInt();",
        "int b = sc.nextInt();",
        "double c = Math.sqrt(a * a + b * b);",
        "System.out.println(\"c = \" + c);",
        "// 6 8  ->  c = 10.0"
      ],
      "why": {
        "he": "`a * a` במקום `Math.pow(a, 2)` כתוב קצר יותר ונותן אותו דבר. `ceil` ו־`floor` מחזירים `double`, ולכן מודפס `4.0` ולא `4`. בפיתגורס בדוגמה מהשיעור הניצבים `6` ו־`8`, והיתר `10.0`.",
        "ru": "a * a вместо Math.pow(a, 2) короче и даёт то же самое. ceil и floor возвращают double, поэтому печатается 4.0, а не 4. В примере с урока катеты 6 и 8, гипотенуза 10.0.",
        "en": "a * a instead of Math.pow(a, 2) is shorter and gives the same. ceil and floor return a double, so 4.0 is printed, not 4. In the example from the lesson the legs are 6 and 8 and the hypotenuse is 10.0."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מספר אקראי: `Random`",
        "ru": "Случайное число: Random",
        "en": "A random number: Random"
      },
      "text": {
        "he": "`Random` עובד כמו `Scanner`: מייבאים `java.util.Random` ויוצרים אובייקט `Random rnd = new Random();`.\n`rnd.nextInt(n)` נותן מספר שלם אקראי מ־`0` עד `n − 1`. את `n` עצמו הוא לא נותן.\nכדי שהטווח לא יתחיל מ־0 מוסיפים: `1 + rnd.nextInt(6)` זו קובייה, 1 עד 6. `100 + rnd.nextInt(900)` נותן מספר תלת־ספרתי, 100 עד 999.\nמספרים אקראיים לא צריכים הוראה למשתמש, כי המשתמש לא מקליד אותם.",
        "ru": "Random работает как Scanner: импортируем java.util.Random и создаём объект Random rnd = new Random();.\nrnd.nextInt(n) даёт случайное целое от 0 до n − 1. Само n он не даёт.\nЧтобы диапазон начинался не с 0, прибавляем: 1 + rnd.nextInt(6) это кубик, от 1 до 6. 100 + rnd.nextInt(900) даёт трёхзначное число, от 100 до 999.\nДля случайных чисел не нужна подсказка пользователю: он их не вводит.",
        "en": "Random works like Scanner: import java.util.Random and create an object Random rnd = new Random();.\nrnd.nextInt(n) gives a random whole number from 0 to n − 1. It never gives n itself.\nSo the range does not start at 0, add to it: 1 + rnd.nextInt(6) is a dice, 1 to 6. 100 + rnd.nextInt(900) gives a three-digit number, 100 to 999.\nRandom numbers need no message for the user, because the user does not type them."
      },
      "math": [
        "import java.util.Random;",
        "",
        "Random rnd = new Random();",
        "int a = rnd.nextInt(100);",
        "int b = 1 + rnd.nextInt(100);",
        "int dice = 1 + rnd.nextInt(6);",
        "int x = 100 + rnd.nextInt(900);",
        "// a: 0..99   b: 1..100   dice: 1..6   x: 100..999"
      ],
      "why": {
        "he": "למה זה שימושי: בודקים תוכנית על הרבה מספרים בלי להקליד אותם כל פעם. איך בוחרים את הגבולות: `a + rnd.nextInt(k)` נותן מ־`a` עד `a + k − 1`. לכן ל־100 עד 999 צריך `k = 900`. יש גם גרסה חדשה `nextInt(a, b)`, אבל בקורס משתמשים בצורה עם החיבור.",
        "ru": "Зачем это: проверяем программу на многих числах, не вводя их каждый раз. Как выбрать границы: a + rnd.nextInt(k) даёт от a до a + k − 1. Поэтому для 100..999 нужно k = 900. Есть и новая форма nextInt(a, b), но в курсе пишем через сложение.",
        "en": "Why it is useful: you test a program on many numbers without typing them each time. How to choose the limits: a + rnd.nextInt(k) gives a to a + k − 1. So for 100 to 999 you need k = 900. There is also a newer form nextInt(a, b), but in the course we use the form with the addition."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: סכום ספרות האחדות, העשרות והמאות",
        "ru": "Задача: суммы единиц, десятков и сотен",
        "en": "Exercise: sums of the units, tens and hundreds digits"
      },
      "text": {
        "he": "מגרילים הרבה מספרים תלת־ספרתיים. מכל מספר לוקחים כל ספרה ומוסיפים אותה לסכום שלה. בסוף מדפיסים שלושה סכומים.\n`x % 10` נותן את ספרת האחדות (`183 % 10 = 3`). `x /= 10` מוחק את הספרה הימנית (`183` נהיה `18`). שוב `% 10` נותן את העשרות, ואחרי עוד `/= 10` נשארת ספרת המאות.\nאת המספרים כדאי גם להדפיס, כדי לבדוק את הסכומים ביד.",
        "ru": "Разыгрываем много трёхзначных чисел. Из каждого числа берём каждую цифру и прибавляем к её сумме. В конце печатаем три суммы.\nx % 10 даёт цифру единиц (183 % 10 = 3). x /= 10 убирает правую цифру (183 становится 18). Снова % 10 даёт десятки, а после ещё одного /= 10 остаётся цифра сотен.\nСами числа тоже стоит печатать, чтобы проверить суммы руками.",
        "en": "Draw many random three-digit numbers. From each number take each digit and add it to its own sum. At the end print three sums.\nx % 10 gives the units digit (183 % 10 = 3). x /= 10 removes the right digit (183 becomes 18). Again % 10 gives the tens, and after one more /= 10 the hundreds digit is left.\nIt is worth printing the numbers too, to check the sums by hand."
      },
      "math": [
        "Random rnd = new Random();",
        "int units = 0, tens = 0, hundreds = 0;",
        "for (int i = 1; i <= 10; i++) {",
        "    int x = 100 + rnd.nextInt(900);",
        "    System.out.print(x + \" \");",
        "    units += x % 10;",
        "    x /= 10;",
        "    tens += x % 10;",
        "    x /= 10;",
        "    hundreds += x;",
        "}",
        "System.out.println();",
        "System.out.println(\"units: \" + units);",
        "System.out.println(\"tens: \" + tens);",
        "System.out.println(\"hundreds: \" + hundreds);"
      ],
      "why": {
        "he": "המספרים לא נשמרים בשום מקום: כל מספר מוגרל, מפורק ונעלם בסיבוב הבא. לכן אם רוצים לבדוק, חייבים להדפיס אותו. אחרי שני חילוקים ב־10 נשארת ספרה אחת, ולכן למאות כבר לא צריך `% 10`.",
        "ru": "Числа нигде не хранятся: каждое число разыгрывается, разбирается и пропадает на следующем круге. Поэтому для проверки его надо напечатать. После двух делений на 10 остаётся одна цифра, поэтому для сотен % 10 уже не нужен.",
        "en": "The numbers are not stored anywhere: each one is drawn, taken apart and gone in the next round. So to check, you must print it. After two divisions by 10 one digit is left, so the hundreds need no % 10."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מערך חד־ממדי: הרבה ערכים במשתנה אחד",
        "ru": "Одномерный массив: много значений в одной переменной",
        "en": "A one-dimensional array: many values in one variable"
      },
      "text": {
        "he": "עד עכשיו משתנה שמר ערך אחד. מערך שומר הרבה ערכים מאותו טיפוס, כמו שורה של תאים.\nהגדרה: `int[] arr = new int[5];` טיפוס, סוגריים מרובעים, שם, ואחרי `new` האורך. את האורך חייבים לתת מראש.\nגישה לתא: `arr[i]`. האינדקס מתחיל מ־`0` ונגמר ב־`arr.length − 1`. במערך של 5: אינדקסים 0 עד 4.\nממלאים ומדפיסים בלולאה: `for (int i = 0; i < arr.length; i++)`. את הערכים אפשר לקבל מ־`Scanner` או מ־`Random`.",
        "ru": "До сих пор переменная хранила одно значение. Массив хранит много значений одного типа, как ряд ячеек.\nОбъявление: int[] arr = new int[5]; тип, квадратные скобки, имя, а после new длина. Длину нужно дать заранее.\nДоступ к ячейке: arr[i]. Индекс начинается с 0 и кончается на arr.length − 1. В массиве из 5: индексы от 0 до 4.\nЗаполняем и печатаем в цикле: for (int i = 0; i < arr.length; i++). Значения можно взять из Scanner или из Random.",
        "en": "Until now a variable kept one value. An array keeps many values of the same type, like a row of cells.\nDeclaration: int[] arr = new int[5]; type, square brackets, name, and after new the length. The length must be given in advance.\nAccess to a cell: arr[i]. The index starts at 0 and ends at arr.length − 1. In an array of 5: indexes 0 to 4.\nFill and print in a loop: for (int i = 0; i < arr.length; i++). The values can come from Scanner or from Random."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int[] arr = new int[5];",
        "for (int i = 0; i < arr.length; i++) {",
        "    arr[i] = sc.nextInt();",
        "}",
        "for (int i = 0; i < arr.length; i++) {",
        "    System.out.print(arr[i] + \" \");",
        "}",
        "System.out.println();",
        "System.out.println(arr[0] + \" \" + arr[4]);",
        "",
        "// 7 2 9 4 1  ->",
        "// 7 2 9 4 1",
        "// 7 1"
      ],
      "why": {
        "he": "למה מ־0: כך הוגדר ב־`C++`, `C#`, `Java` ועוד. `arr[5]` במערך של 5 נותן שגיאה בזמן ריצה, כי אין תא כזה. אם האורך מוגרל, למשל `2 + rnd.nextInt(6)`, לא יודעים מראש כמה תאים יש, ולכן בלולאה כותבים `arr.length` ולא מספר.",
        "ru": "Почему с 0: так принято в C++, C#, Java и других. arr[5] в массиве из 5 даёт ошибку во время работы, такой ячейки нет. Если длина случайная, например 2 + rnd.nextInt(6), заранее не известно, сколько ячеек, поэтому в цикле пишем arr.length, а не число.",
        "en": "Why from 0: that is how C++, C#, Java and others define it. arr[5] in an array of 5 gives a runtime error, there is no such cell. If the length is random, for example 2 + rnd.nextInt(6), you do not know in advance how many cells there are, so the loop uses arr.length, not a number."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מערך ציונים: כמה מעל הממוצע",
        "ru": "Массив оценок: сколько выше среднего",
        "en": "An array of grades: how many are above average"
      },
      "text": {
        "he": "35 תלמידים, ציונים אקראיים `rnd.nextInt(101)`, כלומר 0 עד 100. לולאה ראשונה ממלאת את המערך, מדפיסה וסוכמת. אחריה מחשבים ממוצע `(double) sum / grades.length`.\nלולאה שנייה עוברת שוב על המערך וסופרת כמה ציונים גדולים מהממוצע.",
        "ru": "35 учеников, случайные оценки rnd.nextInt(101), то есть от 0 до 100. Первый цикл заполняет массив, печатает и суммирует. После него считаем среднее (double) sum / grades.length.\nВторой цикл снова проходит по массиву и считает, сколько оценок больше среднего.",
        "en": "35 students, random grades rnd.nextInt(101), that is 0 to 100. The first loop fills the array, prints and sums. After it compute the average (double) sum / grades.length.\nThe second loop goes over the array again and counts how many grades are bigger than the average."
      },
      "math": [
        "Random rnd = new Random();",
        "int[] grades = new int[35];",
        "int sum = 0;",
        "for (int i = 0; i < grades.length; i++) {",
        "    grades[i] = rnd.nextInt(101);",
        "    System.out.print(grades[i] + \" \");",
        "    sum += grades[i];",
        "}",
        "System.out.println();",
        "double avg = (double) sum / grades.length;",
        "System.out.println(\"avg = \" + avg);",
        "int count = 0;",
        "for (int i = 0; i < grades.length; i++) {",
        "    if (grades[i] > avg) {",
        "        count++;",
        "    }",
        "}",
        "System.out.println(\"above avg: \" + count);"
      ],
      "why": {
        "he": "זו הסיבה למערך: את הממוצע יודעים רק אחרי שראינו את כל הציונים. בלי לשמור אותם אי אפשר לחזור ולהשוות כל ציון לממוצע. `101` כי `nextInt` לא כולל את הגבול, וציון יכול להיות 100.",
        "ru": "Вот зачем массив: среднее известно только после того, как увидели все оценки. Не сохранив их, нельзя вернуться и сравнить каждую оценку со средним. 101, потому что nextInt не включает границу, а оценка может быть 100.",
        "en": "This is why we need an array: the average is known only after we saw all grades. Without keeping them you cannot go back and compare each grade with the average. 101 because nextInt does not include the limit, and a grade can be 100."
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
    },
    {
      "title": {
        "he": "`Random`",
        "ru": "Random",
        "en": "Random"
      },
      "text": {
        "he": "`a + rnd.nextInt(k)` נותן `a` עד `a + k − 1`.",
        "ru": "a + rnd.nextInt(k) даёт от a до a + k − 1.",
        "en": "a + rnd.nextInt(k) gives a to a + k − 1."
      }
    },
    {
      "title": {
        "he": "ספרות",
        "ru": "Цифры",
        "en": "Digits"
      },
      "text": {
        "he": "`x % 10` ספרה ימנית, `x /= 10` מוחק אותה.",
        "ru": "x % 10 правая цифра, x /= 10 убирает её.",
        "en": "x % 10 is the right digit, x /= 10 removes it."
      }
    },
    {
      "title": {
        "he": "מערך",
        "ru": "Массив",
        "en": "Array"
      },
      "text": {
        "he": "`new int[n]`, אינדקסים `0` עד `arr.length − 1`.",
        "ru": "new int[n], индексы от 0 до arr.length − 1.",
        "en": "new int[n], indexes 0 to arr.length − 1."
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
      },
      "rnd": {
        "he": "מספרים אקראיים וספרות",
        "ru": "Случайные числа и цифры",
        "en": "Random numbers and digits"
      },
      "arr": {
        "he": "מערכים",
        "ru": "Массивы",
        "en": "Arrays"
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
      },
      {
        "id": "t7",
        "group": "loops",
        "label": {
          "he": "כוכביות במשולש שווה שוקיים",
          "ru": "Звёздочки в равнобедренном",
          "en": "Stars in the isosceles triangle"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד `6`. כמה כוכביות יודפסו בסך הכול?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nfor (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= n - i; j++) {\n        System.out.print(\" \");\n    }\n    for (int k = 1; k <= 2 * i - 1; k++) {\n        System.out.print(\"*\");\n    }\n    System.out.println();\n}\n```",
          "ru": "Пользователь ввёл 6. Сколько звёздочек напечатается всего?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nfor (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= n - i; j++) {\n        System.out.print(\" \");\n    }\n    for (int k = 1; k <= 2 * i - 1; k++) {\n        System.out.print(\"*\");\n    }\n    System.out.println();\n}\n```",
          "en": "The user typed 6. How many stars are printed in total?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nfor (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= n - i; j++) {\n        System.out.print(\" \");\n    }\n    for (int k = 1; k <= 2 * i - 1; k++) {\n        System.out.print(\"*\");\n    }\n    System.out.println();\n}\n```"
        },
        "example": {
          "he": "עם `4`: `1 + 3 + 5 + 7 = 16` כוכביות.",
          "ru": "При 4: 1 + 3 + 5 + 7 = 16 звёздочек.",
          "en": "With 4: 1 + 3 + 5 + 7 = 16 stars."
        },
        "answer": {
          "value": "36"
        },
        "hints": [
          {
            "he": "בשורה `i` יש `2 × i − 1` כוכביות. הרווחים לא נספרים.",
            "ru": "В строке i стоит 2 × i − 1 звёздочек. Пробелы не считаем.",
            "en": "Row i has 2 × i − 1 stars. Spaces do not count."
          },
          {
            "he": "כתבו את מספר הכוכביות לכל שורה מ־1 עד 6 וחברו.",
            "ru": "Выпишите число звёздочек для строк от 1 до 6 и сложите.",
            "en": "Write the number of stars for rows 1 to 6 and add them."
          }
        ],
        "solution": [
          "1 + 3 + 5 + 7 + 9 + 11",
          "= 36",
          {
            "he": "תשובה: 36",
            "ru": "Ответ: 36",
            "en": "Answer: 36"
          }
        ]
      },
      {
        "id": "t8",
        "group": "loops",
        "label": {
          "he": "שורה בלוח הכפל",
          "ru": "Строка таблицы умножения",
          "en": "A row of the times table"
        },
        "kind": "number",
        "text": {
          "he": "מה סכום המספרים שמודפסים בשורה הרביעית?\n```\nfor (int i = 1; i <= 5; i++) {\n    for (int j = 1; j <= 5; j++) {\n        System.out.print(i * j + \" \");\n    }\n    System.out.println();\n}\n```",
          "ru": "Какова сумма чисел, напечатанных в четвёртой строке?\n```\nfor (int i = 1; i <= 5; i++) {\n    for (int j = 1; j <= 5; j++) {\n        System.out.print(i * j + \" \");\n    }\n    System.out.println();\n}\n```",
          "en": "What is the sum of the numbers printed in the fourth row?\n```\nfor (int i = 1; i <= 5; i++) {\n    for (int j = 1; j <= 5; j++) {\n        System.out.print(i * j + \" \");\n    }\n    System.out.println();\n}\n```"
        },
        "example": {
          "he": "בשורה השנייה: `2 4 6 8 10`, הסכום `30`.",
          "ru": "Во второй строке: 2 4 6 8 10, сумма 30.",
          "en": "In the second row: 2 4 6 8 10, the sum is 30."
        },
        "answer": {
          "value": "60"
        },
        "hints": [
          {
            "he": "בשורה הרביעית `i = 4`, ו־`j` רץ מ־1 עד 5.",
            "ru": "В четвёртой строке i = 4, а j идёт от 1 до 5.",
            "en": "In the fourth row i = 4 and j runs from 1 to 5."
          }
        ],
        "solution": [
          {
            "he": "שורה 4: `4 8 12 16 20`",
            "ru": "Строка 4: 4 8 12 16 20",
            "en": "Row 4: 4 8 12 16 20"
          },
          "4 + 8 + 12 + 16 + 20 = 60",
          {
            "he": "תשובה: 60",
            "ru": "Ответ: 60",
            "en": "Answer: 60"
          }
        ]
      },
      {
        "id": "t9",
        "group": "math",
        "label": {
          "he": "עיגול לשלושה כיוונים",
          "ru": "Округление тремя способами",
          "en": "Rounding three ways"
        },
        "kind": "number",
        "text": {
          "he": "מה יודפס?\n```\nSystem.out.println(Math.round(3.5) + Math.ceil(2.1) + Math.floor(2.9));\n```",
          "ru": "Что напечатается?\n```\nSystem.out.println(Math.round(3.5) + Math.ceil(2.1) + Math.floor(2.9));\n```",
          "en": "What is printed?\n```\nSystem.out.println(Math.round(3.5) + Math.ceil(2.1) + Math.floor(2.9));\n```"
        },
        "example": {
          "he": "`Math.round(2.5) + Math.ceil(1.2) + Math.floor(4.7)` נותן `3 + 2.0 + 4.0 = 9.0`.",
          "ru": "Math.round(2.5) + Math.ceil(1.2) + Math.floor(4.7) даёт 3 + 2.0 + 4.0 = 9.0.",
          "en": "Math.round(2.5) + Math.ceil(1.2) + Math.floor(4.7) gives 3 + 2.0 + 4.0 = 9.0."
        },
        "answer": {
          "value": "9"
        },
        "hints": [
          {
            "he": "`round` לקרוב, `ceil` למעלה, `floor` למטה.",
            "ru": "round к ближайшему, ceil вверх, floor вниз.",
            "en": "round to the nearest, ceil up, floor down."
          },
          {
            "he": "`ceil` ו־`floor` נותנים `double`, ולכן גם הסכום `double`.",
            "ru": "ceil и floor дают double, поэтому и сумма double.",
            "en": "ceil and floor give a double, so the sum is a double too."
          }
        ],
        "solution": [
          "Math.round(3.5) = 4",
          "Math.ceil(2.1) = 3.0",
          "Math.floor(2.9) = 2.0",
          "4 + 3.0 + 2.0 = 9.0",
          {
            "he": "תשובה: 9 (מודפס `9.0`)",
            "ru": "Ответ: 9 (печатается 9.0)",
            "en": "Answer: 9 (printed 9.0)"
          }
        ]
      },
      {
        "id": "t10",
        "group": "math",
        "label": {
          "he": "הגדול מבין שלושה",
          "ru": "Наибольшее из трёх",
          "en": "The biggest of three"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד בזה אחר זה `8`, `23`, `15`. מה יודפס?\n```\nScanner sc = new Scanner(System.in);\nint a = sc.nextInt();\nint b = sc.nextInt();\nint c = sc.nextInt();\nSystem.out.println(Math.max(Math.max(a, b), c));\n```",
          "ru": "Пользователь ввёл по очереди 8, 23, 15. Что напечатается?\n```\nScanner sc = new Scanner(System.in);\nint a = sc.nextInt();\nint b = sc.nextInt();\nint c = sc.nextInt();\nSystem.out.println(Math.max(Math.max(a, b), c));\n```",
          "en": "The user typed in turn 8, 23, 15. What is printed?\n```\nScanner sc = new Scanner(System.in);\nint a = sc.nextInt();\nint b = sc.nextInt();\nint c = sc.nextInt();\nSystem.out.println(Math.max(Math.max(a, b), c));\n```"
        },
        "example": {
          "he": "עם `4`, `9`, `7`: `Math.max(4, 9) = 9`, ואז `Math.max(9, 7) = 9`.",
          "ru": "С 4, 9, 7: Math.max(4, 9) = 9, потом Math.max(9, 7) = 9.",
          "en": "With 4, 9, 7: Math.max(4, 9) = 9, then Math.max(9, 7) = 9."
        },
        "answer": {
          "value": "23"
        },
        "hints": [
          {
            "he": "קודם ה־`max` הפנימי, ואז משווים את התוצאה ל־`c`.",
            "ru": "Сначала внутренний max, потом сравниваем результат с c.",
            "en": "First the inner max, then compare its result with c."
          }
        ],
        "solution": [
          "Math.max(8, 23) = 23",
          "Math.max(23, 15) = 23",
          {
            "he": "תשובה: 23",
            "ru": "Ответ: 23",
            "en": "Answer: 23"
          }
        ]
      },
      {
        "id": "t11",
        "group": "math",
        "label": {
          "he": "פיתגורס",
          "ru": "Пифагор",
          "en": "Pythagoras"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד `5` ואז `12`. מה הערך של `c` שיודפס?\n```\nScanner sc = new Scanner(System.in);\nSystem.out.println(\"Enter two legs:\");\nint a = sc.nextInt();\nint b = sc.nextInt();\ndouble c = Math.sqrt(a * a + b * b);\nSystem.out.println(\"c = \" + c);\n```",
          "ru": "Пользователь ввёл 5, потом 12. Какое значение c напечатается?\n```\nScanner sc = new Scanner(System.in);\nSystem.out.println(\"Enter two legs:\");\nint a = sc.nextInt();\nint b = sc.nextInt();\ndouble c = Math.sqrt(a * a + b * b);\nSystem.out.println(\"c = \" + c);\n```",
          "en": "The user typed 5, then 12. What value of c is printed?\n```\nScanner sc = new Scanner(System.in);\nSystem.out.println(\"Enter two legs:\");\nint a = sc.nextInt();\nint b = sc.nextInt();\ndouble c = Math.sqrt(a * a + b * b);\nSystem.out.println(\"c = \" + c);\n```"
        },
        "example": {
          "he": "ניצבים `6` ו־`8`: `36 + 64 = 100`, שורש `10.0`.",
          "ru": "Катеты 6 и 8: 36 + 64 = 100, корень 10.0.",
          "en": "Legs 6 and 8: 36 + 64 = 100, root 10.0."
        },
        "answer": {
          "value": "13"
        },
        "hints": [
          {
            "he": "קודם `a * a + b * b`, ואז שורש.",
            "ru": "Сначала a * a + b * b, потом корень.",
            "en": "First a * a + b * b, then the root."
          }
        ],
        "solution": [
          "5 × 5 + 12 × 12 = 25 + 144 = 169",
          "√169 = 13",
          {
            "he": "תשובה: 13 (מודפס `c = 13.0`)",
            "ru": "Ответ: 13 (печатается c = 13.0)",
            "en": "Answer: 13 (printed c = 13.0)"
          }
        ]
      },
      {
        "id": "t12",
        "group": "rnd",
        "label": {
          "he": "הגדול ביותר שיכול לצאת",
          "ru": "Самое большое возможное",
          "en": "The biggest that can come out"
        },
        "kind": "number",
        "text": {
          "he": "מה הערך הגדול ביותר ש־`x` יכול לקבל?\n```\nRandom rnd = new Random();\nint x = 100 + rnd.nextInt(900);\n```",
          "ru": "Какое самое большое значение может получить x?\n```\nRandom rnd = new Random();\nint x = 100 + rnd.nextInt(900);\n```",
          "en": "What is the biggest value x can get?\n```\nRandom rnd = new Random();\nint x = 100 + rnd.nextInt(900);\n```"
        },
        "example": {
          "he": "`1 + rnd.nextInt(6)`: הכי גדול `1 + 5 = 6`.",
          "ru": "1 + rnd.nextInt(6): самое большое 1 + 5 = 6.",
          "en": "1 + rnd.nextInt(6): the biggest is 1 + 5 = 6."
        },
        "answer": {
          "value": "999"
        },
        "hints": [
          {
            "he": "`nextInt(900)` לא נותן את 900 עצמו.",
            "ru": "nextInt(900) не даёт само 900.",
            "en": "nextInt(900) never gives 900 itself."
          }
        ],
        "solution": [
          {
            "he": "`rnd.nextInt(900)` נותן 0 עד 899",
            "ru": "rnd.nextInt(900) даёт от 0 до 899",
            "en": "rnd.nextInt(900) gives 0 to 899"
          },
          "100 + 899 = 999",
          {
            "he": "תשובה: 999",
            "ru": "Ответ: 999",
            "en": "Answer: 999"
          }
        ]
      },
      {
        "id": "t13",
        "group": "rnd",
        "label": {
          "he": "סכום ספרות המאות",
          "ru": "Сумма сотен",
          "en": "The sum of the hundreds"
        },
        "kind": "number",
        "text": {
          "he": "זה התרגיל מהשיעור, אבל המספרים מוקלדים ולא מוגרלים. המשתמש הקליד בזה אחר זה `183`, `452`, `907`. מה יודפס בשורה האחרונה (`hundreds`)?\n```\nScanner sc = new Scanner(System.in);\nint units = 0, tens = 0, hundreds = 0;\nfor (int i = 1; i <= 3; i++) {\n    int x = sc.nextInt();\n    units += x % 10;\n    x /= 10;\n    tens += x % 10;\n    x /= 10;\n    hundreds += x;\n}\nSystem.out.println(\"units: \" + units);\nSystem.out.println(\"tens: \" + tens);\nSystem.out.println(\"hundreds: \" + hundreds);\n```",
          "ru": "Это задача с урока, но числа вводятся, а не разыгрываются. Пользователь ввёл по очереди 183, 452, 907. Что напечатается в последней строке (hundreds)?\n```\nScanner sc = new Scanner(System.in);\nint units = 0, tens = 0, hundreds = 0;\nfor (int i = 1; i <= 3; i++) {\n    int x = sc.nextInt();\n    units += x % 10;\n    x /= 10;\n    tens += x % 10;\n    x /= 10;\n    hundreds += x;\n}\nSystem.out.println(\"units: \" + units);\nSystem.out.println(\"tens: \" + tens);\nSystem.out.println(\"hundreds: \" + hundreds);\n```",
          "en": "This is the exercise from the lesson, but the numbers are typed, not random. The user typed in turn 183, 452, 907. What is printed in the last line (hundreds)?\n```\nScanner sc = new Scanner(System.in);\nint units = 0, tens = 0, hundreds = 0;\nfor (int i = 1; i <= 3; i++) {\n    int x = sc.nextInt();\n    units += x % 10;\n    x /= 10;\n    tens += x % 10;\n    x /= 10;\n    hundreds += x;\n}\nSystem.out.println(\"units: \" + units);\nSystem.out.println(\"tens: \" + tens);\nSystem.out.println(\"hundreds: \" + hundreds);\n```"
        },
        "example": {
          "he": "עם `215`, `640`, `333`: אחדות `8`, עשרות `8`, מאות `2 + 6 + 3 = 11`.",
          "ru": "С 215, 640, 333: единицы 8, десятки 8, сотни 2 + 6 + 3 = 11.",
          "en": "With 215, 640, 333: units 8, tens 8, hundreds 2 + 6 + 3 = 11."
        },
        "answer": {
          "value": "14"
        },
        "hints": [
          {
            "he": "אחרי שני `x /= 10` נשארת ספרת המאות.",
            "ru": "После двух x /= 10 остаётся цифра сотен.",
            "en": "After two x /= 10 the hundreds digit is left."
          },
          {
            "he": "ספרות המאות: 1, 4, 9.",
            "ru": "Цифры сотен: 1, 4, 9.",
            "en": "The hundreds digits: 1, 4, 9."
          }
        ],
        "solution": [
          "183 / 10 / 10 = 1",
          "452 / 10 / 10 = 4",
          "907 / 10 / 10 = 9",
          "1 + 4 + 9 = 14",
          {
            "he": "(האחדות `12`, העשרות `13`) תשובה: 14",
            "ru": "(единицы 12, десятки 13) Ответ: 14",
            "en": "(units 12, tens 13) Answer: 14"
          }
        ]
      },
      {
        "id": "t14",
        "group": "arr",
        "label": {
          "he": "תא אחרון במערך",
          "ru": "Последняя ячейка массива",
          "en": "The last cell of the array"
        },
        "kind": "number",
        "text": {
          "he": "מה יודפס?\n```\nint[] arr = new int[5];\nfor (int i = 0; i < arr.length; i++) {\n    arr[i] = i * 3;\n}\nSystem.out.println(arr[4]);\n```",
          "ru": "Что напечатается?\n```\nint[] arr = new int[5];\nfor (int i = 0; i < arr.length; i++) {\n    arr[i] = i * 3;\n}\nSystem.out.println(arr[4]);\n```",
          "en": "What is printed?\n```\nint[] arr = new int[5];\nfor (int i = 0; i < arr.length; i++) {\n    arr[i] = i * 3;\n}\nSystem.out.println(arr[4]);\n```"
        },
        "example": {
          "he": "אם כותבים `arr[i] = i + 10` ומדפיסים `arr[2]`, יוצא `12`.",
          "ru": "Если написать arr[i] = i + 10 и напечатать arr[2], выйдет 12.",
          "en": "If you write arr[i] = i + 10 and print arr[2], you get 12."
        },
        "answer": {
          "value": "12"
        },
        "hints": [
          {
            "he": "במערך של 5 התא האחרון הוא `arr[4]`.",
            "ru": "В массиве из 5 последняя ячейка arr[4].",
            "en": "In an array of 5 the last cell is arr[4]."
          },
          {
            "he": "בכל תא נכנס האינדקס שלו כפול 3.",
            "ru": "В каждую ячейку попадает её индекс × 3.",
            "en": "Each cell gets its index times 3."
          }
        ],
        "solution": [
          {
            "he": "המערך: `0 3 6 9 12`",
            "ru": "Массив: 0 3 6 9 12",
            "en": "The array: 0 3 6 9 12"
          },
          "arr[4] = 4 × 3 = 12",
          {
            "he": "תשובה: 12",
            "ru": "Ответ: 12",
            "en": "Answer: 12"
          }
        ]
      },
      {
        "id": "t15",
        "group": "arr",
        "label": {
          "he": "כמה מעל הממוצע",
          "ru": "Сколько выше среднего",
          "en": "How many above average"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד `6` ואז `70 85 90 60 100 75`. מה המספר בשורה `above avg`?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] grades = new int[n];\nint sum = 0;\nfor (int i = 0; i < grades.length; i++) {\n    grades[i] = sc.nextInt();\n    sum += grades[i];\n}\ndouble avg = (double) sum / grades.length;\nSystem.out.println(\"avg = \" + avg);\nint count = 0;\nfor (int i = 0; i < grades.length; i++) {\n    if (grades[i] > avg) {\n        count++;\n    }\n}\nSystem.out.println(\"above avg: \" + count);\n```",
          "ru": "Пользователь ввёл 6, потом 70 85 90 60 100 75. Какое число в строке above avg?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] grades = new int[n];\nint sum = 0;\nfor (int i = 0; i < grades.length; i++) {\n    grades[i] = sc.nextInt();\n    sum += grades[i];\n}\ndouble avg = (double) sum / grades.length;\nSystem.out.println(\"avg = \" + avg);\nint count = 0;\nfor (int i = 0; i < grades.length; i++) {\n    if (grades[i] > avg) {\n        count++;\n    }\n}\nSystem.out.println(\"above avg: \" + count);\n```",
          "en": "The user typed 6, then 70 85 90 60 100 75. What is the number in the above avg line?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] grades = new int[n];\nint sum = 0;\nfor (int i = 0; i < grades.length; i++) {\n    grades[i] = sc.nextInt();\n    sum += grades[i];\n}\ndouble avg = (double) sum / grades.length;\nSystem.out.println(\"avg = \" + avg);\nint count = 0;\nfor (int i = 0; i < grades.length; i++) {\n    if (grades[i] > avg) {\n        count++;\n    }\n}\nSystem.out.println(\"above avg: \" + count);\n```"
        },
        "example": {
          "he": "`4` ואז `50 60 90 100`: ממוצע `75.0`, מעליו `90` ו־`100`, כלומר `2`.",
          "ru": "4, потом 50 60 90 100: среднее 75.0, выше него 90 и 100, то есть 2.",
          "en": "4, then 50 60 90 100: average 75.0, above it 90 and 100, so 2."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "קודם חשבו את הממוצע.",
            "ru": "Сначала посчитайте среднее.",
            "en": "First compute the average."
          },
          {
            "he": "`>` חזק: ציון ששווה לממוצע לא נספר.",
            "ru": "> строгое: оценка, равная среднему, не считается.",
            "en": "> is strict: a grade equal to the average is not counted."
          }
        ],
        "solution": [
          "70 + 85 + 90 + 60 + 100 + 75 = 480",
          "480 / 6 = 80.0",
          {
            "he": "מעל 80: `85`, `90`, `100`",
            "ru": "Выше 80: 85, 90, 100",
            "en": "Above 80: 85, 90, 100"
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
      },
      {
        "id": "a3",
        "level": 2,
        "label": {
          "he": "תא שלא קיים",
          "ru": "Ячейки нет",
          "en": "A cell that does not exist"
        },
        "kind": "choice",
        "text": {
          "he": "מה יקרה כשמריצים?\n```\nint[] arr = new int[4];\narr[4] = 1;\nSystem.out.println(arr[4]);\n```",
          "ru": "Что будет при запуске?\n```\nint[] arr = new int[4];\narr[4] = 1;\nSystem.out.println(arr[4]);\n```",
          "en": "What happens when it runs?\n```\nint[] arr = new int[4];\narr[4] = 1;\nSystem.out.println(arr[4]);\n```"
        },
        "options": [
          {
            "he": "מודפס `1`",
            "ru": "Печатается 1",
            "en": "It prints 1"
          },
          {
            "he": "מודפס `0`",
            "ru": "Печатается 0",
            "en": "It prints 0"
          },
          {
            "he": "שגיאה בזמן ריצה",
            "ru": "Ошибка во время работы",
            "en": "A runtime error"
          }
        ],
        "example": {
          "he": "במערך `new int[3]` התא האחרון הוא `arr[2]`, ו־`arr[3]` נותן שגיאה.",
          "ru": "В массиве new int[3] последняя ячейка arr[2], а arr[3] даёт ошибку.",
          "en": "In an array new int[3] the last cell is arr[2], and arr[3] gives an error."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "כמה תאים יש במערך, ומה האינדקס האחרון?",
            "ru": "Сколько ячеек в массиве и какой последний индекс?",
            "en": "How many cells are in the array, and what is the last index?"
          }
        ],
        "solution": [
          {
            "he": "`new int[4]`: אינדקסים 0 עד 3",
            "ru": "new int[4]: индексы от 0 до 3",
            "en": "new int[4]: indexes 0 to 3"
          },
          {
            "he": "`arr[4]` לא קיים: שגיאה בזמן ריצה",
            "ru": "arr[4] не существует: ошибка во время работы",
            "en": "arr[4] does not exist: a runtime error"
          },
          {
            "he": "תשובה: שגיאה",
            "ru": "Ответ: ошибка",
            "en": "Answer: an error"
          }
        ]
      }
    ]
  }
};
