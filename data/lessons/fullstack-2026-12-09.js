/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every value in this file was checked by running the code in Node.js with a small stand-in for document.getElementById. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["fullstack-2026-12-09"] = {
  "id": "fullstack-2026-12-09",
  "subject": "fullstack",
  "date": "2026-12-09",
  "title": {
    "he": "`JavaScript` ו־`DOM`: משנים את הדף",
    "ru": "JavaScript и DOM: меняем страницу",
    "en": "JavaScript and the DOM: changing the page"
  },
  "summary": {
    "he": "מה זה `DOM`, `getElementById`, `innerText` ו־`style`, תרגיל `5 + 8 = 13`, לחיצה עם `onclick`, איפה שמים `<script>`, מתג עם דגל, תרגילים 1–2 (אוטו ומונה לחיצות), שדה `input` ו־`.value`, ותרגילים 3–6.",
    "ru": "Что такое DOM, getElementById, innerText и style, мини-задание 5 + 8 = 13, клик через onclick, где ставить <script>, переключатель с флагом, задания 1–2 (машина и счётчик кликов), поле input и .value, и задания 3–6.",
    "en": "What the DOM is, getElementById, innerText and style, the 5 + 8 = 13 mini task, clicks with onclick, where to put <script>, a toggle with a flag, exercises 1–2 (a car and a click counter), the input field and .value, and exercises 3–6."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "מה זה `DOM`",
        "ru": "Что такое DOM",
        "en": "What the DOM is"
      },
      "text": {
        "he": "`DOM` = `Document Object Model`. כשהדפדפן מציג `HTML`, הוא בונה ממנו עץ: `html`, בתוכו `head` ו־`body`, בתוך `body` למשל שני `div`, ובתוכם תגיות אחרות.\nדרך העץ הזה `JavaScript` מדבר עם הדף. מעכשיו לא רק מדפיסים לקונסול, אלא משנים את הדף עצמו.",
        "ru": "DOM = Document Object Model. Когда браузер показывает HTML, он строит из него дерево: html, в нём head и body, в body, например, два div, а в них другие теги.\nЧерез это дерево JavaScript разговаривает со страницей. Теперь мы не только печатаем в консоль, а меняем саму страницу.",
        "en": "DOM = Document Object Model. When the browser shows HTML it builds a tree from it: html, inside it head and body, inside body for example two div, and other tags inside them.\nThrough this tree JavaScript talks to the page. From now on we do not only print to the console, we change the page itself."
      },
      "why": {
        "he": "עד עכשיו `console.log` הראה תוצאה רק למתכנת. משתמש רגיל רואה רק את הדף, ולכן צריך לשנות את הדף.",
        "ru": "До сих пор console.log показывал результат только программисту. Обычный пользователь видит только страницу, поэтому менять надо страницу.",
        "en": "Until now console.log showed results only to the programmer. A normal user sees only the page, so the page is what must change."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`getElementById`, `innerText` ו־`style`",
        "ru": "getElementById, innerText и style",
        "en": "getElementById, innerText and style"
      },
      "text": {
        "he": "`id` הוא שם שיש רק לאלמנט אחד. השתמשנו בו ב־`CSS`, עכשיו גם ב־`JS`.\n`document.getElementById(\"example\")` מוצא את האלמנט. `.innerText` הוא הטקסט בין התגית הפותחת לסוגרת. `.style.color` משנה צבע, וכך כל תכונת `CSS`.\nקיצור: שומרים את האלמנט במשתנה פעם אחת, וכותבים קצר.",
        "ru": "id это имя, которое есть только у одного элемента. Мы использовали его в CSS, теперь и в JS.\ndocument.getElementById(\"example\") находит элемент. .innerText это текст между открывающим и закрывающим тегом. .style.color меняет цвет, и так любое свойство CSS.\nСокращение: сохранить элемент в переменную один раз и дальше писать коротко.",
        "en": "id is a name only one element has. We used it in CSS, now in JS too.\ndocument.getElementById(\"example\") finds the element. .innerText is the text between the opening and closing tag. .style.color changes the colour, and so any CSS property.\nShortcut: store the element in a variable once and write short."
      },
      "math": [
        "<div id=\"example\">hello class</div>",
        "",
        "document.getElementById(\"example\").innerText = \"hello from JavaScript\";",
        "document.getElementById(\"example\").style.color = \"blue\";",
        "",
        "let el = document.getElementById(\"example\");",
        "el.innerText = \"...\";"
      ],
      "why": {
        "he": "`id` חייב להיות יחיד, כי `getElementById` מחזיר אלמנט אחד. בשביל כמה אלמנטים עם אותו עיצוב יש `class`. יש גם `innerHTML`, וההבדל בינו לבין `innerText` יילמד בהמשך.",
        "ru": "id должен быть единственным, потому что getElementById возвращает один элемент. Для нескольких элементов с одним стилем есть class. Есть ещё innerHTML, разницу с innerText разберут позже.",
        "en": "id must be unique because getElementById returns one element. For several elements with one style there is class. There is also innerHTML; the difference from innerText comes later."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל קטן: `5 + 8 = 13`",
        "ru": "Мини-задание: 5 + 8 = 13",
        "en": "Mini task: 5 + 8 = 13"
      },
      "text": {
        "he": "לוקחים שני מספרים, ומציגים באלמנט לא רק את התוצאה אלא את כל התרגיל: `5 + 8 = 13`.",
        "ru": "Берём два числа и выводим в элемент не только результат, а весь пример: 5 + 8 = 13.",
        "en": "Take two numbers and show in the element not only the result but the whole sum: 5 + 8 = 13."
      },
      "math": [
        "let a = 5;",
        "let b = 8;",
        "document.getElementById(\"example\").innerText = a + \" + \" + b + \" = \" + (a + b);"
      ],
      "why": {
        "he": "בלי סוגריים סביב `(a + b)` יוצא `5 + 8 = 58`: אחרי הטקסט `\" = \"` ה־`+` מדביק. זו אותה מלכודת מ־18.11.",
        "ru": "Без скобок вокруг (a + b) выйдет 5 + 8 = 58: после текста \" = \" знак + склеивает. Это та же ловушка с 18.11.",
        "en": "Without brackets around (a + b) you get 5 + 8 = 58: after the text \" = \" the + glues. The same trap as on 18.11."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "לחיצה: `onclick`",
        "ru": "Клик: onclick",
        "en": "Click: onclick"
      },
      "text": {
        "he": "אפשר להפעיל פונקציה כשהמשתמש עושה משהו, למשל לוחץ. `<button onclick=\"func()\">` מפעיל את `func` בכל לחיצה.\nהמורה הזכיר גם דרך שנייה, `addEventListener(\"click\", ...)`: \"להקשיב\" לאירוע ולהריץ קוד כשהוא קורה. עליה ועל אסינכרוניות נלמד בהמשך.",
        "ru": "Функцию можно запускать по действию пользователя, например по клику. <button onclick=\"func()\"> вызывает func при каждом клике.\nУчитель упомянул и второй способ, addEventListener(\"click\", ...): «слушать» событие и выполнить код, когда оно случится. Про него и про асинхронность будет позже.",
        "en": "A function can run when the user does something, for example clicks. <button onclick=\"func()\"> calls func on every click.\nThe teacher also mentioned a second way, addEventListener(\"click\", ...): \"listen\" for an event and run code when it happens. That and asynchrony come later."
      },
      "math": [
        "<button onclick=\"func()\">click me</button>",
        "",
        "function func() {",
        "    alert(\"clicked\");",
        "}"
      ],
      "why": {
        "he": "קוד שכתוב בתוך פונקציה לא רץ לבד. הוא מחכה. הלחיצה היא מה שקורא לו.",
        "ru": "Код внутри функции сам не запускается, он ждёт. Вызывает его клик.",
        "en": "Code inside a function does not run by itself, it waits. The click is what calls it."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "`<script>` בסוף ה־`body`",
        "ru": "<script> в конце body",
        "en": "<script> at the end of body"
      },
      "text": {
        "he": "שמים את `<script>` ממש בסוף `body`. אם הסקריפט למעלה, הוא רץ מיד בטעינה, ו־`getElementById` עוד לא מוצא אלמנטים שעדיין אין בדף.\nפונקציות שרצות בלחיצה יעבדו בכל מקרה, כי עד הלחיצה הדף כבר בנוי.",
        "ru": "Тег <script> ставим в самом конце body. Если скрипт выше, он выполняется сразу при загрузке, и getElementById ещё не находит элементы, которых пока нет на странице.\nФункции по клику сработают в любом случае: к моменту клика страница уже построена.",
        "en": "Put <script> at the very end of body. If the script is higher, it runs at once during loading, and getElementById cannot find elements that are not on the page yet.\nFunctions run by a click work anyway, because by the time of the click the page is built."
      },
      "math": [
        "<body>",
        "  <div id=\"example\">...</div>",
        "  <button onclick=\"func()\">click</button>",
        "  <script src=\"code.js\"></script>",
        "</body>"
      ],
      "why": {
        "he": "הדפדפן קורא מלמעלה למטה. שורה שרצה לפני שהאלמנט נבנה מקבלת `null`, ואז `.innerText` נותן שגיאה.",
        "ru": "Браузер читает сверху вниз. Строка, которая выполнилась раньше, чем построен элемент, получает null, и тогда .innerText даёт ошибку.",
        "en": "The browser reads top to bottom. A line that runs before the element exists gets null, and then .innerText throws an error."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מתג עם דגל: \"דיסקו\"",
        "ru": "Переключатель с флагом: «дискотека»",
        "en": "A toggle with a flag: \"disco\""
      },
      "text": {
        "he": "בכל לחיצה האלמנט מתחלף הלוך ושוב. המשתנה `flag` זוכר את המצב: `1` ואז `2` ואז `1`.\nבהתחלה כתבו שני `if` וזה לא עבד. הנכון: `if` ו־`else`.",
        "ru": "По каждому клику элемент меняется туда-обратно. Переменная flag помнит состояние: 1, потом 2, потом 1.\nСначала написали два if, и не работало. Правильно: if и else.",
        "en": "On each click the element switches back and forth. The variable flag remembers the state: 1, then 2, then 1.\nAt first two if were written and it did not work. Correct: if and else."
      },
      "math": [
        "let flag = 1;",
        "function func() {",
        "    if (flag == 1) {",
        "        document.getElementById(\"example\").innerText = \"ON\";",
        "        document.getElementById(\"example\").style.background = \"blue\";",
        "        flag = 2;",
        "    } else {",
        "        document.getElementById(\"example\").innerText = \"OFF\";",
        "        document.getElementById(\"example\").style.background = \"red\";",
        "        flag = 1;",
        "    }",
        "}"
      ],
      "why": {
        "he": "עם שני `if`: הראשון שם `flag = 2`, ואז ה־`if` השני רואה `2` מיד ומחזיר ל־`1`. בכל לחיצה רואים רק את המצב השני. `else` מבטיח שרק ענף אחד רץ. `flag` מוגדר מחוץ לפונקציה כדי שיישמר בין לחיצות.",
        "ru": "С двумя if: первый ставит flag = 2, а второй if сразу видит 2 и возвращает 1. При каждом клике видно только второе состояние. else гарантирует, что выполнится только одна ветка. flag объявлен вне функции, чтобы он сохранялся между кликами.",
        "en": "With two if: the first sets flag = 2, then the second if sees 2 at once and sets it back to 1. Each click shows only the second state. else makes sure only one branch runs. flag is declared outside the function so it is kept between clicks."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגילים 1–2: אוטו ומונה לחיצות",
        "ru": "Задания 1–2: машина и счётчик кликов",
        "en": "Exercises 1–2: a car and a click counter"
      },
      "text": {
        "he": "1. אתר על רכב עם 3 כפתורים (\"פרטים\", \"תיקונים\", \"מחיר\"). כל כפתור משנה אותה פסקה.\n2. ליד הכפתורים מונה לחיצות שגדל בכל לחיצה. אחרי 50 לחיצות קופצת התראה.\nהטעות שפתרו בשיעור: השורה `innerText = counter` מחוץ לפונקציה רצה רק פעם אחת, בטעינה. צריך לעדכן בתוך הפונקציה, אחרי `counter++`.\nבשיעור בדקו עם `10` במקום `50`, כדי לא ללחוץ 50 פעמים. כל אחד משלושת הכפתורים מעלה את אותו מונה.",
        "ru": "1. Сайт про машину с 3 кнопками («Детали», «Ремонты», «Цена»). Каждая кнопка меняет один и тот же абзац.\n2. Рядом счётчик кликов, который растёт с каждым кликом. После 50 кликов выскакивает сообщение.\nОшибка, которую разобрали на уроке: строка innerText = counter вне функции выполняется только один раз, при загрузке. Обновлять надо внутри функции, после counter++.\nНа уроке проверяли с 10 вместо 50, чтобы не нажимать 50 раз. Каждая из трёх кнопок увеличивает один и тот же счётчик.",
        "en": "1. A site about a car with 3 buttons (\"Details\", \"Repairs\", \"Price\"). Each button changes the same paragraph.\n2. Next to them a click counter that grows with each click. After 50 clicks an alert pops up.\nThe mistake fixed in class: the line innerText = counter outside the function runs only once, on load. It must be updated inside the function, after counter++.\nIn class it was tested with 10 instead of 50, so as not to click 50 times. Each of the three buttons raises the same counter."
      },
      "math": [
        "let counter = 0;",
        "function details() {",
        "    counter++;",
        "    document.getElementById(\"count\").innerText = counter;",
        "    if (counter == 10) {",
        "        alert(\"surprise!\");",
        "    }",
        "}"
      ],
      "why": {
        "he": "`counter` מוגדר מחוץ לכל הפונקציות, ולכן כל הפונקציות רואות אותו (משתנה גלובלי). אבל שורה מחוץ לפונקציה רצה רק בטעינה. אפשר להוציא את העדכון לפונקציה משותפת כדי לא להעתיק קוד.",
        "ru": "counter объявлен вне всех функций, поэтому его видят все функции (глобальная переменная). Но строка вне функции выполняется только при загрузке. Обновление можно вынести в общую функцию, чтобы не копировать код.",
        "en": "counter is declared outside all functions, so every function sees it (a global variable). But a line outside a function runs only on load. The update can move to a shared function to avoid copying code."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`input` ו־`.value`",
        "ru": "input и .value",
        "en": "input and .value"
      },
      "text": {
        "he": "`.value` הוא הערך שנמצא כרגע בשדה. זה עובד לשני הכיוונים: בשיעור כתבו לשדה מהקוד `.value = \"hello class\"` והטקסט הופיע בו, ואחר כך קראו ממנו לתוך משתנה.\nתרגיל 3: שדה וכפתור. בלחיצה קופצת התראה `hello` עם השם שהוקלד.",
        "ru": ".value это значение, которое сейчас в поле. Это работает в обе стороны: на уроке из кода записали в поле .value = \"hello class\", и текст появился в нём, а потом прочитали его в переменную.\nЗадание 3: поле и кнопка. По клику выскакивает сообщение hello с введённым именем.",
        "en": ".value is the value currently in the field. It works both ways: in class the code wrote .value = \"hello class\" into the field and the text appeared in it, then it was read back into a variable.\nExercise 3: a field and a button. On click an alert hello with the typed name pops up."
      },
      "math": [
        "<input type=\"text\" id=\"myText\">",
        "<button onclick=\"sayHello()\">Say hello</button>",
        "",
        "document.getElementById(\"myText\").value = \"hello class\";   // write",
        "let x = document.getElementById(\"myText\").value;           // read",
        "",
        "function sayHello() {",
        "    let name = document.getElementById(\"myText\").value;",
        "    alert(\"hello \" + name);",
        "}"
      ],
      "why": {
        "he": "ל־`input` אין טקסט בין תגיות (אין לו תגית סוגרת), ולכן `innerText` לא עובד עליו. את מה שהמשתמש הקליד קוראים מ־`.value`. וכמו `prompt`, זה תמיד טקסט: למספר צריך `parseInt`.",
        "ru": "У input нет текста между тегами (у него нет закрывающего тега), поэтому innerText с ним не работает. То, что ввёл пользователь, читают из .value. И как у prompt, это всегда текст: для числа нужен parseInt.",
        "en": "An input has no text between tags (it has no closing tag), so innerText does not work on it. What the user typed is read from .value. And like prompt, it is always text: a number needs parseInt."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגילים 4–6",
        "ru": "Задания 4–6",
        "en": "Exercises 4–6"
      },
      "text": {
        "he": "4. אתר עם בחירה מ־3 דמויות. לכל דמות שם ותמונה. לחיצה על כפתור של דמות משנה את השם ואת התמונה, והמסגרת של הנבחרת מקבלת צבע אחר.\n5. שדה וכפתור. המשתמש מקליד מספר, ובלחיצה מוצגים כל המספרים מ־1 עד המספר (רמז: לולאה).\n6. לוקחים תרגיל קודם ומוסיפים כפתור \"מצב לילה\": רקע שחור או כחול כהה, וטקסט לבן בכל האלמנטים.\nלמטה פתרון אפשרי לתרגיל 5.",
        "ru": "4. Сайт с выбором из 3 персонажей. У каждого имя и картинка. Клик по кнопке персонажа меняет имя и картинку, а рамка выбранного становится другого цвета.\n5. Поле и кнопка. Пользователь вводит число, и по клику выводятся все числа от 1 до введённого (подсказка: цикл).\n6. Взять прошлое задание и добавить кнопку «ночной режим»: фон чёрный или тёмно-синий, текст всех элементов белый.\nНиже возможное решение задания 5.",
        "en": "4. A site to choose one of 3 characters. Each has a name and a picture. Clicking a character button changes the name and the picture, and the chosen one gets a different border colour.\n5. A field and a button. The user types a number, and on click all numbers from 1 to it are shown (hint: a loop).\n6. Take an earlier exercise and add a \"night mode\" button: a black or dark blue background and white text in all elements.\nBelow is a possible solution of exercise 5."
      },
      "math": [
        "function showNums() {",
        "    let n = parseInt(document.getElementById(\"num\").value);",
        "    let text = \"\";",
        "    for (let i = 1; i <= n; i++) {",
        "        text = text + i + \" \";",
        "    }",
        "    document.getElementById(\"result\").innerText = text;",
        "}"
      ],
      "why": {
        "he": "בתרגיל 5 בונים את כל הטקסט בתוך משתנה בלולאה, ורק בסוף שמים אותו בדף פעם אחת. אם כותבים `innerText = i` בתוך הלולאה, כל סיבוב מוחק את הקודם ונשאר רק המספר האחרון. בתרגיל 4 קודם מחזירים את כל המסגרות לשחור, ואז צובעים רק את הנבחרת.",
        "ru": "В задании 5 весь текст собирают в переменной в цикле и только в конце один раз кладут на страницу. Если писать innerText = i внутри цикла, каждый круг стирает предыдущий, и остаётся только последнее число. В задании 4 сначала возвращаем все рамки в чёрный, потом красим только выбранную.",
        "en": "In exercise 5 the whole text is built in a variable in the loop and put on the page once at the end. If you write innerText = i inside the loop, each round erases the previous one and only the last number stays. In exercise 4 first reset all borders to black, then colour only the chosen one."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "למצוא אלמנט",
        "ru": "Найти элемент",
        "en": "Find an element"
      },
      "text": {
        "he": "`document.getElementById(\"id\")`",
        "ru": "document.getElementById(\"id\")",
        "en": "document.getElementById(\"id\")"
      }
    },
    {
      "title": {
        "he": "טקסט וסגנון",
        "ru": "Текст и стиль",
        "en": "Text and style"
      },
      "text": {
        "he": "`.innerText = \"...\"`, `.style.color = \"blue\"`",
        "ru": ".innerText = \"...\", .style.color = \"blue\"",
        "en": ".innerText = \"...\", .style.color = \"blue\""
      }
    },
    {
      "title": {
        "he": "שדה קלט",
        "ru": "Поле ввода",
        "en": "Input field"
      },
      "text": {
        "he": "`.value` קורא וכותב. תמיד טקסט.",
        "ru": ".value читает и пишет. Всегда текст.",
        "en": ".value reads and writes. Always text."
      }
    },
    {
      "title": {
        "he": "מתג",
        "ru": "Переключатель",
        "en": "Toggle"
      },
      "text": {
        "he": "`if` + `else`, ו־`flag` מחוץ לפונקציה.",
        "ru": "if + else, и flag вне функции.",
        "en": "if + else, and flag outside the function."
      }
    }
  ],
  "tasks": {
    "groups": {
      "dom": {
        "he": "תרגילים מהשיעור",
        "ru": "Задачи по уроку",
        "en": "Lesson exercises"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "dom",
        "label": {
          "he": "התרגיל המלא",
          "ru": "Весь пример",
          "en": "The whole sum"
        },
        "kind": "text",
        "text": {
          "he": "מה יהיה הטקסט באלמנט?\n```\nlet a = 5;\nlet b = 8;\ndocument.getElementById(\"example\").innerText = a + \" + \" + b + \" = \" + a + b;\n```",
          "ru": "Какой текст будет в элементе?\n```\nlet a = 5;\nlet b = 8;\ndocument.getElementById(\"example\").innerText = a + \" + \" + b + \" = \" + a + b;\n```",
          "en": "What text will be in the element?\n```\nlet a = 5;\nlet b = 8;\ndocument.getElementById(\"example\").innerText = a + \" + \" + b + \" = \" + a + b;\n```"
        },
        "example": {
          "he": "עם `2` ו־`3` בלי סוגריים: `2 + 3 = 23`. עם סוגריים: `2 + 3 = 5`.",
          "ru": "С 2 и 3 без скобок: 2 + 3 = 23. Со скобками: 2 + 3 = 5.",
          "en": "With 2 and 3 without brackets: 2 + 3 = 23. With brackets: 2 + 3 = 5."
        },
        "answer": {
          "accept": [
            "5 + 8 = 58",
            "5+8=58"
          ]
        },
        "hints": [
          {
            "he": "אחרי `\" = \"` הכול כבר טקסט. אין סוגריים סביב `a + b`.",
            "ru": "После \" = \" всё уже текст. Скобок вокруг a + b нет.",
            "en": "After \" = \" everything is text. There are no brackets around a + b."
          }
        ],
        "solution": [
          "\"5 + 8 = \" + 5  →  \"5 + 8 = 5\"",
          "\"5 + 8 = 5\" + 8  →  \"5 + 8 = 58\"",
          {
            "he": "תשובה: `5 + 8 = 58`. נכון: `(a + b)`",
            "ru": "Ответ: 5 + 8 = 58. Правильно: (a + b)",
            "en": "Answer: 5 + 8 = 58. Correct: (a + b)"
          }
        ]
      },
      {
        "id": "t2",
        "group": "dom",
        "label": {
          "he": "שלוש לחיצות",
          "ru": "Три клика",
          "en": "Three clicks"
        },
        "kind": "text",
        "text": {
          "he": "לוחצים 3 פעמים על הכפתור שמפעיל `func()`. איזה טקסט יהיה באלמנט?\n```\nlet flag = 1;\nfunction func() {\n    if (flag == 1) {\n        document.getElementById(\"example\").innerText = \"ON\";\n        document.getElementById(\"example\").style.background = \"blue\";\n        flag = 2;\n    } else {\n        document.getElementById(\"example\").innerText = \"OFF\";\n        document.getElementById(\"example\").style.background = \"red\";\n        flag = 1;\n    }\n}\n```",
          "ru": "Нажали 3 раза на кнопку, которая вызывает func(). Какой текст будет в элементе?\n```\nlet flag = 1;\nfunction func() {\n    if (flag == 1) {\n        document.getElementById(\"example\").innerText = \"ON\";\n        document.getElementById(\"example\").style.background = \"blue\";\n        flag = 2;\n    } else {\n        document.getElementById(\"example\").innerText = \"OFF\";\n        document.getElementById(\"example\").style.background = \"red\";\n        flag = 1;\n    }\n}\n```",
          "en": "The button that calls func() is clicked 3 times. What text is in the element?\n```\nlet flag = 1;\nfunction func() {\n    if (flag == 1) {\n        document.getElementById(\"example\").innerText = \"ON\";\n        document.getElementById(\"example\").style.background = \"blue\";\n        flag = 2;\n    } else {\n        document.getElementById(\"example\").innerText = \"OFF\";\n        document.getElementById(\"example\").style.background = \"red\";\n        flag = 1;\n    }\n}\n```"
        },
        "example": {
          "he": "אחרי 2 לחיצות: `OFF`. אחרי 4: `OFF`.",
          "ru": "После 2 кликов: OFF. После 4: OFF.",
          "en": "After 2 clicks: OFF. After 4: OFF."
        },
        "answer": {
          "accept": [
            "ON"
          ]
        },
        "hints": [
          {
            "he": "עקבו אחרי `flag`: `1` → ? → ? → ?",
            "ru": "Следи за flag: 1 → ? → ? → ?",
            "en": "Follow flag: 1 → ? → ? → ?"
          }
        ],
        "solution": [
          {
            "he": "לחיצה 1: `flag = 1` → `ON`, `flag = 2`",
            "ru": "Клик 1: flag = 1 → ON, flag = 2",
            "en": "Click 1: flag = 1 → ON, flag = 2"
          },
          {
            "he": "לחיצה 2: `flag = 2` → `OFF`, `flag = 1`",
            "ru": "Клик 2: flag = 2 → OFF, flag = 1",
            "en": "Click 2: flag = 2 → OFF, flag = 1"
          },
          {
            "he": "לחיצה 3: `flag = 1` → `ON`",
            "ru": "Клик 3: flag = 1 → ON",
            "en": "Click 3: flag = 1 → ON"
          },
          {
            "he": "תשובה: `ON`",
            "ru": "Ответ: ON",
            "en": "Answer: ON"
          }
        ]
      },
      {
        "id": "t3",
        "group": "dom",
        "label": {
          "he": "שני תנאים",
          "ru": "Два if",
          "en": "Two ifs"
        },
        "kind": "text",
        "text": {
          "he": "בשיעור כתבו קודם כך. לוחצים פעם אחת. איזה טקסט יהיה באלמנט?\n```\nlet flag = 1;\nfunction func() {\n    if (flag == 1) {\n        document.getElementById(\"example\").innerText = \"ON\";\n        flag = 2;\n    }\n    if (flag == 2) {\n        document.getElementById(\"example\").innerText = \"OFF\";\n        flag = 1;\n    }\n}\n```",
          "ru": "На уроке сначала написали так. Нажали один раз. Какой текст будет в элементе?\n```\nlet flag = 1;\nfunction func() {\n    if (flag == 1) {\n        document.getElementById(\"example\").innerText = \"ON\";\n        flag = 2;\n    }\n    if (flag == 2) {\n        document.getElementById(\"example\").innerText = \"OFF\";\n        flag = 1;\n    }\n}\n```",
          "en": "In class it was first written like this. Clicked once. What text is in the element?\n```\nlet flag = 1;\nfunction func() {\n    if (flag == 1) {\n        document.getElementById(\"example\").innerText = \"ON\";\n        flag = 2;\n    }\n    if (flag == 2) {\n        document.getElementById(\"example\").innerText = \"OFF\";\n        flag = 1;\n    }\n}\n```"
        },
        "example": {
          "he": "עם `else` במקום ה־`if` השני, לחיצה ראשונה נותנת `ON`.",
          "ru": "С else вместо второго if первый клик даёт ON.",
          "en": "With else instead of the second if, the first click gives ON."
        },
        "answer": {
          "accept": [
            "OFF"
          ]
        },
        "hints": [
          {
            "he": "אחרי ה־`if` הראשון `flag` כבר `2`. מה ה־`if` השני רואה?",
            "ru": "После первого if flag уже 2. Что видит второй if?",
            "en": "After the first if, flag is already 2. What does the second if see?"
          }
        ],
        "solution": [
          "flag = 1  →  ON,  flag = 2",
          {
            "he": "`if (flag == 2)` נכון מיד → `OFF`, `flag = 1`",
            "ru": "if (flag == 2) сразу верно → OFF, flag = 1",
            "en": "if (flag == 2) is true at once → OFF, flag = 1"
          },
          {
            "he": "תשובה: `OFF` (תמיד). לכן צריך `else`",
            "ru": "Ответ: OFF (всегда). Поэтому нужен else",
            "en": "Answer: OFF (always). That is why else is needed"
          }
        ]
      },
      {
        "id": "t4",
        "group": "dom",
        "label": {
          "he": "המונה",
          "ru": "Счётчик",
          "en": "The counter"
        },
        "kind": "number",
        "text": {
          "he": "המונה כתוב כך, ולוחצים פעמיים על כפתור שמפעיל `details()`. איזה מספר יראו בדף?\n```\nlet counter = 0;\ndocument.getElementById(\"count\").innerText = counter;\nfunction details() {\n    counter++;\n}\n```",
          "ru": "Счётчик написан так, и кнопку с details() нажали два раза. Какое число будет видно на странице?\n```\nlet counter = 0;\ndocument.getElementById(\"count\").innerText = counter;\nfunction details() {\n    counter++;\n}\n```",
          "en": "The counter is written like this, and the button with details() is clicked twice. What number is shown on the page?\n```\nlet counter = 0;\ndocument.getElementById(\"count\").innerText = counter;\nfunction details() {\n    counter++;\n}\n```"
        },
        "example": {
          "he": "אם העדכון בתוך `details()`, אחרי 2 לחיצות יראו `2`.",
          "ru": "Если обновление внутри details(), после 2 кликов будет 2.",
          "en": "If the update is inside details(), after 2 clicks you see 2."
        },
        "answer": {
          "value": "0"
        },
        "hints": [
          {
            "he": "מתי רצה השורה עם `innerText`? כמה פעמים?",
            "ru": "Когда выполняется строка с innerText? Сколько раз?",
            "en": "When does the line with innerText run? How many times?"
          }
        ],
        "solution": [
          {
            "he": "`innerText = counter` רץ פעם אחת בטעינה: `0`",
            "ru": "innerText = counter выполнилась один раз при загрузке: 0",
            "en": "innerText = counter ran once on load: 0"
          },
          {
            "he": "`counter` גדל ל־`2`, אבל הדף לא מתעדכן",
            "ru": "counter вырос до 2, но страница не обновилась",
            "en": "counter grew to 2, but the page did not update"
          },
          {
            "he": "תשובה: 0",
            "ru": "Ответ: 0",
            "en": "Answer: 0"
          }
        ]
      },
      {
        "id": "t5",
        "group": "dom",
        "label": {
          "he": "מ־1 עד המספר",
          "ru": "От 1 до числа",
          "en": "From 1 to the number"
        },
        "kind": "text",
        "text": {
          "he": "תרגיל 5:\n```\nfunction showNums() {\n    let n = parseInt(document.getElementById(\"num\").value);\n    let text = \"\";\n    for (let i = 1; i <= n; i++) {\n        text = text + i + \" \";\n    }\n    document.getElementById(\"result\").innerText = text;\n}\n```\nהקלידו בשדה `5` ולחצו. מה יוצג?",
          "ru": "Задание 5:\n```\nfunction showNums() {\n    let n = parseInt(document.getElementById(\"num\").value);\n    let text = \"\";\n    for (let i = 1; i <= n; i++) {\n        text = text + i + \" \";\n    }\n    document.getElementById(\"result\").innerText = text;\n}\n```\nВ поле ввели 5 и нажали. Что покажется?",
          "en": "Exercise 5:\n```\nfunction showNums() {\n    let n = parseInt(document.getElementById(\"num\").value);\n    let text = \"\";\n    for (let i = 1; i <= n; i++) {\n        text = text + i + \" \";\n    }\n    document.getElementById(\"result\").innerText = text;\n}\n```\n5 was typed and the button clicked. What is shown?"
        },
        "example": {
          "he": "עם `3`: `1 2 3`.",
          "ru": "С 3: 1 2 3.",
          "en": "With 3: 1 2 3."
        },
        "answer": {
          "accept": [
            "1 2 3 4 5",
            "1 2 3 4 5 "
          ]
        },
        "hints": [
          {
            "he": "`i` מ־`1` עד `5` כולל, ואחרי כל מספר רווח.",
            "ru": "i от 1 до 5 включительно, после каждого числа пробел.",
            "en": "i from 1 to 5 inclusive, a space after each number."
          }
        ],
        "solution": [
          "\"\" → \"1 \" → \"1 2 \" → ... → \"1 2 3 4 5 \"",
          {
            "he": "תשובה: `1 2 3 4 5`",
            "ru": "Ответ: 1 2 3 4 5",
            "en": "Answer: 1 2 3 4 5"
          }
        ]
      },
      {
        "id": "t6",
        "group": "dom",
        "label": {
          "he": "איזו מסגרת אדומה",
          "ru": "Какая рамка красная",
          "en": "Which border is red"
        },
        "kind": "choice",
        "text": {
          "he": "תרגיל 4 (פתרון אפשרי):\n```\nfunction choose(name, img, btn) {\n    document.getElementById(\"name\").innerText = name;\n    document.getElementById(\"pic\").src = img;\n    document.getElementById(\"b1\").style.border = \"2px solid black\";\n    document.getElementById(\"b2\").style.border = \"2px solid black\";\n    document.getElementById(\"b3\").style.border = \"2px solid black\";\n    document.getElementById(btn).style.border = \"3px solid red\";\n}\n```\nלחצו קודם על דמות 1 ואחר כך על דמות 2: `choose(..., \"b2\")`. לאיזה כפתור מסגרת אדומה?",
          "ru": "Задание 4 (возможное решение):\n```\nfunction choose(name, img, btn) {\n    document.getElementById(\"name\").innerText = name;\n    document.getElementById(\"pic\").src = img;\n    document.getElementById(\"b1\").style.border = \"2px solid black\";\n    document.getElementById(\"b2\").style.border = \"2px solid black\";\n    document.getElementById(\"b3\").style.border = \"2px solid black\";\n    document.getElementById(btn).style.border = \"3px solid red\";\n}\n```\nСначала нажали персонажа 1, потом персонажа 2: choose(..., \"b2\"). У какой кнопки красная рамка?",
          "en": "Exercise 4 (a possible solution):\n```\nfunction choose(name, img, btn) {\n    document.getElementById(\"name\").innerText = name;\n    document.getElementById(\"pic\").src = img;\n    document.getElementById(\"b1\").style.border = \"2px solid black\";\n    document.getElementById(\"b2\").style.border = \"2px solid black\";\n    document.getElementById(\"b3\").style.border = \"2px solid black\";\n    document.getElementById(btn).style.border = \"3px solid red\";\n}\n```\nFirst character 1 was clicked, then character 2: choose(..., \"b2\"). Which button has a red border?"
        },
        "options": [
          "b1",
          "b2",
          {
            "he": "שניהם",
            "ru": "обе",
            "en": "both"
          }
        ],
        "example": {
          "he": "לחיצה על דמות 3 אחרי 2: רק `b3` אדום.",
          "ru": "Клик на персонажа 3 после 2: красная только b3.",
          "en": "Clicking character 3 after 2: only b3 is red."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "כל קריאה מחזירה קודם את שלוש המסגרות לשחור.",
            "ru": "Каждый вызов сначала возвращает все три рамки в чёрный.",
            "en": "Each call first resets all three borders to black."
          }
        ],
        "solution": [
          {
            "he": "`b1`, `b2`, `b3` → שחור",
            "ru": "b1, b2, b3 → чёрный",
            "en": "b1, b2, b3 → black"
          },
          {
            "he": "`b2` → אדום",
            "ru": "b2 → красный",
            "en": "b2 → red"
          },
          {
            "he": "תשובה: רק `b2`",
            "ru": "Ответ: только b2",
            "en": "Answer: only b2"
          }
        ]
      },
      {
        "id": "t7",
        "group": "dom",
        "label": {
          "he": "ערך לשני הכיוונים",
          "ru": "value в обе стороны",
          "en": "value both ways"
        },
        "kind": "text",
        "text": {
          "he": "בדף יש `<input type=\"text\" id=\"myText\">`. מה יודפס בקונסול?\n```\ndocument.getElementById(\"myText\").value = \"hello class\";\nlet x = document.getElementById(\"myText\").value;\nconsole.log(x);\n```",
          "ru": "На странице есть <input type=\"text\" id=\"myText\">. Что напечатается в консоли?\n```\ndocument.getElementById(\"myText\").value = \"hello class\";\nlet x = document.getElementById(\"myText\").value;\nconsole.log(x);\n```",
          "en": "The page has <input type=\"text\" id=\"myText\">. What is printed in the console?\n```\ndocument.getElementById(\"myText\").value = \"hello class\";\nlet x = document.getElementById(\"myText\").value;\nconsole.log(x);\n```"
        },
        "example": {
          "he": "אם כותבים לשדה `\"good morning\"`, אז `x` הוא `good morning`.",
          "ru": "Если записать в поле \"good morning\", то x будет good morning.",
          "en": "If you write \"good morning\" into the field, x is good morning."
        },
        "answer": {
          "accept": [
            "hello class"
          ]
        },
        "hints": [
          {
            "he": "השורה הראשונה כותבת לשדה, השנייה קוראת ממנו.",
            "ru": "Первая строка пишет в поле, вторая читает из него.",
            "en": "The first line writes into the field, the second reads from it."
          }
        ],
        "solution": [
          {
            "he": "`.value = \"hello class\"` שם את הטקסט בשדה",
            "ru": ".value = \"hello class\" кладёт текст в поле",
            "en": ".value = \"hello class\" puts the text in the field"
          },
          {
            "he": "`x` מקבל את מה שבשדה",
            "ru": "x получает то, что в поле",
            "en": "x gets what is in the field"
          },
          {
            "he": "תשובה: `hello class`",
            "ru": "Ответ: hello class",
            "en": "Answer: hello class"
          }
        ]
      },
      {
        "id": "t8",
        "group": "dom",
        "label": {
          "he": "כמה הפתעות",
          "ru": "Сколько сюрпризов",
          "en": "How many surprises"
        },
        "kind": "number",
        "text": {
          "he": "הכפתור שקורא ל־`details()` נלחץ 12 פעמים. כמה פעמים יקפוץ `alert`?\n```\nlet counter = 0;\nfunction details() {\n    counter++;\n    document.getElementById(\"count\").innerText = counter;\n    if (counter == 10) {\n        alert(\"surprise!\");\n    }\n}\n```",
          "ru": "Кнопку, которая вызывает details(), нажали 12 раз. Сколько раз выскочит alert?\n```\nlet counter = 0;\nfunction details() {\n    counter++;\n    document.getElementById(\"count\").innerText = counter;\n    if (counter == 10) {\n        alert(\"surprise!\");\n    }\n}\n```",
          "en": "The button that calls details() is clicked 12 times. How many times does the alert pop up?\n```\nlet counter = 0;\nfunction details() {\n    counter++;\n    document.getElementById(\"count\").innerText = counter;\n    if (counter == 10) {\n        alert(\"surprise!\");\n    }\n}\n```"
        },
        "example": {
          "he": "אם התנאי `counter == 5` ולוחצים 4 פעמים, `alert` לא קופץ בכלל.",
          "ru": "Если условие counter == 5 и нажать 4 раза, alert не выскочит ни разу.",
          "en": "If the condition is counter == 5 and you click 4 times, the alert never pops up."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "התנאי הוא `==`, לא `>=`.",
            "ru": "Условие ==, а не >=.",
            "en": "The condition is ==, not >=."
          },
          {
            "he": "באיזו לחיצה `counter` שווה בדיוק 10?",
            "ru": "На каком нажатии counter ровно 10?",
            "en": "On which click is counter exactly 10?"
          }
        ],
        "solution": [
          {
            "he": "לחיצות 1–9: `counter` עד 9, אין `alert`",
            "ru": "Нажатия 1–9: counter до 9, alert нет",
            "en": "Clicks 1–9: counter up to 9, no alert"
          },
          {
            "he": "לחיצה 10: `counter == 10`, `alert`",
            "ru": "Нажатие 10: counter == 10, alert",
            "en": "Click 10: counter == 10, alert"
          },
          {
            "he": "לחיצות 11–12: 11 ו־12, אין `alert`",
            "ru": "Нажатия 11–12: 11 и 12, alert нет",
            "en": "Clicks 11–12: 11 and 12, no alert"
          },
          {
            "he": "תשובה: 1",
            "ru": "Ответ: 1",
            "en": "Answer: 1"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "שלוש קריאות",
          "ru": "Три вызова",
          "en": "Three calls"
        },
        "kind": "number",
        "text": {
          "he": "מה יוצג ב־`out`?\n```\nlet x = 0;\nfunction add() {\n    x = x + 2;\n    document.getElementById(\"out\").innerText = x;\n}\nadd();\nadd();\nadd();\n```",
          "ru": "Что покажется в out?\n```\nlet x = 0;\nfunction add() {\n    x = x + 2;\n    document.getElementById(\"out\").innerText = x;\n}\nadd();\nadd();\nadd();\n```",
          "en": "What is shown in out?\n```\nlet x = 0;\nfunction add() {\n    x = x + 2;\n    document.getElementById(\"out\").innerText = x;\n}\nadd();\nadd();\nadd();\n```"
        },
        "example": {
          "he": "עם 2 קריאות: `4`.",
          "ru": "При 2 вызовах: 4.",
          "en": "With 2 calls: 4."
        },
        "answer": {
          "value": "6"
        },
        "hints": [
          {
            "he": "`x` מחוץ לפונקציה, אז הוא נשמר בין הקריאות.",
            "ru": "x вне функции, поэтому сохраняется между вызовами.",
            "en": "x is outside the function, so it is kept between calls."
          }
        ],
        "solution": [
          "0 + 2 = 2",
          "2 + 2 = 4",
          "4 + 2 = 6",
          {
            "he": "תשובה: 6",
            "ru": "Ответ: 6",
            "en": "Answer: 6"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "איפה הסקריפט",
          "ru": "Где скрипт",
          "en": "Where the script goes"
        },
        "kind": "choice",
        "text": {
          "he": "הסקריפט עושה `document.getElementById(\"title\").innerText = \"Hi\"` מיד בטעינה. איפה לשים את `<script>`?",
          "ru": "Скрипт сразу при загрузке делает document.getElementById(\"title\").innerText = \"Hi\". Куда поставить <script>?",
          "en": "The script runs document.getElementById(\"title\").innerText = \"Hi\" right on load. Where should <script> go?"
        },
        "options": [
          {
            "he": "בתחילת ה־`head`",
            "ru": "в начале head",
            "en": "at the start of head"
          },
          {
            "he": "בסוף ה־`body`",
            "ru": "в конце body",
            "en": "at the end of body"
          },
          {
            "he": "לא משנה",
            "ru": "неважно",
            "en": "it does not matter"
          }
        ],
        "example": {
          "he": "קוד שרץ רק בלחיצה עובד גם למעלה, כי עד הלחיצה הדף כבר בנוי.",
          "ru": "Код, который работает только по клику, сработает и сверху: к клику страница уже построена.",
          "en": "Code that runs only on a click works even at the top: by the click the page is built."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "הדפדפן קורא מלמעלה למטה.",
            "ru": "Браузер читает сверху вниз.",
            "en": "The browser reads top to bottom."
          }
        ],
        "solution": [
          {
            "he": "האלמנט צריך להיות קיים לפני שהקוד רץ",
            "ru": "Элемент должен уже существовать до запуска кода",
            "en": "The element must exist before the code runs"
          },
          {
            "he": "תשובה: בסוף ה־`body`",
            "ru": "Ответ: в конце body",
            "en": "Answer: at the end of body"
          }
        ]
      }
    ]
  }
};
