/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value in this file was checked by running the code in Node.js (prompt replaced by fixed inputs). */
window.LESSONS = window.LESSONS || {};
window.LESSONS["fullstack-2026-12-02"] = {
  "id": "fullstack-2026-12-02",
  "subject": "fullstack",
  "date": "2026-12-02",
  "title": {
    "he": "פונקציות ב־`JavaScript`",
    "ru": "Функции в JavaScript",
    "en": "Functions in JavaScript"
  },
  "summary": {
    "he": "חימום: תרגילים 1–4 עם `prompt`, `parseInt` ולולאות (מספרים בין שני מספרים, סכום עד 0, תשלומים על אוטו). אחר כך פונקציות: `function`, קריאה לפונקציה, קריאה בלולאה, פרמטרים, `return`, ותרגילים 5–8.",
    "ru": "Разминка: задания 1–4 с prompt, parseInt и циклами (числа между двумя числами, сумма до 0, платежи за машину). Потом функции: function, вызов функции, вызов в цикле, параметры, return и задания 5–8.",
    "en": "Warm-up: exercises 1–4 with prompt, parseInt and loops (numbers between two numbers, a sum until 0, car payments). Then functions: function, calling a function, calling in a loop, parameters, return, and exercises 5–8."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "חימום: לולאות כמו ב־`Java`",
        "ru": "Разминка: циклы как в Java",
        "en": "Warm-up: loops like in Java"
      },
      "text": {
        "he": "על המסך היו `while` ו־`for` ב־`JavaScript`. הצורה כמו ב־`Java`, רק `let` במקום `int`. גם השוואת טקסט עם `==` עובדת: `if (num == \"Nati\")`.",
        "ru": "На экране были while и for в JavaScript. Форма как в Java, только let вместо int. Сравнение текста через == тоже работает: if (num == \"Nati\").",
        "en": "On the screen were while and for in JavaScript. The shape is like Java, only let instead of int. Comparing text with == also works: if (num == \"Nati\")."
      },
      "math": [
        "let num2 = 5;",
        "while (num2 > 0) {",
        "    console.log(\"lalala\");",
        "    num2--;",
        "}",
        "",
        "for (let i = 0; i < 5; i++) {",
        "    console.log(\"lilili\");",
        "}"
      ],
      "why": {
        "he": "ב־`JavaScript` `==` משווה גם טקסטים, כי אין הבדל בין טקסט \"פרימיטיבי\" לאובייקט כמו ב־`Java`. לכן מותר לכתוב `\"Nati\" == name`.",
        "ru": "В JavaScript == сравнивает и тексты: тут нет такой разницы, как в Java между строкой и объектом. Поэтому можно писать == для слов.",
        "en": "In JavaScript == compares texts too: there is no difference like in Java between a string and an object. So == works for words."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגילים 1–4 מהדף",
        "ru": "Задания 1–4 с листа",
        "en": "Exercises 1–4 from the sheet"
      },
      "text": {
        "he": "1. מקבלים ב־`prompt` שני מספרים (עם `parseInt`) ומדפיסים את כל המספרים ביניהם. דוגמה מהדף: `3` ו־`8` נותן `3,4,5,6,7`.\n2. מקבלים מספרים עד שמקלידים `0`, ומדפיסים את הסכום.\n3. אוטו חדש ב־`120000` ש\"ח. מקבלים כמה תשלומים, ומדפיסים את התשלום החודשי.\n4. משפרים את 3: אחרי כל תשלום מדפיסים כמה נשאר. ב־10 תשלומים: `108000`, `96000`, `84000`...",
        "ru": "1. Получить через prompt два числа (с parseInt) и напечатать все числа между ними. Пример с листа: 3 и 8 дают 3,4,5,6,7.\n2. Получать числа, пока не введут 0, и напечатать сумму.\n3. Новая машина за 120000 шекелей. Получить количество платежей и напечатать ежемесячный платёж.\n4. Улучшить 3: после каждого платежа печатать, сколько осталось. При 10 платежах: 108000, 96000, 84000...",
        "en": "1. Get two numbers with prompt (with parseInt) and print all the numbers between them. Example from the sheet: 3 and 8 give 3,4,5,6,7.\n2. Get numbers until 0 is typed and print the sum.\n3. A new car for 120000 shekels. Get the number of payments and print the monthly payment.\n4. Improve 3: after each payment print how much is left. With 10 payments: 108000, 96000, 84000..."
      },
      "math": [
        "let sum = 0;",
        "let num = parseInt(prompt(\"Enter number (0 = stop)\"));",
        "while (num != 0) {",
        "    sum += num;",
        "    num = parseInt(prompt(\"Enter number (0 = stop)\"));",
        "}",
        "console.log(\"sum = \" + sum);"
      ],
      "why": {
        "he": "בדוגמה של תרגיל 1 ה־`3` מודפס וה־`8` לא. לכן `i` מתחיל ב־`a` ותנאי העצירה `i < b`. הנה פתרון אפשרי לתרגיל 2 (הפתרון שלי, לפי הדף).",
        "ru": "В примере задания 1 число 3 печатается, а 8 нет. Поэтому i начинается с a, а условие i < b. Ниже возможное решение задания 2 (решение моё, по листу).",
        "en": "In the example of exercise 1, 3 is printed and 8 is not. So i starts at a and the condition is i < b. Below is a possible solution of exercise 2 (my solution, from the sheet)."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "מה זו פונקציה",
        "ru": "Что такое функция",
        "en": "What a function is"
      },
      "text": {
        "he": "פונקציה היא קטע קוד עם שם. כותבים אותו פעם אחת, וקוראים לו בשם כמה פעמים שרוצים. `function` ואחריו שם, סוגריים `()` וגוף בתוך `{ }`.\nכתיבת הפונקציה לבד לא מריצה כלום. הקוד רץ רק כשקוראים: `myFirstFunc();`",
        "ru": "Функция это кусок кода с именем. Пишешь его один раз и вызываешь по имени сколько хочешь раз. function, потом имя, скобки () и тело в { }.\nСамо написание функции ничего не запускает. Код работает, только когда её вызывают: myFirstFunc();",
        "en": "A function is a piece of code with a name. You write it once and call it by name as many times as you want. function, then a name, brackets () and a body in { }.\nWriting the function alone runs nothing. The code runs only when you call it: myFirstFunc();"
      },
      "math": [
        "function myFirstFunc() {",
        "    let temp = 6;",
        "    if (temp % 2 == 0)",
        "        console.log(\"temp is even\");",
        "    console.log(\"ping lalala\");",
        "}",
        "",
        "myFirstFunc();      // temp is even, ping lalala"
      ],
      "why": {
        "he": "כך לא כותבים אותו קוד שוב ושוב. אם צריך לתקן, מתקנים במקום אחד. לזה קוראים `DRY`: אל תחזור על עצמך. למשל, אם משנים את ההודעה בתוך הפונקציה, היא משתנה מיד בכל הקריאות.",
        "ru": "Так не нужно писать один и тот же код снова и снова. Если надо исправить, правишь в одном месте. Это называют DRY: не повторяйся. Например, если поменять текст внутри функции, он сразу меняется во всех вызовах.",
        "en": "This way you do not write the same code again and again. If something must be fixed, you fix it in one place. This is called DRY: do not repeat yourself. For example, if you change the message inside the function, it changes at once in all the calls."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "לקרוא לפונקציה הרבה פעמים",
        "ru": "Вызвать функцию много раз",
        "en": "Calling a function many times"
      },
      "text": {
        "he": "בשיעור קראו ל־`myFirstFunc()` כמה פעמים ברצף, ואז בתוך `for` של 20 סיבובים. כל קריאה מריצה את כל הגוף מההתחלה.",
        "ru": "На уроке вызывали myFirstFunc() несколько раз подряд, а потом внутри for на 20 кругов. Каждый вызов выполняет всё тело с начала.",
        "en": "In class myFirstFunc() was called several times in a row, then inside a for of 20 rounds. Each call runs the whole body from the start."
      },
      "math": [
        "myFirstFunc();",
        "myFirstFunc();",
        "console.log(\"lilili\");",
        "",
        "for (let i = 0; i < 20; i++)",
        "    myFirstFunc();"
      ],
      "why": {
        "he": "`let temp = 6` נוצר מחדש בכל קריאה. לכן 20 קריאות מדפיסות 20 פעמים את אותן שתי שורות.",
        "ru": "let temp = 6 создаётся заново при каждом вызове. Поэтому 20 вызовов печатают 20 раз одни и те же две строки.",
        "en": "let temp = 6 is created again on each call. So 20 calls print the same two lines 20 times."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "פרמטרים: הפונקציה מקבלת ערכים מבחוץ",
        "ru": "Параметры: функция получает значения снаружи",
        "en": "Parameters: the function receives values from outside"
      },
      "text": {
        "he": "בתוך הסוגריים כותבים שמות: `function myFirstFunc(temp, str)`. בקריאה שמים ערכים באותו סדר: `myFirstFunc(10, \"Dog\")` שם `10` ב־`temp` ו־`\"Dog\"` ב־`str`.\nבשיעור קראו גם `myFirstFunc(\"Mouse\", 20)`: הסדר הפוך, אז `temp` קיבל טקסט.",
        "ru": "В скобках пишут имена: function myFirstFunc(temp, str). При вызове значения ставят в том же порядке: myFirstFunc(10, \"Dog\") кладёт 10 в temp и \"Dog\" в str.\nНа уроке вызвали и myFirstFunc(\"Mouse\", 20): порядок перепутан, и в temp попал текст.",
        "en": "Inside the brackets you write names: function myFirstFunc(temp, str). When calling, put values in the same order: myFirstFunc(10, \"Dog\") puts 10 in temp and \"Dog\" in str.\nIn class they also called myFirstFunc(\"Mouse\", 20): the order is swapped, so temp got text."
      },
      "math": [
        "function myFirstFunc(temp, str) {",
        "    console.log(\"temp = \" + temp);",
        "    console.log(\"str = \" + str);",
        "    if (temp % 2 == 0)",
        "        console.log(\"temp is even\");",
        "    console.log(\"ping lalala\");",
        "}",
        "",
        "myFirstFunc(10, \"Dog\");",
        "myFirstFunc(7, \"Cat\");",
        "myFirstFunc(\"Mouse\", 20);"
      ],
      "why": {
        "he": "הערכים נכנסים לפי המקום, לא לפי השם. `\"Mouse\" % 2` זה לא מספר (`NaN`), ולכן `temp is even` לא מודפס, ו־`JavaScript` לא נותן שגיאה. ב־`Java` זה לא היה מתקמפל.",
        "ru": "Значения попадают по месту, а не по имени. \"Mouse\" % 2 не число (NaN), поэтому temp is even не печатается, и JavaScript ошибку не даёт. В Java это бы не скомпилировалось.",
        "en": "Values go in by position, not by name. \"Mouse\" % 2 is not a number (NaN), so temp is even is not printed, and JavaScript gives no error. In Java it would not compile."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "משתנה בתוך פונקציה חי רק בתוכה",
        "ru": "Переменная внутри функции живёт только в ней",
        "en": "A variable inside a function lives only inside it"
      },
      "text": {
        "he": "משתנה שנוצר בתוך פונקציה (או בתוך בלוק `{ }`) קיים רק שם. כשהפונקציה נגמרת, הוא נעלם.\nאם מנסים להשתמש בו מחוץ לפונקציה, מקבלים שגיאה: `num is not defined`.",
        "ru": "Переменная, созданная внутри функции (или внутри блока { }), существует только там. Когда функция закончилась, она пропадает.\nЕсли попробовать использовать её снаружи, будет ошибка: num is not defined.",
        "en": "A variable created inside a function (or inside a block { }) exists only there. When the function ends, it is gone.\nIf you try to use it outside the function, you get an error: num is not defined."
      },
      "math": [
        "function test(x) {",
        "    let num = x * 2;",
        "    console.log(\"num = \" + num);",
        "}",
        "test(5);",
        "console.log(num);        // ReferenceError: num is not defined"
      ],
      "why": {
        "he": "לכן מוציאים תוצאה מפונקציה עם `return`, ולא מנסים לקרוא את המשתנה שלה מבחוץ. גם הפרמטרים, כמו `x`, קיימים רק בתוך הפונקציה.",
        "ru": "Поэтому результат из функции выносят через return, а не пытаются прочитать её переменную снаружи. Параметры, как x, тоже существуют только внутри функции.",
        "en": "That is why a result leaves a function with return, and you do not try to read its variable from outside. Parameters like x also exist only inside the function."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "\"מקבלת\" = מקבלת כפרמטר",
        "ru": "«Получает» = получает параметром",
        "en": "\"Receives\" = receives as a parameter"
      },
      "text": {
        "he": "בדף התרגילים כתוב: \"שימו לב: מקבלת = מקבלת כפרמטר מבחוץ. אין לדרוש את הקלטים בתוך הפונקציה עצמה!\"\nכלומר `prompt` כותבים בתוכנית הראשית, ואת הערך שולחים לפונקציה בסוגריים.",
        "ru": "На листе заданий написано: «Обратите внимание: получает = получает параметром снаружи. Нельзя запрашивать ввод внутри самой функции!»\nТо есть prompt пишут в основной программе, а значение передают функции в скобках.",
        "en": "The exercise sheet says: \"Note: receives = receives as a parameter from outside. Do not ask for input inside the function itself!\"\nSo prompt goes in the main program, and the value is sent to the function in the brackets."
      },
      "math": [
        "let a = parseInt(prompt(\"Enter number\"));   // in the main program",
        "let b = parseInt(prompt(\"Enter number\"));",
        "bigger(a, b);                               // the values go in as parameters"
      ],
      "why": {
        "he": "פונקציה שמקבלת פרמטרים אפשר להפעיל עם כל ערך: מ־`prompt`, ממספר קבוע או מתוצאה של פונקציה אחרת. אם ה־`prompt` בפנים, היא טובה רק למקרה אחד.",
        "ru": "Функцию с параметрами можно запускать с любым значением: из prompt, с числом в коде или с результатом другой функции. Если prompt внутри, она годится только для одного случая.",
        "en": "A function with parameters can run with any value: from prompt, a fixed number, or another function result. If prompt is inside, it fits only one case."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "`return`: הפונקציה מחזירה תשובה",
        "ru": "return: функция возвращает ответ",
        "en": "return: the function gives back an answer"
      },
      "text": {
        "he": "בתרגיל 7 כתוב \"הפונקציה תחזיר את התוצאה, תישמר במשתנה ותודפס בתוכנית הראשית\". `return` שולח ערך החוצה, למקום שקרא לפונקציה. שם אפשר לשמור אותו במשתנה.",
        "ru": "В задании 7 написано: «функция вернёт результат, он сохранится в переменной и напечатается в основной программе». return отправляет значение наружу, туда, где функцию вызвали. Там его можно положить в переменную.",
        "en": "Exercise 7 says \"the function will return the result, it will be saved in a variable and printed in the main program\". return sends a value out, to the place that called the function. There you can store it in a variable."
      },
      "math": [
        "function plus(a, b) {",
        "    return a + b;",
        "}",
        "let result = plus(12, 4);",
        "console.log(\"result = \" + result);   // result = 16"
      ],
      "why": {
        "he": "`console.log` רק מציג. `return` נותן ערך שאפשר להמשיך לחשב איתו: `plus(2, 3) * 2`.",
        "ru": "console.log только показывает. return даёт значение, с которым можно считать дальше: plus(2, 3) * 2.",
        "en": "console.log only shows. return gives a value you can keep calculating with: plus(2, 3) * 2."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגילים 5–8 מהדף",
        "ru": "Задания 5–8 с листа",
        "en": "Exercises 5–8 from the sheet"
      },
      "text": {
        "he": "5. פונקציה שמקבלת שני מספרים ומדפיסה את הגדול.\n6. פונקציה שמקבלת שם, ואם אתה זכר או נקבה (`M` או `F`), ומדפיסה הודעה בלשון המתאימה. אם לא הוזן `M` או `F`, יודפס `ERROR`.\n7. מחשבון: 4 פונקציות, אחת לכל פעולה (`+ - * /`). מבקשים מהמשתמש שני מספרים וסימן. הפונקציה מחזירה את התוצאה.\n8. תוכנית שמקבלת מספר ומפעילה שתי פונקציות: אחת בודקת זוגי/אי־זוגי, השנייה מדפיסה את המחלקים שלו, ואם אין, מדפיסה שהוא ראשוני.",
        "ru": "5. Функция получает два числа и печатает большее.\n6. Функция получает имя и пол (M или F) и печатает приветствие в нужном роде. Если ввели не M и не F, печатается ERROR.\n7. Калькулятор: 4 функции, по одной на действие (+ - * /). Просим у пользователя два числа и знак. Функция возвращает результат.\n8. Программа получает число и запускает две функции: одна проверяет чётное/нечётное, вторая печатает его делители, а если их нет, печатает, что число простое.",
        "en": "5. A function gets two numbers and prints the bigger.\n6. A function gets a name and a gender (M or F) and prints a greeting in the right form. If neither M nor F was typed, ERROR is printed.\n7. Calculator: 4 functions, one per operation (+ - * /). Ask the user for two numbers and a sign. The function returns the result.\n8. A program gets a number and runs two functions: one checks even/odd, the other prints its divisors, and if there are none, prints that it is prime."
      },
      "math": [
        "function evenOdd(n) {",
        "    if (n % 2 == 0) console.log(n + \" is even\");",
        "    else console.log(n + \" is odd\");",
        "}",
        "function divisors(n) {",
        "    let count = 0;",
        "    for (let i = 2; i < n; i++) {",
        "        if (n % i == 0) {",
        "            console.log(i);",
        "            count++;",
        "        }",
        "    }",
        "    if (count == 0) console.log(n + \" is prime\");",
        "}",
        "let n = parseInt(prompt(\"Enter number\"));",
        "evenOdd(n);",
        "divisors(n);"
      ],
      "why": {
        "he": "בתרגיל 8 בדף כתוב \"כפולות מ־1 עד עצמו\", אבל לפי \"אם אין, הוא ראשוני\" הכוונה למחלקים: מספרים שהוא מתחלק בהם בלי שארית. בפתרון למטה בודקים מ־`2` עד `n − 1` (הפתרון שלי).",
        "ru": "В задании 8 на листе написано «кратные от 1 до самого числа», но по фразе «если нет, число простое» имеются в виду делители: числа, на которые оно делится без остатка. В решении ниже проверяем от 2 до n − 1 (решение моё).",
        "en": "Exercise 8 on the sheet says \"multiples from 1 to itself\", but from \"if none, it is prime\" it means divisors: numbers it divides by with no remainder. The solution below checks from 2 to n − 1 (my solution)."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "פונקציה",
        "ru": "Функция",
        "en": "Function"
      },
      "text": {
        "he": "כותבים פעם אחת, קוראים בשם: `myFirstFunc();`",
        "ru": "Пишешь один раз, вызываешь по имени: myFirstFunc();",
        "en": "Write once, call by name: myFirstFunc();"
      }
    },
    {
      "title": {
        "he": "פרמטרים",
        "ru": "Параметры",
        "en": "Parameters"
      },
      "text": {
        "he": "נכנסים לפי הסדר: `f(10, \"Dog\")` → `temp = 10`.",
        "ru": "Идут по порядку: f(10, \"Dog\") → temp = 10.",
        "en": "Go in by order: f(10, \"Dog\") → temp = 10."
      }
    },
    {
      "title": {
        "he": "`return`",
        "ru": "return",
        "en": "return"
      },
      "text": {
        "he": "מחזיר ערך למי שקרא. `console.log` רק מציג.",
        "ru": "Возвращает значение тому, кто вызвал. console.log только показывает.",
        "en": "Gives a value back to the caller. console.log only shows."
      }
    },
    {
      "title": {
        "he": "קלט בחוץ",
        "ru": "Ввод снаружи",
        "en": "Input outside"
      },
      "text": {
        "he": "`prompt` בתוכנית הראשית, לא בתוך הפונקציה.",
        "ru": "prompt в основной программе, не внутри функции.",
        "en": "prompt in the main program, not inside the function."
      }
    }
  ],
  "tasks": {
    "groups": {
      "warm": {
        "he": "תרגילים 1–4",
        "ru": "Задания 1–4",
        "en": "Exercises 1–4"
      },
      "func": {
        "he": "פונקציות",
        "ru": "Функции",
        "en": "Functions"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "warm",
        "label": {
          "he": "מספרים ביניהם",
          "ru": "Числа между",
          "en": "Numbers between"
        },
        "kind": "number",
        "text": {
          "he": "תרגיל 1. הקוד:\n```\nlet a = parseInt(prompt(\"Enter first number\"));\nlet b = parseInt(prompt(\"Enter second number\"));\nfor (let i = a; i < b; i++) {\n    console.log(i);\n}\n```\nהקלידו `3` ואחר כך `8`. כמה מספרים יודפסו?",
          "ru": "Задание 1. Код:\n```\nlet a = parseInt(prompt(\"Enter first number\"));\nlet b = parseInt(prompt(\"Enter second number\"));\nfor (let i = a; i < b; i++) {\n    console.log(i);\n}\n```\nВвели 3, потом 8. Сколько чисел напечатается?",
          "en": "Exercise 1. The code:\n```\nlet a = parseInt(prompt(\"Enter first number\"));\nlet b = parseInt(prompt(\"Enter second number\"));\nfor (let i = a; i < b; i++) {\n    console.log(i);\n}\n```\nThey typed 3, then 8. How many numbers are printed?"
        },
        "example": {
          "he": "עם `10` ו־`13`: `10, 11, 12`, כלומר 3 מספרים.",
          "ru": "С 10 и 13: 10, 11, 12, то есть 3 числа.",
          "en": "With 10 and 13: 10, 11, 12, so 3 numbers."
        },
        "answer": {
          "value": "5"
        },
        "hints": [
          {
            "he": "`i` מתחיל ב־`3`. האם `8` מודפס? `8 < 8`?",
            "ru": "i начинается с 3. Печатается ли 8? 8 < 8?",
            "en": "i starts at 3. Is 8 printed? 8 < 8?"
          }
        ],
        "solution": [
          "3, 4, 5, 6, 7",
          {
            "he": "`8 < 8` לא נכון, אז עוצרים",
            "ru": "8 < 8 ложно, останавливаемся",
            "en": "8 < 8 is false, stop"
          },
          {
            "he": "תשובה: 5",
            "ru": "Ответ: 5",
            "en": "Answer: 5"
          }
        ]
      },
      {
        "id": "t2",
        "group": "warm",
        "label": {
          "he": "סכום עד 0",
          "ru": "Сумма до 0",
          "en": "Sum until 0"
        },
        "kind": "number",
        "text": {
          "he": "תרגיל 2. המשתמש מקליד: `4`, `6`, `10`, `0`. מה הסכום שיודפס?",
          "ru": "Задание 2. Пользователь вводит: 4, 6, 10, 0. Какую сумму напечатает программа?",
          "en": "Exercise 2. The user types: 4, 6, 10, 0. What sum is printed?"
        },
        "example": {
          "he": "`1`, `2`, `0` נותן `3`.",
          "ru": "1, 2, 0 даёт 3.",
          "en": "1, 2, 0 gives 3."
        },
        "answer": {
          "value": "20"
        },
        "hints": [
          {
            "he": "ה־`0` רק עוצר את הלולאה, הוא לא נספר.",
            "ru": "0 только останавливает цикл, его не считают.",
            "en": "The 0 only stops the loop, it is not added."
          }
        ],
        "solution": [
          "4 + 6 = 10",
          "10 + 10 = 20",
          {
            "he": "`0` → עצירה",
            "ru": "0 → стоп",
            "en": "0 → stop"
          },
          {
            "he": "תשובה: 20",
            "ru": "Ответ: 20",
            "en": "Answer: 20"
          }
        ]
      },
      {
        "id": "t3",
        "group": "warm",
        "label": {
          "he": "תשלום חודשי",
          "ru": "Ежемесячный платёж",
          "en": "Monthly payment"
        },
        "kind": "number",
        "text": {
          "he": "תרגיל 3. אוטו ב־`120000`, ב־`10` תשלומים. כמה כל תשלום?",
          "ru": "Задание 3. Машина за 120000, на 10 платежей. Сколько каждый платёж?",
          "en": "Exercise 3. A car for 120000, in 10 payments. How much is each payment?"
        },
        "example": {
          "he": "`120000` ב־`8` תשלומים: `15000`.",
          "ru": "120000 на 8 платежей: 15000.",
          "en": "120000 in 8 payments: 15000."
        },
        "answer": {
          "value": "12000"
        },
        "hints": [
          {
            "he": "מחלקים את המחיר במספר התשלומים.",
            "ru": "Делим цену на количество платежей.",
            "en": "Divide the price by the number of payments."
          }
        ],
        "solution": [
          "120000 / 10 = 12000",
          {
            "he": "תשובה: 12000",
            "ru": "Ответ: 12000",
            "en": "Answer: 12000"
          }
        ]
      },
      {
        "id": "t4",
        "group": "warm",
        "label": {
          "he": "כמה נשאר",
          "ru": "Сколько осталось",
          "en": "How much is left"
        },
        "kind": "number",
        "text": {
          "he": "תרגיל 4. אותו אוטו, 10 תשלומים. כמה נשאר לשלם אחרי התשלום השלישי?",
          "ru": "Задание 4. Та же машина, 10 платежей. Сколько осталось заплатить после третьего платежа?",
          "en": "Exercise 4. The same car, 10 payments. How much is left after the third payment?"
        },
        "example": {
          "he": "ב־8 תשלומים של `15000`: אחרי השני נשאר `90000`.",
          "ru": "При 8 платежах по 15000: после второго осталось 90000.",
          "en": "With 8 payments of 15000: after the second, 90000 is left."
        },
        "answer": {
          "value": "84000"
        },
        "hints": [
          {
            "he": "כל תשלום `12000`. מחסרים אותו 3 פעמים.",
            "ru": "Каждый платёж 12000. Вычесть его 3 раза.",
            "en": "Each payment is 12000. Subtract it 3 times."
          }
        ],
        "solution": [
          "120000 − 12000 = 108000",
          "108000 − 12000 = 96000",
          "96000 − 12000 = 84000",
          {
            "he": "תשובה: 84000",
            "ru": "Ответ: 84000",
            "en": "Answer: 84000"
          }
        ]
      },
      {
        "id": "t5",
        "group": "func",
        "label": {
          "he": "כמה פעמים",
          "ru": "Сколько раз",
          "en": "How many times"
        },
        "kind": "number",
        "text": {
          "he": "```\nfunction myFirstFunc() {\n    let temp = 6;\n    if (temp % 2 == 0)\n        console.log(\"temp is even\");\n    console.log(\"ping lalala\");\n}\n\nfor (let i = 0; i < 20; i++)\n    myFirstFunc();\n```\nכמה פעמים יודפס `ping lalala`?",
          "ru": "```\nfunction myFirstFunc() {\n    let temp = 6;\n    if (temp % 2 == 0)\n        console.log(\"temp is even\");\n    console.log(\"ping lalala\");\n}\n\nfor (let i = 0; i < 20; i++)\n    myFirstFunc();\n```\nСколько раз напечатается ping lalala?",
          "en": "```\nfunction myFirstFunc() {\n    let temp = 6;\n    if (temp % 2 == 0)\n        console.log(\"temp is even\");\n    console.log(\"ping lalala\");\n}\n\nfor (let i = 0; i < 20; i++)\n    myFirstFunc();\n```\nHow many times is ping lalala printed?"
        },
        "example": {
          "he": "`i < 3` נותן 3 קריאות.",
          "ru": "i < 3 даёт 3 вызова.",
          "en": "i < 3 gives 3 calls."
        },
        "answer": {
          "value": "20"
        },
        "hints": [
          {
            "he": "כל סיבוב של הלולאה הוא קריאה אחת.",
            "ru": "Каждый круг цикла это один вызов.",
            "en": "Each loop round is one call."
          }
        ],
        "solution": [
          {
            "he": "`i` מ־`0` עד `19`: 20 סיבובים",
            "ru": "i от 0 до 19: 20 кругов",
            "en": "i from 0 to 19: 20 rounds"
          },
          {
            "he": "תשובה: 20",
            "ru": "Ответ: 20",
            "en": "Answer: 20"
          }
        ]
      },
      {
        "id": "t6",
        "group": "func",
        "label": {
          "he": "שבע וחתול",
          "ru": "7 и Cat",
          "en": "7 and Cat"
        },
        "kind": "number",
        "text": {
          "he": "```\nfunction myFirstFunc(temp, str) {\n    console.log(\"temp = \" + temp);\n    console.log(\"str = \" + str);\n    if (temp % 2 == 0)\n        console.log(\"temp is even\");\n    console.log(\"ping lalala\");\n}\n\nmyFirstFunc(7, \"Cat\");\n```\nכמה שורות יודפסו?",
          "ru": "```\nfunction myFirstFunc(temp, str) {\n    console.log(\"temp = \" + temp);\n    console.log(\"str = \" + str);\n    if (temp % 2 == 0)\n        console.log(\"temp is even\");\n    console.log(\"ping lalala\");\n}\n\nmyFirstFunc(7, \"Cat\");\n```\nСколько строк напечатается?",
          "en": "```\nfunction myFirstFunc(temp, str) {\n    console.log(\"temp = \" + temp);\n    console.log(\"str = \" + str);\n    if (temp % 2 == 0)\n        console.log(\"temp is even\");\n    console.log(\"ping lalala\");\n}\n\nmyFirstFunc(7, \"Cat\");\n```\nHow many lines are printed?"
        },
        "example": {
          "he": "`myFirstFunc(10, \"Dog\")`: `10 % 2 = 0`, אז 4 שורות.",
          "ru": "myFirstFunc(10, \"Dog\"): 10 % 2 = 0, значит 4 строки.",
          "en": "myFirstFunc(10, \"Dog\"): 10 % 2 = 0, so 4 lines."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "`7 % 2` שווה `0`?",
            "ru": "7 % 2 равно 0?",
            "en": "Is 7 % 2 equal to 0?"
          }
        ],
        "solution": [
          "temp = 7",
          "str = Cat",
          {
            "he": "`7 % 2 = 1` → לא זוגי, השורה לא מודפסת",
            "ru": "7 % 2 = 1 → не чётное, строка не печатается",
            "en": "7 % 2 = 1 → not even, line not printed"
          },
          "ping lalala",
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "t7",
        "group": "func",
        "label": {
          "he": "סדר הפוך",
          "ru": "Перепутанный порядок",
          "en": "Swapped order"
        },
        "kind": "text",
        "text": {
          "he": "אותה פונקציה. מה תהיה השורה הראשונה של `myFirstFunc(\"Mouse\", 20);`?",
          "ru": "Та же функция. Какой будет первая строка у myFirstFunc(\"Mouse\", 20);?",
          "en": "The same function. What is the first line of myFirstFunc(\"Mouse\", 20);?"
        },
        "example": {
          "he": "`myFirstFunc(\"Cat\", 7)` מדפיס קודם `temp = Cat`.",
          "ru": "myFirstFunc(\"Cat\", 7) сначала печатает temp = Cat.",
          "en": "myFirstFunc(\"Cat\", 7) first prints temp = Cat."
        },
        "answer": {
          "accept": [
            "temp = Mouse",
            "temp =Mouse",
            "temp=Mouse"
          ]
        },
        "hints": [
          {
            "he": "הערך הראשון נכנס לפרמטר הראשון, `temp`.",
            "ru": "Первое значение попадает в первый параметр, temp.",
            "en": "The first value goes into the first parameter, temp."
          }
        ],
        "solution": [
          "temp = \"Mouse\",  str = 20",
          "\"temp = \" + \"Mouse\"",
          {
            "he": "תשובה: `temp = Mouse`",
            "ru": "Ответ: temp = Mouse",
            "en": "Answer: temp = Mouse"
          }
        ]
      },
      {
        "id": "t8",
        "group": "func",
        "label": {
          "he": "מחשבון",
          "ru": "Калькулятор",
          "en": "Calculator"
        },
        "kind": "number",
        "text": {
          "he": "תרגיל 7 (פתרון אפשרי):\n```\nfunction plus(a, b) { return a + b; }\nfunction minus(a, b) { return a - b; }\nfunction mult(a, b) { return a * b; }\nfunction divide(a, b) { return a / b; }\n\nlet x = parseInt(prompt(\"Enter number\"));\nlet y = parseInt(prompt(\"Enter number\"));\nlet sign = prompt(\"Enter + - * /\");\nlet result;\nif (sign == \"+\") result = plus(x, y);\nelse if (sign == \"-\") result = minus(x, y);\nelse if (sign == \"*\") result = mult(x, y);\nelse result = divide(x, y);\nconsole.log(\"result = \" + result);\n```\nהמשתמש הקליד `12`, `4`, `/`. מה המספר בתוצאה?",
          "ru": "Задание 7 (возможное решение):\n```\nfunction plus(a, b) { return a + b; }\nfunction minus(a, b) { return a - b; }\nfunction mult(a, b) { return a * b; }\nfunction divide(a, b) { return a / b; }\n\nlet x = parseInt(prompt(\"Enter number\"));\nlet y = parseInt(prompt(\"Enter number\"));\nlet sign = prompt(\"Enter + - * /\");\nlet result;\nif (sign == \"+\") result = plus(x, y);\nelse if (sign == \"-\") result = minus(x, y);\nelse if (sign == \"*\") result = mult(x, y);\nelse result = divide(x, y);\nconsole.log(\"result = \" + result);\n```\nПользователь ввёл 12, 4, /. Какое число в результате?",
          "en": "Exercise 7 (a possible solution):\n```\nfunction plus(a, b) { return a + b; }\nfunction minus(a, b) { return a - b; }\nfunction mult(a, b) { return a * b; }\nfunction divide(a, b) { return a / b; }\n\nlet x = parseInt(prompt(\"Enter number\"));\nlet y = parseInt(prompt(\"Enter number\"));\nlet sign = prompt(\"Enter + - * /\");\nlet result;\nif (sign == \"+\") result = plus(x, y);\nelse if (sign == \"-\") result = minus(x, y);\nelse if (sign == \"*\") result = mult(x, y);\nelse result = divide(x, y);\nconsole.log(\"result = \" + result);\n```\nThe user typed 12, 4, /. What number is in the result?"
        },
        "example": {
          "he": "`12`, `4`, `-` נותן `8`.",
          "ru": "12, 4, - даёт 8.",
          "en": "12, 4, - gives 8."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "איזה ענף נבחר כשהסימן `/`?",
            "ru": "Какая ветка выбирается при знаке /?",
            "en": "Which branch is chosen when the sign is /?"
          }
        ],
        "solution": [
          {
            "he": "הסימן לא `+`, לא `-`, לא `*` → `else`",
            "ru": "Знак не +, не -, не * → else",
            "en": "The sign is not +, -, * → else"
          },
          "divide(12, 4) = 12 / 4 = 3",
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "t9",
        "group": "func",
        "label": {
          "he": "מחלקים",
          "ru": "Делители",
          "en": "Divisors"
        },
        "kind": "number",
        "text": {
          "he": "תרגיל 8 (פתרון אפשרי):\n```\nfunction evenOdd(n) {\n    if (n % 2 == 0) console.log(n + \" is even\");\n    else console.log(n + \" is odd\");\n}\nfunction divisors(n) {\n    let count = 0;\n    for (let i = 2; i < n; i++) {\n        if (n % i == 0) {\n            console.log(i);\n            count++;\n        }\n    }\n    if (count == 0) console.log(n + \" is prime\");\n}\nlet n = parseInt(prompt(\"Enter number\"));\nevenOdd(n);\ndivisors(n);\n```\nהקלידו `12`. כמה מספרים תדפיס `divisors`?",
          "ru": "Задание 8 (возможное решение):\n```\nfunction evenOdd(n) {\n    if (n % 2 == 0) console.log(n + \" is even\");\n    else console.log(n + \" is odd\");\n}\nfunction divisors(n) {\n    let count = 0;\n    for (let i = 2; i < n; i++) {\n        if (n % i == 0) {\n            console.log(i);\n            count++;\n        }\n    }\n    if (count == 0) console.log(n + \" is prime\");\n}\nlet n = parseInt(prompt(\"Enter number\"));\nevenOdd(n);\ndivisors(n);\n```\nВвели 12. Сколько чисел напечатает divisors?",
          "en": "Exercise 8 (a possible solution):\n```\nfunction evenOdd(n) {\n    if (n % 2 == 0) console.log(n + \" is even\");\n    else console.log(n + \" is odd\");\n}\nfunction divisors(n) {\n    let count = 0;\n    for (let i = 2; i < n; i++) {\n        if (n % i == 0) {\n            console.log(i);\n            count++;\n        }\n    }\n    if (count == 0) console.log(n + \" is prime\");\n}\nlet n = parseInt(prompt(\"Enter number\"));\nevenOdd(n);\ndivisors(n);\n```\n12 was typed. How many numbers does divisors print?"
        },
        "example": {
          "he": "עם `7`: אף מספר מ־`2` עד `6` לא מחלק, אז מודפס `7 is prime`.",
          "ru": "С 7: ни одно число от 2 до 6 не делит, поэтому печатается 7 is prime.",
          "en": "With 7: no number from 2 to 6 divides it, so 7 is prime is printed."
        },
        "answer": {
          "value": "4"
        },
        "hints": [
          {
            "he": "בודקים את `2` עד `11`: באילו `12` מתחלק בלי שארית?",
            "ru": "Проверяем от 2 до 11: на какие 12 делится без остатка?",
            "en": "Check 2 to 11: which ones divide 12 with no remainder?"
          }
        ],
        "solution": [
          "12 % 2 = 0,  12 % 3 = 0,  12 % 4 = 0,  12 % 6 = 0",
          {
            "he": "השאר נותנים שארית",
            "ru": "Остальные дают остаток",
            "en": "The rest give a remainder"
          },
          "2, 3, 4, 6",
          {
            "he": "תשובה: 4",
            "ru": "Ответ: 4",
            "en": "Answer: 4"
          }
        ]
      },
      {
        "id": "t10",
        "group": "func",
        "label": {
          "he": "משתנה מחוץ לפונקציה",
          "ru": "Переменная снаружи функции",
          "en": "A variable outside the function"
        },
        "kind": "choice",
        "text": {
          "he": "מה יקרה כשמריצים?\n```\nfunction test(x) {\n    let num = x * 2;\n    console.log(\"num = \" + num);\n}\ntest(5);\nconsole.log(num);\n```",
          "ru": "Что будет при запуске?\n```\nfunction test(x) {\n    let num = x * 2;\n    console.log(\"num = \" + num);\n}\ntest(5);\nconsole.log(num);\n```",
          "en": "What happens when it runs?\n```\nfunction test(x) {\n    let num = x * 2;\n    console.log(\"num = \" + num);\n}\ntest(5);\nconsole.log(num);\n```"
        },
        "options": [
          {
            "he": "`num = 10` ואז `10`",
            "ru": "num = 10, потом 10",
            "en": "num = 10, then 10"
          },
          {
            "he": "`num = 10` ואז שגיאה",
            "ru": "num = 10, потом ошибка",
            "en": "num = 10, then an error"
          },
          {
            "he": "רק שגיאה, בלי הדפסה",
            "ru": "Только ошибка, без печати",
            "en": "Only an error, nothing printed"
          }
        ],
        "example": {
          "he": "אם בפונקציה `let num = x + 1` וקוראים `test(3)`, מודפס `num = 4`, ואחריו אותה שגיאה מחוץ לפונקציה.",
          "ru": "Если в функции let num = x + 1 и вызвать test(3), напечатается num = 4, а потом та же ошибка снаружи.",
          "en": "If the function has let num = x + 1 and you call test(3), num = 4 is printed, then the same error outside."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "מה מדפיסה הקריאה `test(5)`?",
            "ru": "Что печатает вызов test(5)?",
            "en": "What does the call test(5) print?"
          },
          {
            "he": "איפה נוצר `num`, ואיפה מנסים להדפיס אותו?",
            "ru": "Где создан num и где его пытаются напечатать?",
            "en": "Where is num created, and where do we try to print it?"
          }
        ],
        "solution": [
          {
            "he": "`test(5)` מדפיס `num = 10`",
            "ru": "test(5) печатает num = 10",
            "en": "test(5) prints num = 10"
          },
          {
            "he": "`num` נוצר בתוך הפונקציה ונעלם בסופה",
            "ru": "num создан внутри функции и пропал в её конце",
            "en": "num was created inside the function and is gone at its end"
          },
          {
            "he": "`console.log(num)` בחוץ: שגיאה `num is not defined`",
            "ru": "console.log(num) снаружи: ошибка num is not defined",
            "en": "console.log(num) outside: error num is not defined"
          },
          {
            "he": "תשובה: `num = 10` ואז שגיאה",
            "ru": "Ответ: num = 10, потом ошибка",
            "en": "Answer: num = 10, then an error"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "ערך מוחזר בחשבון",
          "ru": "return в счёте",
          "en": "return in a calculation"
        },
        "kind": "number",
        "text": {
          "he": "מה יודפס?\n```\nfunction add(a, b) {\n    return a + b;\n}\nconsole.log(add(2, 3) * 2);\n```",
          "ru": "Что напечатается?\n```\nfunction add(a, b) {\n    return a + b;\n}\nconsole.log(add(2, 3) * 2);\n```",
          "en": "What is printed?\n```\nfunction add(a, b) {\n    return a + b;\n}\nconsole.log(add(2, 3) * 2);\n```"
        },
        "example": {
          "he": "`add(1, 1) * 3` נותן `6`.",
          "ru": "add(1, 1) * 3 даёт 6.",
          "en": "add(1, 1) * 3 gives 6."
        },
        "answer": {
          "value": "10"
        },
        "hints": [
          {
            "he": "קודם `add(2, 3)` מחזיר ערך, ואז כופלים.",
            "ru": "Сначала add(2, 3) возвращает значение, потом умножаем.",
            "en": "First add(2, 3) returns a value, then multiply."
          }
        ],
        "solution": [
          "add(2, 3) = 5",
          "5 × 2 = 10",
          {
            "he": "תשובה: 10",
            "ru": "Ответ: 10",
            "en": "Answer: 10"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "פרמטר טקסט",
          "ru": "Параметр-текст",
          "en": "Text parameter"
        },
        "kind": "text",
        "text": {
          "he": "מה תהיה השורה השנייה?\n```\nfunction show(x) {\n    console.log(\"x = \" + x);\n}\nshow(4);\nshow(\"4\" + 1);\n```",
          "ru": "Какой будет вторая строка?\n```\nfunction show(x) {\n    console.log(\"x = \" + x);\n}\nshow(4);\nshow(\"4\" + 1);\n```",
          "en": "What is the second line?\n```\nfunction show(x) {\n    console.log(\"x = \" + x);\n}\nshow(4);\nshow(\"4\" + 1);\n```"
        },
        "example": {
          "he": "`show(\"2\" + 2)` מדפיס `x = 22`.",
          "ru": "show(\"2\" + 2) печатает x = 22.",
          "en": "show(\"2\" + 2) prints x = 22."
        },
        "answer": {
          "accept": [
            "x = 41",
            "x =41",
            "x=41"
          ]
        },
        "hints": [
          {
            "he": "`\"4\" + 1`: טקסט ועוד מספר.",
            "ru": "\"4\" + 1: текст плюс число.",
            "en": "\"4\" + 1: text plus a number."
          }
        ],
        "solution": [
          "\"4\" + 1  →  \"41\"",
          "show(\"41\")  →  x = 41",
          {
            "he": "תשובה: `x = 41`",
            "ru": "Ответ: x = 41",
            "en": "Answer: x = 41"
          }
        ]
      }
    ]
  }
};
