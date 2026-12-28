/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Built from the class presentation QA.pdf/QA.pptx (slides 1-8). Every ticket price and PASS/FAIL line was checked by compiling and running the Java code. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["ai-2026-12-28"] = {
  "id": "ai-2026-12-28",
  "subject": "ai",
  "date": "2026-12-28",
  "title": {
    "he": "בדיקות איכות: מקרי קצה ובדיקות יחידה עם `AI`",
    "ru": "Контроль качества: крайние случаи и юнит-тесты с ИИ",
    "en": "Quality assurance: edge cases and unit tests with AI"
  },
  "summary": {
    "he": "מצגת `QA`: `Happy Path`, מקרי קצה (ערכי גבול וקלט לא תקין) ובדיקות יחידה (`Expected` מול `Actual`, `PASS`/`FAIL`). פרומפט לבדיקת `calcShipping` עם 6 מקרי בדיקה, ותרגיל `CinemaTicket`: 8 בדיקות אוטומטיות שמוצאות 2 באגים בגבולות (גיל 12 וגיל מעל 120).",
    "ru": "Презентация QA: Happy Path, крайние случаи (граничные значения и неверный ввод) и юнит-тесты (Expected против Actual, PASS/FAIL). Промпт для проверки calcShipping с 6 тестовыми случаями и упражнение CinemaTicket: 8 автотестов, которые находят 2 бага на границах (возраст 12 и возраст больше 120).",
    "en": "The QA presentation: Happy Path, edge cases (boundary values and invalid input) and unit tests (Expected vs Actual, PASS/FAIL). A prompt to test calcShipping with 6 test cases, and the CinemaTicket exercise: 8 automatic tests that find 2 boundary bugs (age 12 and age above 120)."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "מה זה `QA`",
        "ru": "Что такое QA",
        "en": "What QA is"
      },
      "text": {
        "he": "`Quality Assurance` היא הבטחת איכות: בודקים שהתוכנה עושה מה שהיא אמורה, גם כשמכניסים לה דברים מוזרים. הנושא של המצגת: בדיקות איכות, מקרי קצה (`Edge Cases`) ובדיקות יחידה (`Unit Testing`) עם `AI`, כדי לכתוב בדיקות אמינות מהר יותר.",
        "ru": "Quality Assurance это контроль качества: проверяем, что программа делает то, что должна, даже когда ей дают странные данные. Тема презентации: проверки качества, крайние случаи (Edge Cases) и юнит-тесты (Unit Testing) с ИИ, чтобы писать надёжные тесты быстрее.",
        "en": "Quality Assurance means making sure the software does what it should, even when it gets odd input. The presentation topic: quality checks, edge cases and unit testing with AI, to write reliable tests faster."
      },
      "why": {
        "he": "למה עם `AI`? לחשוב על כל המקרים ולכתוב את כל קוד הבדיקה לוקח הרבה זמן. ה־`AI` מציע מקרים ומייצר את הבדיקות מהר. אבל אנחנו מריצים ובודקים שהמקרים והתוצאות הצפויות נכונים.",
        "ru": "Почему с ИИ? Придумать все случаи и написать весь код проверки долго. ИИ быстро предлагает случаи и пишет тесты. Но запускаем и проверяем, что случаи и ожидаемые результаты верны, мы сами.",
        "en": "Why with AI? Thinking of every case and writing all the test code takes a long time. The AI suggests cases and writes the tests fast. But we run them and check that the cases and expected results are right."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "מה יכול לשבור מתודה של הנחה",
        "ru": "Что может сломать метод скидки",
        "en": "What can break a discount method"
      },
      "text": {
        "he": "השאלה מהשקף: כתבתם מתודה שמקבלת מחיר מוצר ואחוז הנחה ומחזירה את המחיר הסופי. אילו קלטים עלולים לשבור אותה או להחזיר תוצאה לא הגיונית?\nהתשובות מהשקף:\n• הנחה 0%\n• הנחה 100%\n• מחיר במינוס\n• הנחה של מעל 100%, שתחזיר מחיר שלילי\n• מחיר 0",
        "ru": "Вопрос со слайда: вы написали метод, который получает цену товара и процент скидки и возвращает итоговую цену. Какой ввод может его сломать или дать нелогичный результат?\nОтветы со слайда:\n• скидка 0%\n• скидка 100%\n• цена с минусом\n• скидка больше 100%, которая даст отрицательную цену\n• цена 0",
        "en": "The question on the slide: you wrote a method that takes a product price and a discount percent and returns the final price. Which inputs could break it or return a result that makes no sense?\nThe answers on the slide:\n• 0% discount\n• 100% discount\n• a negative price\n• a discount above 100%, which returns a negative price\n• price 0"
      },
      "why": {
        "he": "למשל מחיר 100 והנחה 150%: `100 − 150 = −50`. החנות \"משלמת\" ללקוח. מחיר 100 והנחה 100% נותן 0: זה חוקי? צריך להחליט. מקרים כאלה רוב האנשים לא בודקים, ושם מתחבאים הבאגים.",
        "ru": "Например, цена 100 и скидка 150%: 100 − 150 = −50. Магазин «платит» покупателю. Цена 100 и скидка 100% дают 0: это разрешено? Надо решить. Такие случаи большинство не проверяет, и там прячутся баги.",
        "en": "For example price 100 and a 150% discount: 100 − 150 = −50. The shop \"pays\" the customer. Price 100 with 100% off gives 0: is that allowed? You must decide. Most people do not test such cases, and that is where bugs hide."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "מושגי יסוד: `Happy Path`, מקרי קצה, בדיקת יחידה",
        "ru": "Основные понятия: Happy Path, крайние случаи, юнит-тест",
        "en": "Basic terms: Happy Path, edge cases, unit test"
      },
      "text": {
        "he": "• `Happy Path`: הבדיקה הבסיסית שכל סטודנט עושה. מזינים קלט רגיל ותקין (למשל מחיר 100 והנחה 20%) ורואים שיוצא 80.\n• `Edge Cases` (מקרי קצה, ערכי גבול): קלטים בקצוות של הטווח החוקי (0, 100) או מחוץ לו (מספרים שליליים, חריגה מהמקסימום). רוב הבאגים בתעשייה מסתתרים כאן.\n• `Unit Testing` (בדיקות יחידה): קטע קוד נפרד שבודק מתודה אחת באופן אוטומטי. מזינים קלט, משווים את מה שהתקבל למה שצפוי (`Expected` מול `Actual`) ומדפיסים `PASS` או `FAIL`.",
        "ru": "• Happy Path: базовая проверка, которую делает каждый студент. Вводим обычные правильные данные (например, цена 100 и скидка 20%) и видим, что выходит 80.\n• Edge Cases (крайние случаи, граничные значения): ввод на краях допустимого диапазона (0, 100) или за ним (отрицательные числа, больше максимума). Большинство багов в индустрии прячется здесь.\n• Unit Testing (юнит-тесты): отдельный кусок кода, который автоматически проверяет один метод. Даём ввод, сравниваем полученное с ожидаемым (Expected против Actual) и печатаем PASS или FAIL.",
        "en": "• Happy Path: the basic check every student does. Enter a normal valid input (for example price 100 and 20% off) and see that 80 comes out.\n• Edge Cases (boundary values): inputs at the edges of the valid range (0, 100) or outside it (negative numbers, above the maximum). Most bugs in the industry hide here.\n• Unit Testing: a separate piece of code that checks one method automatically. Give an input, compare what came out with what was expected (Expected vs Actual) and print PASS or FAIL."
      },
      "why": {
        "he": "למה בדיקה אוטומטית ולא ידנית? בדיקה ידנית עושים פעם אחת ושוכחים. בדיקה בקוד מריצים שוב אחרי כל תיקון, ורואים מיד אם משהו שעבד קודם נשבר.",
        "ru": "Почему автоматическая проверка, а не ручная? Ручную делают один раз и забывают. Проверку в коде запускают снова после каждого исправления и сразу видят, не сломалось ли то, что работало раньше.",
        "en": "Why an automatic test and not a manual one? A manual check is done once and forgotten. A test in code is run again after every fix, and you see at once if something that worked before broke."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הפרומפט: 6 מקרי בדיקה ל־`calcShipping`",
        "ru": "Промпт: 6 тестов для calcShipping",
        "en": "The prompt: 6 test cases for calcShipping"
      },
      "text": {
        "he": "הפרומפט מהשקף. הוא בנוי כמו שלמדנו: תפקיד, המתודה, הכללים, מה לבקש ובאילו מגבלות:",
        "ru": "Промпт со слайда. Он построен, как мы учили: роль, метод, правила, что попросить и с какими ограничениями:",
        "en": "The prompt from the slide. It is built the way we learned: role, the method, the rules, what to ask and with which limits:"
      },
      "math": [
        "אתה מהנדס בדיקות תוכנה (QA) ב-Java.",
        "יש לי מתודה ב-Java: public static double calcShipping(double orderAmount)",
        "הכללים:",
        "הזמנה מתחת ל-200 ש\"ח עולה 30 ש\"ח משלוח; הזמנה מ-200 ש\"ח ומעלה - משלוח חינם (0).",
        "הצע 6 מקרי בדיקה (Test Cases) הכוללים Happy Path, ערכי גבול (Boundary) וקלטים לא תקינים.",
        "כתוב מתודת main בסיסית ב-Java (רק תנאים if/else והדפסות, ללא ספריות חיצוניות)",
        "שמריצה את כל 6 הבדיקות ומדפיסה PASS או FAIL לכל בדיקה."
      ],
      "why": {
        "he": "למה \"רק תנאים `if/else` והדפסות, ללא ספריות חיצוניות\"? בלי המגבלה ה־`AI` כותב בדיקות עם ספריות בדיקה מקצועיות שלא למדנו. ככה מקבלים `main` רגיל שאפשר להריץ ולהבין.",
        "ru": "Зачем «только условия if/else и печать, без внешних библиотек»? Без этого ограничения ИИ пишет тесты на профессиональных библиотеках, которых мы не учили. Так получаем обычный main, который можно запустить и понять.",
        "en": "Why \"only if/else conditions and prints, no external libraries\"? Without that limit the AI writes tests with professional testing libraries we have not learned. This way you get a plain main you can run and understand."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "התשובה: 6 מקרי בדיקה",
        "ru": "Ответ: 6 тестовых случаев",
        "en": "The answer: 6 test cases"
      },
      "text": {
        "he": "טבלת המקרים מהשקף. הנחת עבודה לגבי קלט לא תקין: המתודה מחזירה `-1` עבור סכום שלילי או `NaN` (ערך שאינו מספר). זו מדיניות שצריך להגדיר בעצמנו, כי היא לא מופיעה בדרישה המקורית.",
        "ru": "Таблица случаев со слайда. Рабочее допущение про неверный ввод: метод возвращает -1 для отрицательной суммы или NaN (значение, которое не число). Это правило надо задать самим, потому что в исходном требовании его нет.",
        "en": "The case table from the slide. A working assumption for invalid input: the method returns -1 for a negative amount or NaN (a value that is not a number). This is a policy we have to set ourselves, because it is not in the original requirement."
      },
      "math": [
        "TC   | type          | input  | expected | why",
        "TC01 | Happy Path    | 100    | 30       | below 200",
        "TC02 | Happy Path    | 250    | 0        | above 200",
        "TC03 | Boundary      | 199.99 | 30       | just below the boundary",
        "TC04 | Boundary      | 200    | 0        | exactly on the boundary",
        "TC05 | Invalid Input | -50    | -1       | negative amount",
        "TC06 | Invalid Input | NaN    | -1       | not a valid number"
      ],
      "why": {
        "he": "למה גם 199.99 וגם 200? הגבול הוא 200. באג נפוץ הוא `<=` במקום `<`: אז 200 ישלם משלוח. בודקים את הערך שממש לפני הגבול ואת הגבול עצמו, ורואים מיד לאיזה צד הוא נופל.",
        "ru": "Зачем и 199.99, и 200? Граница 200. Частый баг: <= вместо <, тогда 200 заплатит за доставку. Проверяем значение прямо перед границей и саму границу и сразу видим, на какую сторону она попадает.",
        "en": "Why both 199.99 and 200? The boundary is 200. A common bug is <= instead of <: then 200 would pay shipping. Test the value just below the boundary and the boundary itself, and you see at once which side it falls on."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: `CinemaTicket` עם 2 באגים",
        "ru": "Упражнение: CinemaTicket с 2 багами",
        "en": "Exercise: CinemaTicket with 2 bugs"
      },
      "text": {
        "he": "מהשקף: לפניך מתודה לחישוב מחיר כרטיס קולנוע אחרי הנחה. יש בה 2 באגים לוגיים סמויים במקרי קצה. הכללים (מההערות בקוד):\n• מחיר בסיס: 40 ש\"ח.\n• ילדים (גיל 0 עד 12 כולל) ואזרחים ותיקים (65 ומעלה): 50% הנחה (20 ש\"ח).\n• חיילים וסטודנטים (גיל 18 עד 21 כולל): 25% הנחה (30 ש\"ח).\n• כל השאר: מחיר מלא (40 ש\"ח).\n• גיל לא תקין (קטן מ־0 או גדול מ־120): מחזיר `-1`.\nהמתודה (בשקף היו טעויות הקלדה בסוגריים, והשורות `return` בתוך ה־`if` לא הופיעו. כאן זה מתוקן לפי הכללים, אבל שני הבאגים נשארו):",
        "ru": "Со слайда: перед тобой метод расчёта цены билета в кино после скидки. В нём 2 скрытых логических бага в крайних случаях. Правила (из комментариев в коде):\n• Базовая цена: 40 шекелей.\n• Дети (от 0 до 12 включительно) и пенсионеры (65 и старше): скидка 50% (20 шекелей).\n• Солдаты и студенты (от 18 до 21 включительно): скидка 25% (30 шекелей).\n• Все остальные: полная цена (40 шекелей).\n• Неверный возраст (меньше 0 или больше 120): возвращает -1.\nМетод (на слайде были опечатки в скобках и не было строк return внутри if. Здесь это исправлено по правилам, но оба бага остались):",
        "en": "From the slide: here is a method that computes a cinema ticket price after a discount. It has 2 hidden logic bugs in edge cases. The rules (from the comments in the code):\n• Base price: 40 NIS.\n• Children (age 0 to 12 inclusive) and seniors (65 and over): 50% off (20 NIS).\n• Soldiers and students (age 18 to 21 inclusive): 25% off (30 NIS).\n• Everyone else: full price (40 NIS).\n• An invalid age (below 0 or above 120): returns -1.\nThe method (the slide had brace typos and the return lines inside the ifs were missing. Here that is fixed by the rules, but both bugs remain):"
      },
      "math": [
        "public static double calculateTicketPrice(int age) {",
        "    if (age < 0) {",
        "        return -1;",
        "    }",
        "    if (age < 12 || age >= 65) {",
        "        return 20.0;",
        "    }",
        "    if (age >= 18 && age <= 21) {",
        "        return 30.0;",
        "    }",
        "    return 40.0;",
        "}"
      ],
      "why": {
        "he": "איפה לחפש? בכל מקום שכתוב בכללים \"כולל\" או מספר גבול (0, 12, 18, 21, 65, 120), בודקים שהקוד משתמש בסימן הנכון (`<` או `<=`) ושאף גבול לא נשכח.",
        "ru": "Где искать? Везде, где в правилах написано «включительно» или стоит граничное число (0, 12, 18, 21, 65, 120), проверяем, что в коде верный знак (< или <=) и что ни одна граница не забыта.",
        "en": "Where to look? Wherever the rules say \"inclusive\" or give a boundary number (0, 12, 18, 21, 65, 120), check that the code uses the right sign (< or <=) and that no boundary was forgotten."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "המשימות בתרגיל",
        "ru": "Шаги упражнения",
        "en": "The exercise steps"
      },
      "text": {
        "he": "מהשקף \"משימות\":\n1. מדביקים ל־`AI` את הכללים של הקולנוע (עם קוד או בלי) ומבקשים רשימה של 8 מקרי קצה שחובה לבדוק.\n2. מבקשים מה־`AI` לכתוב מתודת `main` שמריצה את כל 8 הבדיקות,\n3. משווה את התוצאה בפועל לתוצאה הצפויה ומדפיסה `PASS` או `FAIL` (עם `if/else`).\n4. מדביקים ב־`IDE` ומריצים.\n5. מזהים אילו שורות הדפיסו `FAIL` בקונסול.\n6. מתקנים את המתודה ומריצים שוב, עד שכל 8 הבדיקות מדפיסות `PASS`.",
        "ru": "Со слайда «Задания»:\n1. Вставляем в ИИ правила кинотеатра (с кодом или без) и просим список из 8 крайних случаев, которые обязательно проверить.\n2. Просим ИИ написать метод main, который запускает все 8 проверок,\n3. сравнивает фактический результат с ожидаемым и печатает PASS или FAIL (через if/else).\n4. Вставляем в IDE и запускаем.\n5. Находим, какие строки напечатали FAIL в консоли.\n6. Исправляем метод и запускаем снова, пока все 8 проверок не напечатают PASS.",
        "en": "From the \"Tasks\" slide:\n1. Paste the cinema rules into the AI (with or without code) and ask for a list of 8 edge cases that must be tested.\n2. Ask the AI to write a main method that runs all 8 tests,\n3. compares the actual result with the expected one and prints PASS or FAIL (with if/else).\n4. Paste into the IDE and run.\n5. Find which lines printed FAIL in the console.\n6. Fix the method and run again until all 8 tests print PASS."
      },
      "why": {
        "he": "למה \"עד שכל 8 עוברות\" ולא רק \"עד שהבאג תוקן\"? תיקון אחד יכול לשבור משהו אחר. כשמריצים שוב את כל הבדיקות, רואים שגם מה שעבד קודם עדיין עובד.",
        "ru": "Почему «пока все 8 не пройдут», а не просто «пока баг не исправлен»? Одно исправление может сломать другое. Когда снова запускаешь все проверки, видишь, что работавшее раньше всё ещё работает.",
        "en": "Why \"until all 8 pass\" and not just \"until the bug is fixed\"? One fix can break something else. Running all the tests again shows that what worked before still works."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "8 בדיקות ומה יצא",
        "ru": "8 проверок и что вышло",
        "en": "The 8 tests and what came out"
      },
      "text": {
        "he": "מתודת `main` אפשרית לבדיקות: מערך של גילים, מערך של תוצאות צפויות, ולולאה שמשווה. פתרון אפשרי, לא מהשקף. הפלט על המתודה הלקויה (בדקנו בהרצה):",
        "ru": "Возможный main для проверок: массив возрастов, массив ожидаемых результатов и цикл, который сравнивает. Возможное решение, не со слайда. Вывод на методе с багами (проверено запуском):",
        "en": "A possible main for the tests: an array of ages, an array of expected results, and a loop that compares. A possible solution, not from the slide. The output on the buggy method (checked by running):"
      },
      "math": [
        "public static void main(String[] args) {",
        "    int[] x = {-1, 0, 12, 13, 18, 21, 65, 121};",
        "    double[] y = {-1, 20, 20, 40, 30, 30, 20, -1};",
        "    for (int i = 0; i < x.length; i++) {",
        "        double n = calculateTicketPrice(x[i]);",
        "        if (n == y[i]) {",
        "            System.out.println(\"age \" + x[i] + \" result \" + n + \" expected \" + y[i] + \" PASS\");",
        "        } else {",
        "            System.out.println(\"age \" + x[i] + \" result \" + n + \" expected \" + y[i] + \" FAIL\");",
        "        }",
        "    }",
        "}",
        "",
        "age -1 result -1.0 expected -1.0 PASS",
        "age 0 result 20.0 expected 20.0 PASS",
        "age 12 result 40.0 expected 20.0 FAIL",
        "age 13 result 40.0 expected 40.0 PASS",
        "age 18 result 30.0 expected 30.0 PASS",
        "age 21 result 30.0 expected 30.0 PASS",
        "age 65 result 20.0 expected 20.0 PASS",
        "age 121 result 20.0 expected -1.0 FAIL"
      ],
      "why": {
        "he": "למה בדיוק הגילים האלה? כל גבול מהכללים מופיע: `-1` ו־`121` מחוץ לטווח, `0` ו־`12` הקצוות של ילדים, `13` מיד אחרי, `18` ו־`21` הקצוות של סטודנטים, `65` תחילת הוותיקים. שתי שורות `FAIL`: גיל 12 וגיל 121.",
        "ru": "Почему именно эти возрасты? Есть каждая граница из правил: -1 и 121 за пределами диапазона, 0 и 12 края детского, 13 сразу после, 18 и 21 края студенческого, 65 начало пенсионного. Две строки FAIL: возраст 12 и возраст 121.",
        "en": "Why exactly these ages? Every boundary from the rules is there: -1 and 121 outside the range, 0 and 12 the child edges, 13 right after, 18 and 21 the student edges, 65 where seniors start. Two FAIL lines: age 12 and age 121."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "שני הבאגים והתיקון",
        "ru": "Два бага и исправление",
        "en": "The two bugs and the fix"
      },
      "text": {
        "he": "פתרון אפשרי:\n• באג 1, גיל 12: לפי הכללים ילדים עד 12 כולל משלמים 20. בקוד כתוב `age < 12`, ולכן גיל 12 משלם 40. תיקון: `age <= 12`.\n• באג 2, גיל 121: גיל מעל 120 לא תקין וצריך להחזיר `-1`. בקוד אין בדיקה כזאת, וגיל 121 מקבל 20 (כי `121 >= 65`). תיקון: `if (age < 0 || age > 120)`.\nאחרי התיקון כל 8 הבדיקות מדפיסות `PASS`.",
        "ru": "Возможное решение:\n• Баг 1, возраст 12: по правилам дети до 12 включительно платят 20. В коде написано age < 12, поэтому возраст 12 платит 40. Исправление: age <= 12.\n• Баг 2, возраст 121: возраст больше 120 неверный, и надо вернуть -1. В коде такой проверки нет, и 121 получает 20 (потому что 121 >= 65). Исправление: if (age < 0 || age > 120).\nПосле исправления все 8 проверок печатают PASS.",
        "en": "A possible solution:\n• Bug 1, age 12: by the rules children up to 12 inclusive pay 20. The code says age < 12, so age 12 pays 40. Fix: age <= 12.\n• Bug 2, age 121: an age above 120 is invalid and must return -1. The code has no such check, and 121 gets 20 (because 121 >= 65). Fix: if (age < 0 || age > 120).\nAfter the fix all 8 tests print PASS."
      },
      "math": [
        "if (age < 0)                  // before",
        "if (age < 0 || age > 120)     // after",
        "",
        "if (age < 12 || age >= 65)    // before",
        "if (age <= 12 || age >= 65)   // after"
      ],
      "why": {
        "he": "שני הבאגים בגבולות. בדיקת `Happy Path` (למשל גיל 30 מהשקף, מחיר 40) עוברת, והייתה משאירה את שניהם. רק מקרי קצה תופסים אותם.",
        "ru": "Оба бага на границах. Проверка Happy Path (например, возраст 30 со слайда, цена 40) проходит и оставила бы оба. Ловят их только крайние случаи.",
        "en": "Both bugs are on boundaries. A Happy Path test (for example age 30 from the slide, price 40) passes and would leave both in. Only edge cases catch them."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`Happy Path`",
        "ru": "Happy Path",
        "en": "Happy Path"
      },
      "text": {
        "he": "קלט רגיל ותקין: מחיר 100, הנחה 20% ← 80.",
        "ru": "Обычный правильный ввод: цена 100, скидка 20% → 80.",
        "en": "A normal valid input: price 100, 20% off → 80."
      }
    },
    {
      "title": {
        "he": "מקרי קצה",
        "ru": "Крайние случаи",
        "en": "Edge cases"
      },
      "text": {
        "he": "הקצוות של הטווח ומה שמחוץ לו. שם רוב הבאגים.",
        "ru": "Края диапазона и то, что за ними. Там большинство багов.",
        "en": "The edges of the range and beyond. Most bugs are there."
      }
    },
    {
      "title": {
        "he": "ערך גבול",
        "ru": "Граничное значение",
        "en": "Boundary value"
      },
      "text": {
        "he": "בודקים גם את הגבול עצמו וגם את מה שממש לפניו: 199.99 ו־200.",
        "ru": "Проверяем и саму границу, и то, что прямо перед ней: 199.99 и 200.",
        "en": "Test both the boundary itself and what is just before it: 199.99 and 200."
      }
    },
    {
      "title": {
        "he": "בדיקת יחידה",
        "ru": "Юнит-тест",
        "en": "Unit test"
      },
      "text": {
        "he": "קוד שמריץ מתודה אחת, משווה `Expected` מול `Actual` ומדפיס `PASS` או `FAIL`.",
        "ru": "Код, который запускает один метод, сравнивает Expected и Actual и печатает PASS или FAIL.",
        "en": "Code that runs one method, compares Expected with Actual and prints PASS or FAIL."
      }
    },
    {
      "title": {
        "he": "קלט לא תקין",
        "ru": "Неверный ввод",
        "en": "Invalid input"
      },
      "text": {
        "he": "אם הדרישה לא אומרת מה לעשות, מגדירים מדיניות (למשל מחזירים `-1`).",
        "ru": "Если в требовании не сказано, что делать, задаём правило сами (например, возвращаем -1).",
        "en": "If the requirement does not say what to do, set a policy (for example return -1)."
      }
    },
    {
      "title": {
        "he": "\"כולל\"",
        "ru": "«Включительно»",
        "en": "\"Inclusive\""
      },
      "text": {
        "he": "\"עד 12 כולל\" ← `<= 12`, לא `< 12`.",
        "ru": "«До 12 включительно» → <= 12, а не < 12.",
        "en": "\"Up to 12 inclusive\" → <= 12, not < 12."
      }
    }
  ],
  "tasks": {
    "groups": {
      "basic": {
        "he": "מושגים ומקרי בדיקה",
        "ru": "Понятия и тестовые случаи",
        "en": "Terms and test cases"
      },
      "cinema": {
        "he": "תרגיל הקולנוע",
        "ru": "Упражнение с кинотеатром",
        "en": "The cinema exercise"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "basic",
        "label": {
          "he": "הנחה רגילה",
          "ru": "Обычная скидка",
          "en": "A normal discount"
        },
        "kind": "number",
        "text": {
          "he": "בדיקת `Happy Path` מהשקף: מחיר 100 והנחה 20%. מה המחיר הסופי?",
          "ru": "Проверка Happy Path со слайда: цена 100 и скидка 20%. Какая итоговая цена?",
          "en": "The Happy Path test from the slide: price 100 and 20% off. What is the final price?"
        },
        "example": {
          "he": "נתונים לדוגמה, לא מהשיעור: מחיר 80 והנחה 25%: `80 − 20 = 60`.",
          "ru": "Пример придуман: цена 80 и скидка 25%: 80 − 20 = 60.",
          "en": "Made-up example: price 80 and 25% off: 80 − 20 = 60."
        },
        "answer": {
          "value": "80"
        },
        "hints": [
          {
            "he": "קודם מחשבים כמה זה 20% מ־100.",
            "ru": "Сначала считаем, сколько это 20% от 100.",
            "en": "First work out 20% of 100."
          }
        ],
        "solution": [
          "100 × 20 / 100 = 20",
          "100 − 20 = 80",
          {
            "he": "תשובה: 80",
            "ru": "Ответ: 80",
            "en": "Answer: 80"
          }
        ]
      },
      {
        "id": "t2",
        "group": "basic",
        "label": {
          "he": "הנחה מעל מאה אחוז",
          "ru": "Скидка больше ста процентов",
          "en": "A discount above 100%"
        },
        "kind": "number",
        "text": {
          "he": "מקרה קצה מהשקף: הנחה של מעל 100%. אם המתודה פשוט מחשבת, מה יצא למחיר 100 והנחה 150%?",
          "ru": "Крайний случай со слайда: скидка больше 100%. Если метод просто считает, что выйдет для цены 100 и скидки 150%?",
          "en": "An edge case from the slide: a discount above 100%. If the method just calculates, what comes out for price 100 and 150% off?"
        },
        "example": {
          "he": "נתונים לדוגמה, לא מהשיעור: מחיר 100 והנחה 100%: `100 − 100 = 0`. זה עוד מקרה קצה מהשקף.",
          "ru": "Пример придуман: цена 100 и скидка 100%: 100 − 100 = 0. Это ещё один крайний случай со слайда.",
          "en": "Made-up example: price 100 and 100% off: 100 − 100 = 0. Another edge case from the slide."
        },
        "answer": {
          "value": "-50"
        },
        "hints": [
          {
            "he": "150% מ־100 זה יותר מהמחיר עצמו.",
            "ru": "150% от 100 больше самой цены.",
            "en": "150% of 100 is more than the price itself."
          }
        ],
        "solution": [
          "100 × 150 / 100 = 150",
          "100 − 150 = −50",
          {
            "he": "מחיר שלילי: תוצאה לא הגיונית, צריך לבדוק את זה",
            "ru": "Отрицательная цена: нелогичный результат, это надо проверять",
            "en": "A negative price: a result that makes no sense, it must be tested"
          },
          {
            "he": "תשובה: -50",
            "ru": "Ответ: -50",
            "en": "Answer: -50"
          }
        ]
      },
      {
        "id": "t3",
        "group": "basic",
        "label": {
          "he": "סוג הבדיקה",
          "ru": "Тип проверки",
          "en": "The test type"
        },
        "kind": "choice",
        "text": {
          "he": "בטבלה של `calcShipping`, איזה סוג בדיקה הוא הקלט `200`?",
          "ru": "В таблице calcShipping какой тип проверки у ввода 200?",
          "en": "In the calcShipping table, what type of test is the input 200?"
        },
        "options": [
          "Happy Path",
          "Boundary",
          "Invalid Input"
        ],
        "example": {
          "he": "הקלט `-50` בטבלה הוא `Invalid Input`: סכום שלילי.",
          "ru": "Ввод -50 в таблице это Invalid Input: отрицательная сумма.",
          "en": "The input -50 in the table is Invalid Input: a negative amount."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "הכלל מתחלף ב־200.",
            "ru": "Правило меняется на 200.",
            "en": "The rule switches at 200."
          }
        ],
        "solution": [
          {
            "he": "מתחת ל־200 משלוח 30, מ־200 ומעלה 0",
            "ru": "Ниже 200 доставка 30, от 200 и выше 0",
            "en": "Below 200 shipping is 30, from 200 up it is 0"
          },
          {
            "he": "200 הוא בדיוק הגבול",
            "ru": "200 ровно граница",
            "en": "200 is exactly the boundary"
          },
          {
            "he": "תשובה: `Boundary`",
            "ru": "Ответ: Boundary",
            "en": "Answer: Boundary"
          }
        ]
      },
      {
        "id": "t4",
        "group": "basic",
        "label": {
          "he": "ממש לפני הגבול",
          "ru": "Прямо перед границей",
          "en": "Just below the boundary"
        },
        "kind": "number",
        "text": {
          "he": "`calcShipping`: הזמנה מתחת ל־200 ש\"ח עולה 30 משלוח, מ־200 ומעלה 0. מה התוצאה הצפויה עבור `199.99`?",
          "ru": "calcShipping: заказ меньше 200 шекелей стоит 30 за доставку, от 200 и выше 0. Какой ожидаемый результат для 199.99?",
          "en": "calcShipping: an order below 200 NIS costs 30 shipping, from 200 up it is 0. What is the expected result for 199.99?"
        },
        "example": {
          "he": "עבור `250`: מעל 200, המשלוח 0.",
          "ru": "Для 250: больше 200, доставка 0.",
          "en": "For 250: above 200, shipping is 0."
        },
        "answer": {
          "value": "30"
        },
        "hints": [
          {
            "he": "האם `199.99` קטן מ־200?",
            "ru": "199.99 меньше 200?",
            "en": "Is 199.99 less than 200?"
          }
        ],
        "solution": [
          {
            "he": "`199.99 < 200` נכון",
            "ru": "199.99 < 200 верно",
            "en": "199.99 < 200 is true"
          },
          {
            "he": "מתחת ל־200 ← 30",
            "ru": "Ниже 200 → 30",
            "en": "Below 200 → 30"
          },
          {
            "he": "תשובה: 30",
            "ru": "Ответ: 30",
            "en": "Answer: 30"
          }
        ]
      },
      {
        "id": "t5",
        "group": "basic",
        "label": {
          "he": "סכום שלילי",
          "ru": "Отрицательная сумма",
          "en": "A negative amount"
        },
        "kind": "number",
        "text": {
          "he": "`calcShipping` עם הנחת העבודה מהשקף (קלט לא תקין מחזיר `-1`). מה התוצאה הצפויה עבור `-50`?",
          "ru": "calcShipping с рабочим допущением со слайда (неверный ввод возвращает -1). Какой ожидаемый результат для -50?",
          "en": "calcShipping with the working assumption from the slide (invalid input returns -1). What is the expected result for -50?"
        },
        "example": {
          "he": "גם `NaN` (ערך שאינו מספר) מחזיר `-1` לפי אותה מדיניות.",
          "ru": "NaN (значение не число) тоже возвращает -1 по тому же правилу.",
          "en": "NaN (not a number) also returns -1 by the same policy."
        },
        "answer": {
          "value": "-1"
        },
        "hints": [
          {
            "he": "`-50` קטן מ־200, אבל האם זה סכום הזמנה אמיתי?",
            "ru": "-50 меньше 200, но это настоящая сумма заказа?",
            "en": "-50 is below 200, but is it a real order amount?"
          }
        ],
        "solution": [
          {
            "he": "סכום שלילי הוא קלט לא תקין",
            "ru": "Отрицательная сумма это неверный ввод",
            "en": "A negative amount is invalid input"
          },
          {
            "he": "לפי המדיניות שהגדרנו ← `-1` (ולא 30)",
            "ru": "По заданному правилу → -1 (а не 30)",
            "en": "By the policy we set → -1 (not 30)"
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
        "group": "cinema",
        "label": {
          "he": "גיל שתים עשרה",
          "ru": "Возраст двенадцать",
          "en": "Age twelve"
        },
        "kind": "number",
        "text": {
          "he": "המתודה הלקויה מהשקף:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nמה תחזיר המתודה הלקויה עבור `calculateTicketPrice(12)`?",
          "ru": "Метод с ошибками со слайда:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nЧто вернёт метод с багами для calculateTicketPrice(12)?",
          "en": "The buggy method from the slide:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nWhat does the buggy method return for calculateTicketPrice(12)?"
        },
        "example": {
          "he": "עבור גיל 11: `11 < 12` נכון, ולכן 20.",
          "ru": "Для возраста 11: 11 < 12 верно, поэтому 20.",
          "en": "For age 11: 11 < 12 is true, so 20."
        },
        "answer": {
          "value": "40"
        },
        "hints": [
          {
            "he": "בדוק את התנאים לפי הסדר.",
            "ru": "Проверь условия по порядку.",
            "en": "Check the conditions in order."
          },
          {
            "he": "האם `12 < 12`?",
            "ru": "12 < 12?",
            "en": "Is 12 < 12?"
          }
        ],
        "solution": [
          {
            "he": "`12 < 0` לא",
            "ru": "12 < 0 нет",
            "en": "12 < 0 no"
          },
          {
            "he": "`12 < 12` לא, `12 >= 65` לא",
            "ru": "12 < 12 нет, 12 >= 65 нет",
            "en": "12 < 12 no, 12 >= 65 no"
          },
          {
            "he": "`12 >= 18` לא",
            "ru": "12 >= 18 нет",
            "en": "12 >= 18 no"
          },
          "return 40.0",
          {
            "he": "תשובה: 40 (וצפוי 20, ולכן `FAIL`)",
            "ru": "Ответ: 40 (а ожидается 20, поэтому FAIL)",
            "en": "Answer: 40 (and 20 is expected, so FAIL)"
          }
        ]
      },
      {
        "id": "t7",
        "group": "cinema",
        "label": {
          "he": "גיל מאה עשרים ואחת",
          "ru": "Возраст сто двадцать один",
          "en": "Age one hundred twenty-one"
        },
        "kind": "number",
        "text": {
          "he": "המתודה הלקויה מהשקף:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nמה תחזיר המתודה הלקויה עבור `calculateTicketPrice(121)`?",
          "ru": "Метод с ошибками со слайда:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nЧто вернёт метод с багами для calculateTicketPrice(121)?",
          "en": "The buggy method from the slide:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nWhat does the buggy method return for calculateTicketPrice(121)?"
        },
        "example": {
          "he": "עבור `-1`: `-1 < 0` נכון, ולכן `-1`. הבדיקה הזאת עוברת.",
          "ru": "Для -1: -1 < 0 верно, поэтому -1. Эта проверка проходит.",
          "en": "For -1: -1 < 0 is true, so -1. This test passes."
        },
        "answer": {
          "value": "20"
        },
        "hints": [
          {
            "he": "האם יש בקוד בדיקה של גיל מעל 120?",
            "ru": "Есть ли в коде проверка возраста больше 120?",
            "en": "Does the code check for an age above 120?"
          },
          {
            "he": "איזה תנאי 121 כן עובר?",
            "ru": "Какое условие 121 проходит?",
            "en": "Which condition does 121 pass?"
          }
        ],
        "solution": [
          {
            "he": "`121 < 0` לא",
            "ru": "121 < 0 нет",
            "en": "121 < 0 no"
          },
          {
            "he": "`121 >= 65` נכון",
            "ru": "121 >= 65 верно",
            "en": "121 >= 65 is true"
          },
          "return 20.0",
          {
            "he": "תשובה: 20 (וצפוי `-1`, ולכן `FAIL`)",
            "ru": "Ответ: 20 (а ожидается -1, поэтому FAIL)",
            "en": "Answer: 20 (and -1 is expected, so FAIL)"
          }
        ]
      },
      {
        "id": "t8",
        "group": "cinema",
        "label": {
          "he": "כמה בדיקות נכשלות",
          "ru": "Сколько проверок проваливается",
          "en": "How many tests fail"
        },
        "kind": "number",
        "text": {
          "he": "המתודה הלקויה מהשקף:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nמריצים את 8 הבדיקות על הגילים `-1, 0, 12, 13, 18, 21, 65, 121` עם התוצאות הצפויות לפי הכללים. כמה שורות `FAIL` יודפסו?",
          "ru": "Метод с ошибками со слайда:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nЗапускаем 8 проверок на возрастах -1, 0, 12, 13, 18, 21, 65, 121 с ожидаемыми результатами по правилам. Сколько строк FAIL напечатается?",
          "en": "The buggy method from the slide:\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0) {\n        return -1;\n    }\n    if (age < 12 || age >= 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```\nRun the 8 tests on the ages -1, 0, 12, 13, 18, 21, 65, 121 with the expected results from the rules. How many FAIL lines are printed?"
        },
        "example": {
          "he": "אחרי התיקון אותן 8 בדיקות נותנות 0 שורות `FAIL`.",
          "ru": "После исправления те же 8 проверок дают 0 строк FAIL.",
          "en": "After the fix the same 8 tests give 0 FAIL lines."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "המתודה כתובה עם 2 באגים סמויים.",
            "ru": "В методе 2 скрытых бага.",
            "en": "The method has 2 hidden bugs."
          },
          {
            "he": "חשב לכל גיל את התוצאה והשווה לכלל.",
            "ru": "Для каждого возраста посчитай результат и сравни с правилом.",
            "en": "For each age compute the result and compare with the rule."
          }
        ],
        "solution": [
          {
            "he": "`-1, 0, 13, 18, 21, 65` נותנים את הצפוי: `PASS`",
            "ru": "-1, 0, 13, 18, 21, 65 дают ожидаемое: PASS",
            "en": "-1, 0, 13, 18, 21, 65 give the expected value: PASS"
          },
          {
            "he": "12 נותן 40 במקום 20: `FAIL`",
            "ru": "12 даёт 40 вместо 20: FAIL",
            "en": "12 gives 40 instead of 20: FAIL"
          },
          {
            "he": "121 נותן 20 במקום `-1`: `FAIL`",
            "ru": "121 даёт 20 вместо -1: FAIL",
            "en": "121 gives 20 instead of -1: FAIL"
          },
          {
            "he": "תשובה: 2",
            "ru": "Ответ: 2",
            "en": "Answer: 2"
          }
        ]
      },
      {
        "id": "t9",
        "group": "cinema",
        "label": {
          "he": "התוצאה הצפויה לגיל שישים וחמש",
          "ru": "Ожидаемый результат для 65",
          "en": "The expected result for age 65"
        },
        "kind": "number",
        "text": {
          "he": "כללי הקולנוע: ילדים (0 עד 12 כולל) ואזרחים ותיקים (65 ומעלה) 20 ש\"ח, חיילים וסטודנטים (18 עד 21 כולל) 30 ש\"ח, כל השאר 40 ש\"ח, גיל לא תקין (פחות מ־0 או יותר מ־120) מחזיר `-1`. מה התוצאה הצפויה (`Expected`) עבור גיל 65?",
          "ru": "Правила кинотеатра: дети (от 0 до 12 включительно) и пенсионеры (65 и старше) 20 шекелей, солдаты и студенты (от 18 до 21 включительно) 30 шекелей, все остальные 40 шекелей, неверный возраст (меньше 0 или больше 120) возвращает -1. Какой ожидаемый результат (Expected) для возраста 65?",
          "en": "The cinema rules: children (0 to 12 inclusive) and seniors (65 and over) 20 NIS, soldiers and students (18 to 21 inclusive) 30 NIS, everyone else 40 NIS, an invalid age (below 0 or above 120) returns -1. What is the expected result (Expected) for age 65?"
        },
        "example": {
          "he": "עבור גיל 64: לא ילד, לא סטודנט ולא ותיק, ולכן 40.",
          "ru": "Для возраста 64: не ребёнок, не студент и не пенсионер, поэтому 40.",
          "en": "For age 64: not a child, not a student, not a senior, so 40."
        },
        "answer": {
          "value": "20"
        },
        "hints": [
          {
            "he": "\"65 ומעלה\": האם 65 עצמו בפנים?",
            "ru": "«65 и старше»: сам 65 входит?",
            "en": "\"65 and over\": is 65 itself included?"
          }
        ],
        "solution": [
          {
            "he": "65 ומעלה כולל את 65",
            "ru": "65 и старше включает 65",
            "en": "65 and over includes 65"
          },
          {
            "he": "אזרח ותיק: 20 ש\"ח",
            "ru": "Пенсионер: 20 шекелей",
            "en": "A senior: 20 NIS"
          },
          {
            "he": "תשובה: 20",
            "ru": "Ответ: 20",
            "en": "Answer: 20"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": "1.1",
        "kind": "number",
        "text": {
          "he": "כללי הקולנוע: ילדים (0 עד 12 כולל) ואזרחים ותיקים (65 ומעלה) 20 ש\"ח, חיילים וסטודנטים (18 עד 21 כולל) 30 ש\"ח, כל השאר 40 ש\"ח, גיל לא תקין (פחות מ־0 או יותר מ־120) מחזיר `-1`. מה התוצאה הצפויה עבור גיל 17?",
          "ru": "Правила кинотеатра: дети (от 0 до 12 включительно) и пенсионеры (65 и старше) 20 шекелей, солдаты и студенты (от 18 до 21 включительно) 30 шекелей, все остальные 40 шекелей, неверный возраст (меньше 0 или больше 120) возвращает -1. Какой ожидаемый результат для возраста 17?",
          "en": "The cinema rules: children (0 to 12 inclusive) and seniors (65 and over) 20 NIS, soldiers and students (18 to 21 inclusive) 30 NIS, everyone else 40 NIS, an invalid age (below 0 or above 120) returns -1. What is the expected result for age 17?"
        },
        "example": {
          "he": "עבור גיל 22: מיד אחרי הטווח של הסטודנטים, ולכן 40.",
          "ru": "Для возраста 22: сразу после студенческого диапазона, поэтому 40.",
          "en": "For age 22: right after the student range, so 40."
        },
        "answer": {
          "value": "40"
        },
        "hints": [
          {
            "he": "17 הוא לא ילד. האם הוא בטווח של 18 עד 21?",
            "ru": "17 не ребёнок. Он в диапазоне от 18 до 21?",
            "en": "17 is not a child. Is it in the 18 to 21 range?"
          }
        ],
        "solution": [
          {
            "he": "לא 0–12, לא 18–21, לא 65+",
            "ru": "Не 0–12, не 18–21, не 65+",
            "en": "Not 0–12, not 18–21, not 65+"
          },
          {
            "he": "כל השאר: 40",
            "ru": "Все остальные: 40",
            "en": "Everyone else: 40"
          },
          {
            "he": "תשובה: 40",
            "ru": "Ответ: 40",
            "en": "Answer: 40"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": "2.1",
        "kind": "choice",
        "text": {
          "he": "איזו בדיקה תופסת את באג 1 (`age < 12` במקום `age <= 12`)?",
          "ru": "Какая проверка ловит баг 1 (age < 12 вместо age <= 12)?",
          "en": "Which test catches bug 1 (age < 12 instead of age <= 12)?"
        },
        "options": [
          {
            "he": "גיל 11",
            "ru": "Возраст 11",
            "en": "Age 11"
          },
          {
            "he": "גיל 12",
            "ru": "Возраст 12",
            "en": "Age 12"
          },
          {
            "he": "גיל 13",
            "ru": "Возраст 13",
            "en": "Age 13"
          }
        ],
        "example": {
          "he": "בדוגמה של `calcShipping` הגבול הוא 200, והבדיקה שתופסת `<=` במקום `<` היא בדיוק 200.",
          "ru": "В примере calcShipping граница 200, и проверка, которая ловит <= вместо <, это ровно 200.",
          "en": "In the calcShipping example the boundary is 200, and the test that catches <= instead of < is exactly 200."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "הבאג משנה רק ערך אחד: הגבול עצמו.",
            "ru": "Баг меняет только одно значение: саму границу.",
            "en": "The bug changes only one value: the boundary itself."
          }
        ],
        "solution": [
          {
            "he": "לגיל 11 ול־13 שני הסימנים נותנים אותו דבר",
            "ru": "Для 11 и 13 оба знака дают одно и то же",
            "en": "For 11 and 13 both signs give the same"
          },
          {
            "he": "רק ב־12: `12 < 12` לא נכון, `12 <= 12` נכון",
            "ru": "Только на 12: 12 < 12 ложно, 12 <= 12 верно",
            "en": "Only at 12: 12 < 12 is false, 12 <= 12 is true"
          },
          {
            "he": "תשובה: גיל 12",
            "ru": "Ответ: возраст 12",
            "en": "Answer: age 12"
          }
        ]
      },
      {
        "id": "a3",
        "level": 3,
        "label": "3.1",
        "kind": "number",
        "text": {
          "he": "נתונים לדוגמה, לא מהשיעור. מישהו תיקן את שני הבאגים, אבל גם שינה בטעות `age >= 65` ל־`age > 65`. מריצים את אותן 8 בדיקות (`-1, 0, 12, 13, 18, 21, 65, 121`). איזה גיל ידפיס `FAIL`?\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0 || age > 120) {\n        return -1;\n    }\n    if (age <= 12 || age > 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```",
          "ru": "Пример придуман. Кто-то исправил оба бага, но по ошибке поменял age >= 65 на age > 65. Запускаем те же 8 проверок (-1, 0, 12, 13, 18, 21, 65, 121). Какой возраст напечатает FAIL?\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0 || age > 120) {\n        return -1;\n    }\n    if (age <= 12 || age > 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```",
          "en": "Made-up example. Someone fixed both bugs but by mistake changed age >= 65 to age > 65. Run the same 8 tests (-1, 0, 12, 13, 18, 21, 65, 121). Which age prints FAIL?\n```\npublic static double calculateTicketPrice(int age) {\n    if (age < 0 || age > 120) {\n        return -1;\n    }\n    if (age <= 12 || age > 65) {\n        return 20.0;\n    }\n    if (age >= 18 && age <= 21) {\n        return 30.0;\n    }\n    return 40.0;\n}\n```"
        },
        "example": {
          "he": "לכן מריצים שוב את כל הבדיקות אחרי כל תיקון: תיקון אחד יכול לשבור גבול אחר.",
          "ru": "Поэтому после каждого исправления снова запускают все проверки: одно исправление может сломать другую границу.",
          "en": "That is why you rerun all the tests after every fix: one fix can break another boundary."
        },
        "answer": {
          "value": "65"
        },
        "hints": [
          {
            "he": "השינוי נוגע רק לגבול של הוותיקים.",
            "ru": "Изменение касается только границы пенсионеров.",
            "en": "The change only touches the senior boundary."
          },
          {
            "he": "`65 > 65`?",
            "ru": "65 > 65?",
            "en": "65 > 65?"
          }
        ],
        "solution": [
          {
            "he": "`65 > 65` לא נכון, ו־65 לא בטווח 18–21",
            "ru": "65 > 65 ложно, и 65 не в диапазоне 18–21",
            "en": "65 > 65 is false, and 65 is not in 18–21"
          },
          {
            "he": "יוצא 40, צפוי 20: `FAIL`",
            "ru": "Выходит 40, ожидается 20: FAIL",
            "en": "It returns 40, 20 is expected: FAIL"
          },
          {
            "he": "כל השאר עוברים",
            "ru": "Остальные проходят",
            "en": "All the others pass"
          },
          {
            "he": "תשובה: 65",
            "ru": "Ответ: 65",
            "en": "Answer: 65"
          }
        ]
      }
    ]
  }
};
