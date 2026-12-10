/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value in this file was checked by running the code in Node.js (prompt replaced by fixed inputs). */
window.LESSONS = window.LESSONS || {};
window.LESSONS["fullstack-2026-11-18"] = {
  "id": "fullstack-2026-11-18",
  "subject": "fullstack",
  "date": "2026-11-18",
  "title": {
    "he": "`JavaScript`: צעדים ראשונים",
    "ru": "JavaScript: первые шаги",
    "en": "JavaScript: first steps"
  },
  "summary": {
    "he": "בבוקר: סיום התרגיל המסכם ב־`HTML` ו־`CSS` (טופס הרשמה). אחר כך התחלנו `JavaScript`: קובץ נפרד, `console.log`, `let`, `prompt`, למה `5` ו־`7` נותנים `57`, `parseInt`, חילוק עם נקודה ובלי, ו־`if / else`.",
    "ru": "Утром доделывали итоговое задание по HTML и CSS (форма регистрации). Потом начали JavaScript: отдельный файл, console.log, let, prompt, почему 5 и 7 дают 57, parseInt, деление с точкой и без и if / else.",
    "en": "In the morning we finished the HTML and CSS summary project (a sign-up form). Then we started JavaScript: a separate file, console.log, let, prompt, why 5 and 7 give 57, parseInt, division with and without a decimal point, and if / else."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "בוקר: התרגיל המסכם וטופס הרשמה",
        "ru": "Утро: итоговое задание и форма регистрации",
        "en": "Morning: the summary project and a sign-up form"
      },
      "text": {
        "he": "רוב הבוקר עבדנו לבד על התרגיל המסכם: אתר עם דף הרשמה. בטופס: `label`, ו־`input` מסוגים שונים: `text`, `email`, `password`, ועם `required` אי אפשר לשלוח שדה ריק.\nטיפים מהשיעור: `width` הוא רוחב הקופסה, לא גודל האותיות (לזה `font-size`). `box-shadow` הוא צל של קופסה, `text-shadow` צל של אותיות. `margin: auto` שם קופסה באמצע.",
        "ru": "Большую часть утра сами делали итоговое задание: сайт со страницей регистрации. В форме: label и input разных типов: text, email, password, а с required пустое поле не отправить.\nПодсказки с урока: width это ширина коробки, а не размер букв (для этого font-size). box-shadow это тень коробки, text-shadow тень букв. margin: auto ставит коробку по центру.",
        "en": "Most of the morning we worked alone on the summary project: a site with a sign-up page. In the form: label and input of different types: text, email, password, and with required an empty field cannot be sent.\nTips from the lesson: width is the width of the box, not the size of the letters (that is font-size). box-shadow is a box shadow, text-shadow is a letter shadow. margin: auto puts a box in the middle."
      },
      "math": [
        "<form>",
        "  <label>Email</label>",
        "  <input type=\"email\" required>",
        "  <label>Password</label>",
        "  <input type=\"password\" required>",
        "  <input type=\"submit\" value=\"Register\">",
        "</form>"
      ],
      "why": {
        "he": "`type` של השדה קובע מה מותר לכתוב: שדה `email` לא יקבל טקסט בלי `@`. לכן לשם משתמש בוחרים `text`, ולסיסמה `password` כדי שהאותיות יוסתרו.",
        "ru": "type поля решает, что в него можно написать: поле email не примет текст без @. Поэтому для имени пользователя берут text, а для пароля password, чтобы буквы были скрыты.",
        "en": "The field type decides what may be typed: an email field will not accept text without @. So for a user name use text, and for a password use password so the letters are hidden."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "`JavaScript` בקובץ נפרד",
        "ru": "JavaScript в отдельном файле",
        "en": "JavaScript in a separate file"
      },
      "text": {
        "he": "כמו ש־`CSS` בקובץ משלו, גם `JavaScript`. יוצרים קובץ `script.js` ליד ה־`html`, ומחברים אותו בסוף ה־`body`, ממש לפני `</body>`.",
        "ru": "Как CSS лежит в своём файле, так и JavaScript. Рядом с html создаёшь файл script.js и подключаешь его в самом конце body, прямо перед </body>.",
        "en": "Just like CSS has its own file, so does JavaScript. Create script.js next to the html and connect it at the very end of body, right before </body>."
      },
      "math": [
        "<body>",
        "  ...",
        "  <script src=\"script.js\"></script>",
        "</body>"
      ],
      "why": {
        "he": "הדפדפן קורא את הדף מלמעלה למטה. כשהוא מגיע ל־`script` בסוף, כל ה־`HTML` כבר על המסך.",
        "ru": "Браузер читает страницу сверху вниз. Когда он доходит до script в конце, весь HTML уже стоит на странице.",
        "en": "The browser reads the page top to bottom. When it reaches the script at the end, all the HTML is already on the page."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`console.log` זה `System.out.println`",
        "ru": "console.log — это System.out.println",
        "en": "console.log is System.out.println"
      },
      "text": {
        "he": "`console.log(\"Hello World\")` מדפיס, אבל לא בדף אלא בקונסול של הדפדפן: `F12`, לשונית `Console`. המשתמש לא רואה את הקונסול, זה מקום למתכנת.",
        "ru": "console.log(\"Hello World\") печатает, но не на странице, а в консоли браузера: F12, вкладка Console. Пользователь консоль не видит, это место для программиста.",
        "en": "console.log(\"Hello World\") prints, but not on the page: in the browser console: F12, the Console tab. The user does not see the console, it is a place for the programmer."
      },
      "math": [
        "console.log(\"Hello World\");",
        "console.log(5 + 3);      // 8"
      ],
      "why": {
        "he": "בשיעור הזה הקונסול היה \"מגרש האימונים\" לכל הדוגמאות. בהמשך נכתוב לתוך הדף עצמו.",
        "ru": "На этом уроке консоль была «полигоном» для всех примеров. Позже будем писать в саму страницу.",
        "en": "In this lesson the console was the \"practice ground\" for all the examples. Later we will write into the page itself."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`let` במקום `int`",
        "ru": "let вместо int",
        "en": "let instead of int"
      },
      "text": {
        "he": "בשיעור ניסו לכתוב `int x = 5;` כמו ב־`Java` וקיבלו שגיאה. ב־`JavaScript` לא כותבים `int`, `double` או `String`. יש מילה אחת, `let`, ושמים בה מה שרוצים.",
        "ru": "На уроке попробовали написать int x = 5; как в Java и получили ошибку. В JavaScript не пишут int, double или String. Есть одно слово let, и в него кладут что угодно.",
        "en": "In class someone tried int x = 5; like in Java and got an error. In JavaScript you do not write int, double or String. There is one word, let, and you put anything in it."
      },
      "math": [
        "let x = 5;",
        "let y = 6.3;",
        "console.log(y + x);     // 11.3"
      ],
      "why": {
        "he": "`JavaScript` בודק את הסוג רק בזמן ריצה, לפי הערך. זה נוח, אבל בגלל זה יש הפתעות, כמו בצעד הבא.",
        "ru": "JavaScript смотрит на тип только во время работы, по значению. Это удобно, но из-за этого бывают сюрпризы, как в следующем шаге.",
        "en": "JavaScript looks at the type only while running, by the value. It is convenient, but it causes surprises, like in the next step."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`prompt` ומלכודת: `5` ו־`7` נותנים `57`",
        "ru": "prompt и ловушка: 5 и 7 дают 57",
        "en": "prompt and a trap: 5 and 7 give 57"
      },
      "text": {
        "he": "`prompt(\"Enter number\")` פותח חלון, האדם כותב, והתשובה נכנסת למשתנה. דומה ל־`Scanner`.\nבשיעור הקלידו `5` ו־`7` וקיבלו `57`. הסיבה: `prompt` תמיד מחזיר טקסט (`string`), גם אם הקלידו ספרות. ו־`+` בין טקסטים לא מחבר, אלא מדביק.",
        "ru": "prompt(\"Enter number\") открывает окошко, человек пишет, и ответ попадает в переменную. Похоже на Scanner.\nНа уроке ввели 5 и 7 и получили 57. Причина: prompt всегда отдаёт текст (string), даже если ввели цифры. А + у текста не складывает, а склеивает.",
        "en": "prompt(\"Enter number\") opens a box, the person types, and the answer goes into the variable. Like Scanner.\nIn class they typed 5 and 7 and got 57. The reason: prompt always returns text (a string), even if digits were typed. And + between texts does not add, it glues."
      },
      "math": [
        "let x = prompt(\"Enter number\");   // \"5\"",
        "let y = prompt(\"Enter number\");   // \"7\"",
        "console.log(x + y);               // 57"
      ],
      "why": {
        "he": "המורה קרא לזה החיסרון הכי גדול של `JavaScript`. ב־`Java` הקומפיילר היה עוצר אותנו, כאן זה רץ ונותן תוצאה לא נכונה בשקט.",
        "ru": "Учитель назвал это самым большим недостатком JavaScript. В Java компилятор бы нас остановил, а здесь всё работает и тихо даёт неверный ответ.",
        "en": "The teacher called this the biggest weakness of JavaScript. In Java the compiler would stop us; here it runs and quietly gives a wrong answer."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`parseInt` הופך טקסט למספר",
        "ru": "parseInt переводит текст в число",
        "en": "parseInt turns text into a number"
      },
      "text": {
        "he": "שתי דרכים, שתיהן נכונות. 1) משתנה חדש: `let xNum = parseInt(x);` 2) ישר, \"סוגריים פעמיים\": `let x = parseInt(prompt(\"Enter number\"));`\nקוראים מבפנים החוצה: קודם `prompt` שואל, אחר כך `parseInt` הופך למספר, ואז המספר נכנס ל־`x`.\n`parseFloat` עושה אותו דבר אבל משאיר את החלק העשרוני.",
        "ru": "Два способа, оба правильные. 1) Новая переменная: let xNum = parseInt(x); 2) Сразу, «скобки два раза»: let x = parseInt(prompt(\"Enter number\"));\nЧитается изнутри наружу: сначала prompt спрашивает, потом parseInt переводит в число, потом число кладётся в x.\nparseFloat делает то же самое, но оставляет дробную часть.",
        "en": "Two ways, both correct. 1) A new variable: let xNum = parseInt(x); 2) Directly, \"brackets twice\": let x = parseInt(prompt(\"Enter number\"));\nRead from the inside out: first prompt asks, then parseInt turns it into a number, then the number goes into x.\nparseFloat does the same but keeps the decimal part."
      },
      "math": [
        "let x = parseInt(prompt(\"Enter number\"));",
        "let y = parseInt(prompt(\"Enter number\"));",
        "console.log(x + y);        // 5, 7  →  12",
        "parseFloat(\"2.5\")   // 2.5",
        "parseInt(\"2.5\")     // 2"
      ],
      "why": {
        "he": "כשהערך הוא מספר, `+` מחבר. `parseInt(\"7.9\")` נותן `7`: הוא לוקח רק את החלק השלם. אם מקלידים אותיות, מקבלים `NaN`, כלומר \"לא מספר\" (זה לא היה בשיעור).",
        "ru": "Когда значение число, + складывает. parseInt(\"7.9\") даёт 7: берёт только целую часть. Если ввести буквы, получится NaN, «не число» (этого на уроке не было).",
        "en": "When the value is a number, + adds. parseInt(\"7.9\") gives 7: it takes only the whole part. If letters are typed you get NaN, \"not a number\" (this was not in class)."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל מהשיעור: סכום וחילוק",
        "ru": "Упражнение с урока: сумма и деление",
        "en": "Class exercise: sum and division"
      },
      "text": {
        "he": "התוכנית מקבלת 2 מספרים ומדפיסה סכום, אחר כך חילוק עם החלק העשרוני, ואז חילוק בלי נקודה.\nהבדל חשוב מ־`Java`: שם `8 / 5` של שני `int` נותן `1`. ב־`JavaScript` `8 / 5` תמיד נותן `1.6`. כדי להוריד את החלק העשרוני כתבו `parseInt(x / y)`.",
        "ru": "Программа получает 2 числа и печатает сумму, потом деление с дробной частью, потом деление без точки.\nВажное отличие от Java: там 8 / 5 у двух int даёт 1. В JavaScript 8 / 5 всегда даёт 1.6. Чтобы убрать дробную часть, писали parseInt(x / y).",
        "en": "The program gets 2 numbers and prints the sum, then the division with the decimal part, then the division without the point.\nAn important difference from Java: there 8 / 5 of two ints gives 1. In JavaScript 8 / 5 always gives 1.6. To drop the decimal part we wrote parseInt(x / y)."
      },
      "math": [
        "let x = parseInt(prompt(\"Enter number\"));   // 8",
        "let y = parseInt(prompt(\"Enter number\"));   // 5",
        "console.log(x + y);             // 13",
        "console.log(x / y);             // 1.6",
        "console.log(parseInt(x / y));   // 1"
      ],
      "why": {
        "he": "את `parseInt` שמים על התוצאה של החילוק, לא על המספרים לפניו. `5 / 3` נותן שבר גם אם `5` ו־`3` כבר שלמים.",
        "ru": "parseInt ставят на результат деления, а не на числа до него. 5 / 3 даёт дробь, даже если 5 и 3 уже целые.",
        "en": "parseInt goes on the result of the division, not on the numbers before it. 5 / 3 gives a fraction even if 5 and 3 are already whole."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "הדפסה עם טקסט: סוגריים!",
        "ru": "Вывод вместе с текстом: скобки!",
        "en": "Printing with text: brackets!"
      },
      "text": {
        "he": "`\"Sum = \" + x + y` עם `8` ו־`5` נותן `Sum = 85`. `JavaScript` הולך משמאל לימין: `\"Sum = \" + 8` כבר טקסט, ו־`+ 5` שוב מדביק. הסוגריים `(x + y)` מכריחים לחבר קודם.",
        "ru": "\"Sum = \" + x + y при 8 и 5 даёт Sum = 85. JavaScript идёт слева направо: \"Sum = \" + 8 это уже текст, и + 5 снова склеивает. Скобки (x + y) заставляют сначала сложить.",
        "en": "\"Sum = \" + x + y with 8 and 5 gives Sum = 85. JavaScript goes left to right: \"Sum = \" + 8 is already text, and + 5 glues again. The brackets (x + y) force the addition first."
      },
      "math": [
        "console.log(\"Sum = \" + x + y);     // Sum = 85",
        "console.log(\"Sum = \" + (x + y));   // Sum = 13"
      ],
      "why": {
        "he": "זו אותה מלכודת של הדבקה מהצעד הקודם, רק שהפעם הטקסט מגיע מאיתנו (מילת ההסבר), לא מ־`prompt`. (ההסבר הזה שלי, לא היה בשיעור.)",
        "ru": "Это та же ловушка склейки, только текст теперь наш (подпись), а не из prompt. (Это объяснение моё, на уроке не было.)",
        "en": "It is the same gluing trap, only now the text is ours (the label), not from prompt. (This explanation is mine, not from class.)"
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`if / else if / else`",
        "ru": "if / else if / else",
        "en": "if / else if / else"
      },
      "text": {
        "he": "בסוף השיעור: תנאים נכתבים בדיוק כמו ב־`Java`. רק `let` במקום `int`.",
        "ru": "В конце урока: условия пишутся так же, как в Java. Меняется только let вместо int.",
        "en": "At the end of the lesson: conditions are written exactly as in Java. Only let instead of int."
      },
      "math": [
        "let n = parseInt(prompt(\"Enter number\"));",
        "if (n > 0) {",
        "    console.log(\"Positive\");",
        "} else if (n < 0) {",
        "    console.log(\"Negative\");",
        "} else {",
        "    console.log(\"Zero\");",
        "}"
      ],
      "why": {
        "he": "מי שכבר יודע `if` ב־`Java` יודע גם כאן: אותה צורה, אותם סימני השוואה.",
        "ru": "Кто знает if в Java, знает и здесь: та же форма, те же знаки сравнения.",
        "en": "If you know if in Java you know it here: same shape, same comparison signs."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`console.log`",
        "ru": "console.log",
        "en": "console.log"
      },
      "text": {
        "he": "מדפיס לקונסול (`F12`).",
        "ru": "Печатает в консоль (F12).",
        "en": "Prints to the console (F12)."
      }
    },
    {
      "title": {
        "he": "`prompt` = טקסט",
        "ru": "prompt = текст",
        "en": "prompt = text"
      },
      "text": {
        "he": "`\"5\" + \"7\"` נותן `57`. לפני חשבון: `parseInt(...)`.",
        "ru": "\"5\" + \"7\" даёт 57. Перед счётом: parseInt(...).",
        "en": "\"5\" + \"7\" gives 57. Before maths: parseInt(...)."
      }
    },
    {
      "title": {
        "he": "חילוק",
        "ru": "Деление",
        "en": "Division"
      },
      "text": {
        "he": "`8 / 5` נותן `1.6`. בלי נקודה: `parseInt(8 / 5)` נותן `1`.",
        "ru": "8 / 5 даёт 1.6. Без точки: parseInt(8 / 5) даёт 1.",
        "en": "8 / 5 gives 1.6. Without the point: parseInt(8 / 5) gives 1."
      }
    },
    {
      "title": {
        "he": "סוגריים בהדפסה",
        "ru": "Скобки в выводе",
        "en": "Brackets when printing"
      },
      "text": {
        "he": "`\"Sum = \" + (x + y)`",
        "ru": "\"Sum = \" + (x + y)",
        "en": "\"Sum = \" + (x + y)"
      }
    }
  ],
  "tasks": {
    "groups": {
      "js": {
        "he": "תרגילים מהשיעור",
        "ru": "Задачи по уроку",
        "en": "Lesson exercises"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "js",
        "label": {
          "he": "5 ו־7",
          "ru": "5 и 7",
          "en": "5 and 7"
        },
        "kind": "number",
        "text": {
          "he": "מה יודפס?\n```\nlet x = prompt(\"Enter number\");\nlet y = prompt(\"Enter number\");\nconsole.log(x + y);\n```\nהקלידו `5`, ואחר כך `7`.",
          "ru": "Что напечатается?\n```\nlet x = prompt(\"Enter number\");\nlet y = prompt(\"Enter number\");\nconsole.log(x + y);\n```\nВвели 5, потом 7.",
          "en": "What is printed?\n```\nlet x = prompt(\"Enter number\");\nlet y = prompt(\"Enter number\");\nconsole.log(x + y);\n```\nThey typed 5, then 7."
        },
        "example": {
          "he": "עם `2` ו־`3`: `\"2\" + \"3\"` נותן `23`.",
          "ru": "С 2 и 3: \"2\" + \"3\" даёт 23.",
          "en": "With 2 and 3: \"2\" + \"3\" gives 23."
        },
        "answer": {
          "value": "57"
        },
        "hints": [
          {
            "he": "מה `prompt` מחזיר: מספר או טקסט?",
            "ru": "Что отдаёт prompt: число или текст?",
            "en": "What does prompt return: a number or text?"
          }
        ],
        "solution": [
          "x = \"5\",  y = \"7\"",
          "\"5\" + \"7\"  →  \"57\"",
          {
            "he": "תשובה: 57",
            "ru": "Ответ: 57",
            "en": "Answer: 57"
          }
        ]
      },
      {
        "id": "t2",
        "group": "js",
        "label": {
          "he": "עם המרה למספר",
          "ru": "С parseInt",
          "en": "With parseInt"
        },
        "kind": "number",
        "text": {
          "he": "אותה תוכנית, אבל עם `parseInt`:\n```\nlet x = parseInt(prompt(\"Enter number\"));\nlet y = parseInt(prompt(\"Enter number\"));\nconsole.log(x + y);\n```\nהקלידו `5`, ואחר כך `7`. מה יודפס?",
          "ru": "Та же программа, но с parseInt:\n```\nlet x = parseInt(prompt(\"Enter number\"));\nlet y = parseInt(prompt(\"Enter number\"));\nconsole.log(x + y);\n```\nВвели 5, потом 7. Что напечатается?",
          "en": "The same program with parseInt:\n```\nlet x = parseInt(prompt(\"Enter number\"));\nlet y = parseInt(prompt(\"Enter number\"));\nconsole.log(x + y);\n```\nThey typed 5, then 7. What is printed?"
        },
        "example": {
          "he": "עם `2` ו־`3`: `2 + 3 = 5`.",
          "ru": "С 2 и 3: 2 + 3 = 5.",
          "en": "With 2 and 3: 2 + 3 = 5."
        },
        "answer": {
          "value": "12"
        },
        "hints": [
          {
            "he": "`parseInt` הפך את הטקסט למספר. עכשיו `+` מחבר.",
            "ru": "parseInt превратил текст в число. Теперь + складывает.",
            "en": "parseInt turned the text into a number. Now + adds."
          }
        ],
        "solution": [
          "x = 5,  y = 7",
          "5 + 7 = 12",
          {
            "he": "תשובה: 12",
            "ru": "Ответ: 12",
            "en": "Answer: 12"
          }
        ]
      },
      {
        "id": "t3",
        "group": "js",
        "label": {
          "he": "חילוק",
          "ru": "Деление",
          "en": "Division"
        },
        "kind": "number",
        "text": {
          "he": "`x = 8`, `y = 5`. מה ידפיס `console.log(x / y);`?",
          "ru": "x = 8, y = 5. Что напечатает console.log(x / y);?",
          "en": "x = 8, y = 5. What does console.log(x / y); print?"
        },
        "example": {
          "he": "`7 / 2` נותן `3.5`.",
          "ru": "7 / 2 даёт 3.5.",
          "en": "7 / 2 gives 3.5."
        },
        "answer": {
          "value": "1.6"
        },
        "hints": [
          {
            "he": "ב־`JavaScript` החילוק לא חותך את השבר, גם בין מספרים שלמים.",
            "ru": "В JavaScript деление не отрезает дробь, даже у целых чисел.",
            "en": "In JavaScript division does not cut the fraction, even for whole numbers."
          }
        ],
        "solution": [
          "8 / 5 = 1.6",
          {
            "he": "תשובה: 1.6 (ב־`Java` עם `int` היה יוצא 1)",
            "ru": "Ответ: 1.6 (в Java с int было бы 1)",
            "en": "Answer: 1.6 (in Java with int it would be 1)"
          }
        ]
      },
      {
        "id": "t4",
        "group": "js",
        "label": {
          "he": "בלי נקודה",
          "ru": "Без точки",
          "en": "Without the point"
        },
        "kind": "number",
        "text": {
          "he": "מה ידפיס `console.log(parseInt(9 / 4));`?",
          "ru": "Что напечатает console.log(parseInt(9 / 4));?",
          "en": "What does console.log(parseInt(9 / 4)); print?"
        },
        "example": {
          "he": "`parseInt(7 / 2)`: `7 / 2 = 3.5`, ואז `3`.",
          "ru": "parseInt(7 / 2): 7 / 2 = 3.5, потом 3.",
          "en": "parseInt(7 / 2): 7 / 2 = 3.5, then 3."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "קודם מחשבים `9 / 4`, ואז `parseInt` זורק את מה שאחרי הנקודה.",
            "ru": "Сначала 9 / 4, потом parseInt отбрасывает всё после точки.",
            "en": "First 9 / 4, then parseInt drops everything after the point."
          }
        ],
        "solution": [
          "9 / 4 = 2.25",
          "parseInt(2.25) = 2",
          {
            "he": "תשובה: 2",
            "ru": "Ответ: 2",
            "en": "Answer: 2"
          }
        ]
      },
      {
        "id": "t5",
        "group": "js",
        "label": {
          "he": "הדפסה עם טקסט",
          "ru": "Sum =",
          "en": "Sum ="
        },
        "kind": "text",
        "text": {
          "he": "`x = 8`, `y = 5`. מה ידפיס `console.log(\"Sum = \" + x + y);`?",
          "ru": "x = 8, y = 5. Что напечатает console.log(\"Sum = \" + x + y);?",
          "en": "x = 8, y = 5. What does console.log(\"Sum = \" + x + y); print?"
        },
        "example": {
          "he": "עם `2` ו־`3`: `\"Sum = \" + 2 + 3` נותן `Sum = 23`, ו־`\"Sum = \" + (2 + 3)` נותן `Sum = 5`.",
          "ru": "С 2 и 3: \"Sum = \" + 2 + 3 даёт Sum = 23, а \"Sum = \" + (2 + 3) даёт Sum = 5.",
          "en": "With 2 and 3: \"Sum = \" + 2 + 3 gives Sum = 23, and \"Sum = \" + (2 + 3) gives Sum = 5."
        },
        "answer": {
          "accept": [
            "Sum = 85",
            "Sum =85",
            "Sum = 85"
          ]
        },
        "hints": [
          {
            "he": "הולכים משמאל לימין. מה זה `\"Sum = \" + 8`: מספר או טקסט?",
            "ru": "Идём слева направо. Что такое \"Sum = \" + 8: число или текст?",
            "en": "Go left to right. What is \"Sum = \" + 8: a number or text?"
          }
        ],
        "solution": [
          "\"Sum = \" + 8  →  \"Sum = 8\"",
          "\"Sum = 8\" + 5  →  \"Sum = 85\"",
          {
            "he": "תשובה: `Sum = 85`. נכון: `\"Sum = \" + (x + y)`",
            "ru": "Ответ: Sum = 85. Правильно: \"Sum = \" + (x + y)",
            "en": "Answer: Sum = 85. Correct: \"Sum = \" + (x + y)"
          }
        ]
      },
      {
        "id": "t6",
        "group": "js",
        "label": {
          "he": "פלוס, מינוס או אפס",
          "ru": "Плюс, минус или ноль",
          "en": "Plus, minus or zero"
        },
        "kind": "text",
        "text": {
          "he": "מה ידפיס הקוד אם הקלידו `-3`?\n```\nlet n = parseInt(prompt(\"Enter number\"));\nif (n > 0) {\n    console.log(\"Positive\");\n} else if (n < 0) {\n    console.log(\"Negative\");\n} else {\n    console.log(\"Zero\");\n}\n```",
          "ru": "Что напечатает код, если ввели -3?\n```\nlet n = parseInt(prompt(\"Enter number\"));\nif (n > 0) {\n    console.log(\"Positive\");\n} else if (n < 0) {\n    console.log(\"Negative\");\n} else {\n    console.log(\"Zero\");\n}\n```",
          "en": "What does the code print if -3 was typed?\n```\nlet n = parseInt(prompt(\"Enter number\"));\nif (n > 0) {\n    console.log(\"Positive\");\n} else if (n < 0) {\n    console.log(\"Negative\");\n} else {\n    console.log(\"Zero\");\n}\n```"
        },
        "example": {
          "he": "עם `0`: שני התנאים לא נכונים, ולכן `else`: `Zero`.",
          "ru": "С 0: оба условия ложны, поэтому else: Zero.",
          "en": "With 0: both conditions are false, so else: Zero."
        },
        "answer": {
          "accept": [
            "Negative"
          ]
        },
        "hints": [
          {
            "he": "`-3 > 0`? ואם לא, `-3 < 0`?",
            "ru": "-3 > 0? А если нет, -3 < 0?",
            "en": "-3 > 0? If not, -3 < 0?"
          }
        ],
        "solution": [
          "n = -3",
          "-3 > 0  false",
          "-3 < 0  true  →  Negative",
          {
            "he": "תשובה: `Negative`",
            "ru": "Ответ: Negative",
            "en": "Answer: Negative"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "טקסט ומספר",
          "ru": "Текст и число",
          "en": "Text and number"
        },
        "kind": "number",
        "text": {
          "he": "מה יודפס?\n```\nlet a = \"3\";\nlet b = 4;\nconsole.log(a + b);\n```",
          "ru": "Что напечатается?\n```\nlet a = \"3\";\nlet b = 4;\nconsole.log(a + b);\n```",
          "en": "What is printed?\n```\nlet a = \"3\";\nlet b = 4;\nconsole.log(a + b);\n```"
        },
        "example": {
          "he": "`\"1\" + 9` נותן `19`.",
          "ru": "\"1\" + 9 даёт 19.",
          "en": "\"1\" + 9 gives 19."
        },
        "answer": {
          "value": "34"
        },
        "hints": [
          {
            "he": "`a` בגרשיים, כלומר טקסט. מספיק שאחד מהשניים טקסט, ו־`+` מדביק.",
            "ru": "a в кавычках, значит текст. Достаточно, чтобы один был текстом, и + склеивает.",
            "en": "a is in quotes, so it is text. One text is enough for + to glue."
          }
        ],
        "solution": [
          "\"3\" + 4  →  \"34\"",
          {
            "he": "תשובה: 34",
            "ru": "Ответ: 34",
            "en": "Answer: 34"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "שבר למספר שלם",
          "ru": "parseInt у дроби",
          "en": "parseInt of a fraction"
        },
        "kind": "number",
        "text": {
          "he": "מה מחזיר `parseInt(\"7.9\")`?",
          "ru": "Что вернёт parseInt(\"7.9\")?",
          "en": "What does parseInt(\"7.9\") return?"
        },
        "example": {
          "he": "`parseInt(\"4.5\")` נותן `4`.",
          "ru": "parseInt(\"4.5\") даёт 4.",
          "en": "parseInt(\"4.5\") gives 4."
        },
        "answer": {
          "value": "7"
        },
        "hints": [
          {
            "he": "`parseInt` לא מעגל. הוא לוקח רק את החלק השלם.",
            "ru": "parseInt не округляет. Он берёт только целую часть.",
            "en": "parseInt does not round. It takes only the whole part."
          }
        ],
        "solution": [
          "\"7.9\"  →  7",
          {
            "he": "תשובה: 7 (לא 8)",
            "ru": "Ответ: 7 (не 8)",
            "en": "Answer: 7 (not 8)"
          }
        ]
      },
      {
        "id": "a3",
        "level": 2,
        "label": {
          "he": "כפל",
          "ru": "Умножение",
          "en": "Multiplication"
        },
        "kind": "number",
        "text": {
          "he": "מה יודפס?\n```\nlet a = parseInt(\"3\");\nlet b = 4;\nconsole.log(a * b);\n```",
          "ru": "Что напечатается?\n```\nlet a = parseInt(\"3\");\nlet b = 4;\nconsole.log(a * b);\n```",
          "en": "What is printed?\n```\nlet a = parseInt(\"3\");\nlet b = 4;\nconsole.log(a * b);\n```"
        },
        "example": {
          "he": "`parseInt(\"2\") * 5` נותן `10`.",
          "ru": "parseInt(\"2\") * 5 даёт 10.",
          "en": "parseInt(\"2\") * 5 gives 10."
        },
        "answer": {
          "value": "12"
        },
        "hints": [
          {
            "he": "אחרי `parseInt` הערך `3` הוא מספר.",
            "ru": "После parseInt значение 3 уже число.",
            "en": "After parseInt the value 3 is a number."
          }
        ],
        "solution": [
          "a = 3",
          "3 × 4 = 12",
          {
            "he": "תשובה: 12",
            "ru": "Ответ: 12",
            "en": "Answer: 12"
          }
        ]
      }
    ]
  }
};
