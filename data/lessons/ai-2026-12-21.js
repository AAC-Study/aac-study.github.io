/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Built from the class worksheet "Approval before production" and the lesson itself (homework skill demos, group work on the sheet); every output checked by compiling and running the Java code. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["ai-2026-12-21"] = {
  "id": "ai-2026-12-21",
  "subject": "ai",
  "date": "2026-12-21",
  "title": {
    "he": "בדיקת קוד לפני פרודקשן (`Code Review`)",
    "ru": "Проверка кода перед продакшеном (Code Review)",
    "en": "Code review before production"
  },
  "summary": {
    "he": "הצגת תרגיל הבית (סקיל המאמן עם ובלי). דף העבודה \"אישור לפני פרודקשן\": קוד לקוי של קופת כרטיסים, ארבעת סעיפי `Zero-Trust`, פרומפט `Refactoring` שלא מתקן באגים, טבלת ממצאים ותגובת `PR` בשלוש שורות. הבאגים: `}` חסר, לולאה עד `i <= q.length`, השוואת מחרוזות עם `==` וכמות 0 או שלילית.",
    "ru": "Показ домашнего задания (скил-тренер со скилом и без). Рабочий лист «Одобрение перед продакшеном»: плохой код кассы билетов, четыре пункта Zero-Trust, промпт Refactoring, который не исправляет баги, таблица находок и комментарий к PR в три строки. Баги: нет }, цикл до i <= q.length, сравнение строк через == и количество 0 или меньше нуля.",
    "en": "The homework show (the coach skill with and without). The worksheet \"Approval before production\": buggy ticket-box code, the four Zero-Trust items, a Refactoring prompt that does not fix bugs, a findings table and a 3-line PR comment. The bugs: a missing }, a loop until i <= q.length, comparing strings with == and a quantity of 0 or below."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "הצגת תרגיל הבית: אותה שאלה עם סקיל ובלי",
        "ru": "Показ домашнего задания: тот же вопрос со скилом и без",
        "en": "Homework show: the same question with and without the skill"
      },
      "text": {
        "he": "בתחילת השיעור הציגו את תרגיל הבית מהשבוע שעבר: הסקיל \"מאמן אלגוריתמים ומעקב משתנים\". אחת ההדגמות: שואלים את אותה שאלת תכנות פעמיים.\n• בלי הסקיל: `AI` רגיל ממשיך לבד ונותן פתרון עם קוד מוכן.\n• עם הסקיל: אסור לכתוב קוד, אפילו לא שורה ולא שלד. מותר רק שלבים בעברית וטבלת מעקב, לפי שישה שלבים.\nכשבטבלת המעקב של הסטודנט הייתה טעות, הסקיל לא נתן את התיקון. הוא הראה בטבלה איזה ערך לא נכנס לסכום, והסטודנט תיקן בעצמו. את הסקיל בדקו על כמה שאלות שונות. עוד שאלה שהוצגה: תוכנית שקולטת משקלים של עשרה כדורים ומוצאת את הכבד ביותר ואת הכבד השני.",
        "ru": "В начале урока показывали домашнее задание с прошлой недели: скил «Тренер алгоритмов и трассировки переменных». Один из показов: один и тот же вопрос по программированию задают дважды.\n• Без скила: обычный ИИ идёт дальше сам и даёт решение с готовым кодом.\n• Со скилом: код писать нельзя, даже одну строку или заготовку. Можно только шаги на иврите и таблицу трассировки, по шести этапам.\nКогда в таблице студента была ошибка, скил не дал исправление. Он показал в таблице, какое значение не попало в сумму, и студент исправил сам. Скил проверили на нескольких разных вопросах. Ещё один показанный вопрос: программа читает вес десяти мячей и находит самый тяжёлый и второй по тяжести.",
        "en": "At the start of the lesson the homework from last week was shown: the skill \"Algorithm coach and variable tracing\". One demo: the same programming question is asked twice.\n• Without the skill: a regular AI goes ahead and gives a solution with ready code.\n• With the skill: no code at all, not one line and not a skeleton. Only steps in Hebrew and a trace table, in six stages.\nWhen the student's trace table had a mistake, the skill did not give the fix. It showed in the table which value did not get into the sum, and the student fixed it alone. The skill was tested on several different questions. Another question shown: a program that reads the weights of ten balls and finds the heaviest and the second heaviest."
      },
      "why": {
        "he": "למה להשוות עם ובלי? ככה רואים שהסקיל באמת משנה את ההתנהגות של המודל, ולא רק \"נראה טוב\" בקובץ. זה אותו רעיון כמו בדיקת קוד: לא סומכים, מריצים ובודקים.",
        "ru": "Зачем сравнивать со скилом и без? Так видно, что скил действительно меняет поведение модели, а не просто «хорошо выглядит» в файле. Это та же идея, что в проверке кода: не доверяем, запускаем и проверяем.",
        "en": "Why compare with and without? That shows the skill really changes how the model behaves, not just \"looks good\" in the file. It is the same idea as a code review: do not trust, run and check."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "מה זה \"אישור לפני פרודקשן\"",
        "ru": "Что такое «одобрение перед продакшеном»",
        "en": "What \"approval before production\" means"
      },
      "text": {
        "he": "פרודקשן הוא המערכת האמיתית שהלקוחות משתמשים בה. מפתח זוטר שולח קוד חדש בבקשה למיזוג (`Pull Request`, או `PR`). לפני שהקוד נכנס, מישהו אחר בודק אותו: זה `Code Review`.\nבשיעור עבדנו על דף עבודה: מערכת קופת כרטיסים ב־`Java`. הקוד נראה תמים, אבל יש בו כמה באגים. התפקיד שלנו: למצוא אותם, לתעד ולכתוב תגובה למפתח. עבדנו על זה בקבוצות בחדרים, ב־`IDE` (סביבת העבודה שבה כותבים את הקוד, אצלנו `IntelliJ`).",
        "ru": "Продакшен это настоящая система, которой пользуются клиенты. Младший разработчик отправляет новый код в запросе на слияние (Pull Request, или PR). Прежде чем код войдёт, его проверяет другой человек: это Code Review.\nНа уроке работали по рабочему листу: система кассы билетов на Java. Код выглядит безобидно, но в нём несколько багов. Наша роль: найти их, записать и написать ответ разработчику. Работали в группах в комнатах, в IDE (среда, в которой пишем код, у нас IntelliJ).",
        "en": "Production is the real system customers use. A junior developer sends new code in a merge request (a Pull Request, or PR). Before the code goes in, someone else checks it: that is a code review.\nIn class we worked on a worksheet: a ticket-box system in Java. The code looks harmless but has several bugs. Our job: find them, document them and write a reply to the developer. We worked on it in groups in breakout rooms, in the IDE (the environment where you write code, for us IntelliJ)."
      },
      "why": {
        "he": "למה לבדוק לפני? באג בפרודקשן פוגע בלקוחות אמיתיים: גובה מחיר לא נכון או מפיל את המערכת. לתקן לפני המיזוג הרבה יותר זול. וכשהקוד נכתב בעזרת `AI`, הבדיקה חשובה עוד יותר: המודל כותב קוד שנראה טוב, אבל לא תמיד עובד.",
        "ru": "Зачем проверять до? Баг в продакшене бьёт по реальным клиентам: берёт неверную цену или роняет систему. Исправить до слияния гораздо дешевле. А когда код написан с помощью ИИ, проверка ещё важнее: модель пишет код, который выглядит хорошо, но не всегда работает.",
        "en": "Why check before? A bug in production hurts real customers: it charges a wrong price or crashes the system. Fixing it before the merge is much cheaper. And when the code was written with AI, the check matters even more: the model writes code that looks good but does not always work."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הקוד הלקוי: `TicketSystemPR`",
        "ru": "Плохой код: TicketSystemPR",
        "en": "The buggy code: TicketSystemPR"
      },
      "text": {
        "he": "הקוד מדף העבודה, שורה אחרי שורה. 5 לקוחות הזמינו כרטיסים (המערך `q`), מחיר כרטיס 100, ומי שמקליד את קוד המנהל מקבל 50% הנחה.",
        "ru": "Код с рабочего листа, строка за строкой. 5 клиентов заказали билеты (массив q), цена билета 100, а кто вводит код менеджера, получает скидку 50%.",
        "en": "The code from the worksheet, line by line. 5 customers ordered tickets (the array q), a ticket costs 100, and whoever types the manager code gets 50% off."
      },
      "math": [
        " 1 import java.util.Scanner;",
        " 2 public class TicketSystemPR {",
        " 3     public static void main(String[] args) {",
        " 4         Scanner s = new Scanner(System.in);",
        " 5         // סיסמת מנהל למתן הנחה",
        " 6         String p = \"Admin2026!\";",
        " 7         int x = 100; // מחיר כרטיס בסיסי",
        " 8         int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות",
        " 9         System.out.println(\"Enter code:\");",
        "10         String c = s.nextLine();",
        "11         // לולאה לעיבוד 5 ההזמנות",
        "12         for (int i = 0; i <= q.length; i++) {",
        "13             int t = q[i] * x;",
        "14             // בדיקת קוד מנהל ל-50% הנחה",
        "15             if (c == p) {",
        "16                 t = t / 2;",
        "17             }",
        "18             System.out.println(\"Customer \" + i + \" pays: \" + t);",
        "19         }}"
      ],
      "why": {
        "he": "קרא אותו לפני שממשיכים: כמה דברים פה לא בסדר? שמות של אות אחת, הלולאה, ההשוואה `c == p`, וגם הכמויות `0` ו־`-1` במערך.",
        "ru": "Прочитай его, прежде чем идти дальше: сколько здесь проблем? Имена из одной буквы, цикл, сравнение c == p, и ещё количества 0 и -1 в массиве.",
        "en": "Read it before going on: how many things are wrong here? One-letter names, the loop, the comparison c == p, and the quantities 0 and -1 in the array."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "ארבעת הסעיפים של `Zero-Trust`",
        "ru": "Четыре пункта Zero-Trust",
        "en": "The four Zero-Trust items"
      },
      "text": {
        "he": "`Zero-Trust` פירושו: לא סומכים על הקוד (וגם לא על ה־`AI`) עד שבדקנו. הרשימה מדף העבודה:\n1. האם הקוד מתקמפל? ואין \"הזיות\" של מתודות שלא קיימות?\n2. ערכים בעייתיים: `0`, מספר שלילי, גבולות של מערך.\n3. סיסמאות ומידע רגיש כתובים בתוך הקוד.\n4. שמות משתנים ברורים ו־`CamelCase`: שיטת כתיבה של שמות משתנים, שבה מחברים כמה מילים בלי רווחים, וכל מילה חדשה מתחילה באות גדולה (`ticketPrice`).",
        "ru": "Zero-Trust значит: не доверяем коду (и ИИ тоже), пока не проверили. Список с рабочего листа:\n1. Компилируется ли код? Нет ли «галлюцинаций», то есть методов, которых не существует?\n2. Проблемные значения: 0, отрицательное число, границы массива.\n3. Пароли и секретные данные, написанные прямо в коде.\n4. Понятные имена переменных и CamelCase: способ писать имена переменных, когда несколько слов соединяют без пробелов, и каждое новое слово начинается с большой буквы (ticketPrice).",
        "en": "Zero-Trust means: do not trust the code (or the AI) until it is checked. The list from the worksheet:\n1. Does the code compile? No \"hallucinated\" methods that do not exist?\n2. Problem values: 0, a negative number, array bounds.\n3. Passwords and sensitive data written inside the code.\n4. Clear variable names and CamelCase: a way to write variable names where several words are joined without spaces and each new word starts with a capital letter (ticketPrice)."
      },
      "why": {
        "he": "על הקוד המקורי כל ארבעת הסעיפים נכשלים ❌:\n1. חסר `}` בשורה 19 (אבל `nextLine` ו־`println` קיימות, אין הזיות).\n2. כמות `0` נותנת תשלום 0, כמות `-1` נותנת `-100`, ו־`i <= q.length` יוצא מהמערך.\n3. הסיסמה `\"Admin2026!\"` כתובה בגלוי בשורה 6: כל מי שרואה את הקוד יודע אותה.\n4. `s, p, x, q, c, t` לא אומרים כלום.",
        "ru": "На исходном коде все четыре пункта проваливаются ❌:\n1. Нет } в строке 19 (но nextLine и println существуют, галлюцинаций нет).\n2. Количество 0 даёт оплату 0, количество -1 даёт -100, а i <= q.length выходит за массив.\n3. Пароль \"Admin2026!\" открыто написан в строке 6: кто видит код, тот знает пароль.\n4. s, p, x, q, c, t ничего не говорят.",
        "en": "On the original code all four items fail ❌:\n1. A } is missing on line 19 (but nextLine and println exist, no hallucinations).\n2. Quantity 0 gives a payment of 0, quantity -1 gives -100, and i <= q.length goes out of the array.\n3. The password \"Admin2026!\" is written openly on line 6: anyone who sees the code knows it.\n4. s, p, x, q, c, t say nothing."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מקמפלים ומריצים",
        "ru": "Компилируем и запускаем",
        "en": "Compile and run"
      },
      "text": {
        "he": "שלב 1 בדף: מעתיקים את הקוד ל־`IDE` ומקמפלים. יוצאת שגיאת קומפילציה. אחרי שמוסיפים את ה־`}` החסר ומריצים עם הקוד הנכון `Admin2026!`, זה הפלט (בדקנו בהרצה):",
        "ru": "Шаг 1 на листе: копируем код в IDE и компилируем. Выходит ошибка компиляции. После того как добавили недостающую } и запустили с правильным кодом Admin2026!, вот вывод (проверено запуском):",
        "en": "Step 1 on the sheet: copy the code into the IDE and compile. A compile error comes out. After adding the missing } and running with the right code Admin2026!, this is the output (checked by running):"
      },
      "math": [
        "TicketSystemPR.java:19: error: reached end of file while parsing",
        "        }}",
        "          ^",
        "1 error",
        "",
        "Enter code:",
        "Admin2026!",
        "Customer 0 pays: 200",
        "Customer 1 pays: 500",
        "Customer 2 pays: 0",
        "Customer 3 pays: -100",
        "Customer 4 pays: 1000",
        "Exception in thread \"main\" java.lang.ArrayIndexOutOfBoundsException:",
        "        Index 5 out of bounds for length 5",
        "        at TicketSystemPR.main(TicketSystemPR.java:13)"
      ],
      "why": {
        "he": "שני דברים מוזרים בפלט: הקוד הנכון הוקלד, אבל אין הנחה (`200` ולא `100`). והתוכנית נופלת אחרי לקוח 4. בשיעור הסבירו: המערך מגיע עד אינדקס 4, באינדקס 5 אין כלום, והלולאה בכל זאת מנסה להגיע אליו. ושתי מחרוזות לא משווים עם `==`.",
        "ru": "В выводе две странности: правильный код введён, а скидки нет (200, а не 100). И программа падает после клиента 4. На уроке объяснили: массив доходит до индекса 4, на индексе 5 ничего нет, а цикл всё равно пытается туда попасть. И две строки нельзя сравнивать через ==.",
        "en": "Two odd things in the output: the right code was typed but there is no discount (200, not 100). And the program crashes after customer 4. In class it was explained: the array goes up to index 4, there is nothing at index 5, yet the loop still tries to reach it. And two strings are not compared with ==."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "פרומפט `Refactoring`: שמות והערות",
        "ru": "Промпт Refactoring: имена и комментарии",
        "en": "A Refactoring prompt: names and comments"
      },
      "text": {
        "he": "שלב 2 בדף: נותנים ל־`AI` לסדר את הקוד. הפרומפט מהדף:",
        "ru": "Шаг 2 на листе: даём ИИ привести код в порядок. Промпт с листа:",
        "en": "Step 2 on the sheet: let the AI tidy the code. The prompt from the sheet:"
      },
      "math": [
        "אתה מהנדס תוכנה בכיר. לפניך קוד ג'אווה בסיסי שעובד אך לא קריא.",
        "בצע עליו Refactoring:",
        "1. תן שמות משמעותיים למשתנים",
        "2. הוסף הערה קצרה לפני כל שלב לוגי",
        "אילוץ קריטי: אל תשנה את הלוגיקה ואל תוסיף פקודות מתקדמות שלא נלמדו."
      ],
      "why": {
        "he": "ה־`AI` נתן שמות ברורים (`input`, `adminPassword`, `ticketPrice`, `ticketQuantities`, `enteredCode`, `totalPrice`), הוסיף הערה לפני כל שלב וסגר את ה־`}`. את הלוגיקה הוא לא שינה, כמו שביקשנו. ולכן בהרצה (שלב 3) יוצא אותו פלט בדיוק: אין הנחה, יש מחיר שלילי, והתוכנית נופלת ב־`Index 5`. המסקנה מהדף: `Refactoring` לא מתקן באגים.",
        "ru": "ИИ дал понятные имена (input, adminPassword, ticketPrice, ticketQuantities, enteredCode, totalPrice), добавил комментарий перед каждым шагом и закрыл }. Логику он не менял, как мы и просили. Поэтому при запуске (шаг 3) выходит ровно тот же вывод: скидки нет, есть отрицательная цена, и программа падает на Index 5. Вывод с листа: Refactoring не исправляет баги.",
        "en": "The AI gave clear names (input, adminPassword, ticketPrice, ticketQuantities, enteredCode, totalPrice), added a comment before each step and closed the }. It did not change the logic, as we asked. So the run (step 3) gives exactly the same output: no discount, a negative price, and a crash at Index 5. The conclusion on the sheet: Refactoring does not fix bugs."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "למה \"אל תשנה את הלוגיקה\"",
        "ru": "Зачем «не меняй логику»",
        "en": "Why \"do not change the logic\""
      },
      "text": {
        "he": "האילוץ בפרומפט שומר שה־`AI` יעשה רק מה שביקשנו: שמות והערות. אם הוא היה גם \"מתקן\" לבד, לא היינו יודעים מה בדיוק השתנה, ואולי הוא היה מכניס פקודות שלא נלמדו.\nאבל זה אומר שהבאגים נשארים. אותם מתקנים בעצמנו, אחרי שמצאנו ותיעדנו אותם.",
        "ru": "Ограничение в промпте следит, чтобы ИИ сделал только то, что просили: имена и комментарии. Если бы он ещё и «чинил» сам, мы бы не знали, что именно поменялось, и он мог бы добавить команды, которых не учили.\nНо это значит, что баги остаются. Их исправляем сами, после того как нашли и записали.",
        "en": "The constraint in the prompt keeps the AI to what we asked: names and comments. If it also \"fixed\" things on its own, we would not know exactly what changed, and it might add commands that were not taught.\nBut it means the bugs stay. We fix them ourselves after finding and documenting them."
      },
      "why": {
        "he": "אחרי כל שינוי של ה־`AI` מריצים שוב ובודקים. \"הקוד נראה יותר טוב\" זה לא \"הקוד עובד\".",
        "ru": "После каждого изменения от ИИ снова запускаем и проверяем. «Код выглядит лучше» не значит «код работает».",
        "en": "After every AI change, run again and check. \"The code looks better\" is not \"the code works\"."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "טבלת תיעוד הממצאים",
        "ru": "Таблица находок",
        "en": "The findings table"
      },
      "text": {
        "he": "שלב 4 בדף: טבלה עם עמודות שורה, קטגוריה, תיאור הכשל ותיקון. מספרי השורות לפי הקוד המקורי:\n• שורה 19, קומפילציה (סעיף 1): חסר `}` שסוגר את המחלקה ← מוסיפים `}` בסוף.\n• שורות 12–13, גבולות מערך (סעיף 2): `i <= q.length` רץ 6 פעמים על מערך של 5, וב־`i = 5` נופל ← `i < q.length`.\n• שורה 15, לוגיקה: `c == p` לא משווה את הטקסט, ולכן גם עם קוד נכון אין הנחה ← `c.equals(p)`.\n• שורה 8, קלט לא תקין (סעיף 2): כמות `0` ו־`-1` נותנות תשלום 0 ו־`-100` ← בדיקה `if (quantity <= 0)` והודעת שגיאה.\n• שורה 6, אבטחה (סעיף 3): הסיסמה כתובה בגלוי בקוד.\n• שמות (סעיף 4): `s p x q c t` ← שמות ברורים (את זה עשה ה־`AI`, ובדקנו).",
        "ru": "Шаг 4 на листе: таблица со столбцами строка, категория, описание сбоя и исправление. Номера строк по исходному коду:\n• Строка 19, компиляция (пункт 1): нет }, которая закрывает класс → добавляем } в конце.\n• Строки 12–13, границы массива (пункт 2): i <= q.length идёт 6 раз по массиву из 5, и при i = 5 падает → i < q.length.\n• Строка 15, логика: c == p не сравнивает текст, поэтому даже с верным кодом скидки нет → c.equals(p).\n• Строка 8, неверный ввод (пункт 2): количества 0 и -1 дают оплату 0 и -100 → проверка if (quantity <= 0) и сообщение об ошибке.\n• Строка 6, безопасность (пункт 3): пароль открыто написан в коде.\n• Имена (пункт 4): s p x q c t → понятные имена (это сделал ИИ, мы проверили).",
        "en": "Step 4 on the sheet: a table with columns line, category, failure description and fix. Line numbers follow the original code:\n• Line 19, compilation (item 1): the } that closes the class is missing → add } at the end.\n• Lines 12–13, array bounds (item 2): i <= q.length runs 6 times over an array of 5 and crashes at i = 5 → i < q.length.\n• Line 15, logic: c == p does not compare the text, so even with the right code there is no discount → c.equals(p).\n• Line 8, invalid input (item 2): quantities 0 and -1 give payments 0 and -100 → a check if (quantity <= 0) and an error message.\n• Line 6, security (item 3): the password is written openly in the code.\n• Names (item 4): s p x q c t → clear names (the AI did this, and we checked)."
      },
      "why": {
        "he": "למה טבלה? כל ממצא עם מספר שורה וקטגוריה: המפתח יודע בדיוק איפה ומה לתקן, ואפשר לסמן מה כבר תוקן. ולמה `==` לא עובד על מחרוזות? `==` בודק אם זה אותו מקום בזיכרון. הטקסט שהמשתמש הקליד נמצא במקום אחר, גם אם האותיות זהות. `equals` משווה את האותיות עצמן.",
        "ru": "Зачем таблица? Каждая находка с номером строки и категорией: разработчик точно знает, где и что исправить, и можно отмечать, что уже исправлено. А почему == не работает со строками? == проверяет, то же ли это место в памяти. Текст, который ввёл пользователь, лежит в другом месте, даже если буквы те же. equals сравнивает сами буквы.",
        "en": "Why a table? Each finding with a line number and a category: the developer knows exactly where and what to fix, and you can mark what is fixed. And why does == not work on strings? == checks whether it is the same place in memory. The text the user typed sits elsewhere, even if the letters are the same. equals compares the letters themselves."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הקוד אחרי התיקונים",
        "ru": "Код после исправлений",
        "en": "The code after the fixes"
      },
      "text": {
        "he": "פתרון אפשרי. כאן בדיקת הכמות כתובה עם `if/else`. הרצנו אותו: עם הקוד הנכון `Admin2026!` יוצא `Customer 0 pays: 100`, `Customer 1 pays: 250`, שתי שורות `invalid quantity`, ו־`Customer 4 pays: 500`. עם קוד שגוי (`1234`) המחירים מלאים: `200`, `500`, `1000`.",
        "ru": "Возможное решение. Здесь проверка количества написана через if/else. Мы его запустили: с правильным кодом Admin2026! выходит Customer 0 pays: 100, Customer 1 pays: 250, две строки invalid quantity и Customer 4 pays: 500. С неверным кодом (1234) цены полные: 200, 500, 1000.",
        "en": "A possible solution. Here the quantity check is written with if/else. We ran it: with the right code Admin2026! it prints Customer 0 pays: 100, Customer 1 pays: 250, two invalid quantity lines, and Customer 4 pays: 500. With a wrong code (1234) the prices are full: 200, 500, 1000."
      },
      "math": [
        "import java.util.Scanner;",
        "public class TicketSystemPR {",
        "    public static void main(String[] args) {",
        "        Scanner input = new Scanner(System.in);",
        "        String adminPassword = \"Admin2026!\";",
        "        int ticketPrice = 100;",
        "        int[] ticketQuantities = {2, 5, 0, -1, 10};",
        "        System.out.println(\"Enter code:\");",
        "        String enteredCode = input.nextLine();",
        "        for (int i = 0; i < ticketQuantities.length; i++) {",
        "            if (ticketQuantities[i] <= 0) {",
        "                System.out.println(\"Customer \" + i + \": invalid quantity \" + ticketQuantities[i]);",
        "            } else {",
        "                int totalPrice = ticketQuantities[i] * ticketPrice;",
        "                if (enteredCode.equals(adminPassword)) {",
        "                    totalPrice = totalPrice / 2;",
        "                }",
        "                System.out.println(\"Customer \" + i + \" pays: \" + totalPrice);",
        "            }",
        "        }",
        "    }",
        "}"
      ],
      "why": {
        "he": "הסיסמה נשארה בקוד: איך מוציאים אותה מהקוד לא נלמד בשיעור. מה שחשוב בסעיף 3 הוא לזהות אותה ולכתוב אותה בטבלת הממצאים.",
        "ru": "Пароль остался в коде: как вынести его из кода, на уроке не проходили. В пункте 3 важно заметить его и записать в таблицу находок.",
        "en": "The password stayed in the code: how to move it out of the code was not covered in class. What matters for item 3 is to spot it and write it in the findings table."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תגובת `PR` למפתח הזוטר",
        "ru": "Комментарий к PR для младшего разработчика",
        "en": "The PR comment for the junior developer"
      },
      "text": {
        "he": "שלב 5 בדף: תגובה בשלוש שורות:\n✅ מה אושר (מה נכון בקוד).\n❌ מה חובה לתקן לפני מיזוג.\n💥 הפלט שהפיל את הקוד.\nלמשל:\n✅ אושר: המבנה וחישוב המחיר (כמות × מחיר) נכונים, ואחרי ה־`Refactoring` השמות וההערות ברורים.\n❌ חובה לתקן לפני מיזוג: `<` במקום `<=` בלולאה, `equals` במקום `==`, בדיקה לכמות 0 ושלילית, והסיסמה שכתובה בקוד.\n💥 הפלט שהפיל את הקוד: אחרי `Customer 4 pays: 1000` התקבל `ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5`.",
        "ru": "Шаг 5 на листе: ответ в три строки:\n✅ Что одобрено (что в коде верно).\n❌ Что обязательно исправить до слияния.\n💥 Вывод, на котором код упал.\nНапример:\n✅ Одобрено: структура и расчёт цены (количество × цена) верны, а после Refactoring имена и комментарии понятны.\n❌ Обязательно до слияния: < вместо <= в цикле, equals вместо ==, проверка количества 0 и меньше, и пароль, написанный в коде.\n💥 Вывод, на котором упало: после Customer 4 pays: 1000 пришло ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5.",
        "en": "Step 5 on the sheet: a reply in three lines:\n✅ What is approved (what is right in the code).\n❌ What must be fixed before the merge.\n💥 The output that crashed the code.\nFor example:\n✅ Approved: the structure and the price calculation (quantity × price) are right, and after the Refactoring the names and comments are clear.\n❌ Must fix before merge: < instead of <= in the loop, equals instead of ==, a check for quantity 0 and below, and the password written in the code.\n💥 The output that crashed: after Customer 4 pays: 1000 came ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5."
      },
      "why": {
        "he": "למה להתחיל ממה שטוב? מפתח שרואה רק ביקורת מתגונן. שורה של \"אושר\" מראה מה לשמור, ושורת ה־💥 נותנת הוכחה: לא \"נראה לי שיש באג\", אלא הפלט עצמו.",
        "ru": "Зачем начинать с хорошего? Разработчик, который видит только критику, защищается. Строка «одобрено» показывает, что оставить, а строка 💥 даёт доказательство: не «мне кажется, тут баг», а сам вывод.",
        "en": "Why start with what is good? A developer who sees only criticism gets defensive. An \"approved\" line shows what to keep, and the 💥 line gives proof: not \"I think there is a bug\" but the output itself."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`Code Review`",
        "ru": "Code Review",
        "en": "Code review"
      },
      "text": {
        "he": "בודקים קוד של מישהו אחר לפני שהוא נכנס לפרודקשן.",
        "ru": "Проверяем чужой код, прежде чем он попадёт в продакшен.",
        "en": "Checking someone else's code before it goes to production."
      }
    },
    {
      "title": {
        "he": "`Zero-Trust`",
        "ru": "Zero-Trust",
        "en": "Zero-Trust"
      },
      "text": {
        "he": "מתקמפל? 0, שלילי וגבולות מערך? סיסמאות בקוד? שמות ברורים?",
        "ru": "Компилируется? 0, отрицательные и границы массива? Пароли в коде? Понятные имена?",
        "en": "Compiles? 0, negatives and array bounds? Passwords in the code? Clear names?"
      }
    },
    {
      "title": {
        "he": "גבולות מערך",
        "ru": "Границы массива",
        "en": "Array bounds"
      },
      "text": {
        "he": "במערך של 5 האינדקסים 0 עד 4. לולאה: `i < q.length`, לא `<=`.",
        "ru": "В массиве из 5 индексы от 0 до 4. Цикл: i < q.length, а не <=.",
        "en": "An array of 5 has indexes 0 to 4. Loop: i < q.length, not <=."
      }
    },
    {
      "title": {
        "he": "מחרוזות",
        "ru": "Строки",
        "en": "Strings"
      },
      "text": {
        "he": "משווים עם `equals`, לא עם `==`.",
        "ru": "Сравниваем через equals, а не ==.",
        "en": "Compare with equals, not ==."
      }
    },
    {
      "title": {
        "he": "`Refactoring`",
        "ru": "Refactoring",
        "en": "Refactoring"
      },
      "text": {
        "he": "משפר שמות והערות, אבל לא מתקן באגים.",
        "ru": "Улучшает имена и комментарии, но не исправляет баги.",
        "en": "Improves names and comments but does not fix bugs."
      }
    },
    {
      "title": {
        "he": "תגובת `PR`",
        "ru": "Комментарий к PR",
        "en": "PR comment"
      },
      "text": {
        "he": "✅ אושר · ❌ חובה לתקן · 💥 הפלט שהפיל.",
        "ru": "✅ одобрено · ❌ обязательно исправить · 💥 вывод, на котором упало.",
        "en": "✅ approved · ❌ must fix · 💥 the output that crashed."
      }
    }
  ],
  "tasks": {
    "groups": {
      "run": {
        "he": "מה הקוד הלקוי עושה",
        "ru": "Что делает плохой код",
        "en": "What the buggy code does"
      },
      "review": {
        "he": "ממצאים ותיקון",
        "ru": "Находки и исправление",
        "en": "Findings and the fix"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "run",
        "label": {
          "he": "מה משלם לקוח 3",
          "ru": "Сколько платит клиент 3",
          "en": "What customer 3 pays"
        },
        "kind": "number",
        "text": {
          "he": "הקוד מדף העבודה, כמו שהוא, אחרי שהוסיפו את ה־`}` החסר בסוף. המשתמש הקליד `Admin2026!`. מה תדפיס התוכנית בשורה של `Customer 3`?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```",
          "ru": "Код с рабочего листа как есть, только в конце добавили недостающую }. Пользователь ввёл Admin2026!. Что программа напечатает в строке Customer 3?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```",
          "en": "The code from the worksheet as is, after adding the missing } at the end. The user typed Admin2026!. What does the program print on the Customer 3 line?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```"
        },
        "example": {
          "he": "נתונים לדוגמה, לא מהשיעור: `q = {1, 4}`, `x = 30`: לקוח 1 משלם `4 × 30 = 120`.",
          "ru": "Пример придуман: q = {1, 4}, x = 30: клиент 1 платит 4 × 30 = 120.",
          "en": "Made-up example: q = {1, 4}, x = 30: customer 1 pays 4 × 30 = 120."
        },
        "answer": {
          "value": "-100"
        },
        "hints": [
          {
            "he": "לקוח 3 הוא `q[3]`. האינדקסים מתחילים מ־0.",
            "ru": "Клиент 3 это q[3]. Индексы начинаются с 0.",
            "en": "Customer 3 is q[3]. Indexes start at 0."
          },
          {
            "he": "האם ההנחה עובדת? בדוק את `c == p`.",
            "ru": "Срабатывает ли скидка? Проверь c == p.",
            "en": "Does the discount work? Check c == p."
          }
        ],
        "solution": [
          "q[3] = -1",
          "t = -1 × 100 = -100",
          {
            "he": "`c == p` לא נכון, אין חילוק ב־2",
            "ru": "c == p ложно, деления на 2 нет",
            "en": "c == p is false, no division by 2"
          },
          "Customer 3 pays: -100",
          {
            "he": "תשובה: -100",
            "ru": "Ответ: -100",
            "en": "Answer: -100"
          }
        ]
      },
      {
        "id": "t2",
        "group": "run",
        "label": {
          "he": "כמה שורות לפני הנפילה",
          "ru": "Сколько строк до падения",
          "en": "How many lines before the crash"
        },
        "kind": "number",
        "text": {
          "he": "הקוד מדף העבודה, כמו שהוא, אחרי שהוסיפו את ה־`}` החסר בסוף. המשתמש הקליד `Admin2026!`. כמה שורות `Customer ... pays` יודפסו לפני שהתוכנית נופלת?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```",
          "ru": "Код с рабочего листа как есть, только в конце добавили недостающую }. Пользователь ввёл Admin2026!. Сколько строк Customer ... pays напечатается, прежде чем программа упадёт?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```",
          "en": "The code from the worksheet as is, after adding the missing } at the end. The user typed Admin2026!. How many Customer ... pays lines are printed before the program crashes?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```"
        },
        "example": {
          "he": "נתונים לדוגמה, לא מהשיעור: במערך של 2 עם `i <= q.length`: שתי שורות, ואז נפילה ב־`Index 2`.",
          "ru": "Пример придуман: В массиве из 2 с i <= q.length: две строки, потом падение на Index 2.",
          "en": "Made-up example: In an array of 2 with i <= q.length: two lines, then a crash at Index 2."
        },
        "answer": {
          "value": "5"
        },
        "hints": [
          {
            "he": "`q.length` הוא 5.",
            "ru": "q.length равно 5.",
            "en": "q.length is 5."
          },
          {
            "he": "אילו ערכים של `i` עוד נמצאים בתוך המערך?",
            "ru": "Какие значения i ещё внутри массива?",
            "en": "Which values of i are still inside the array?"
          }
        ],
        "solution": [
          {
            "he": "`i = 0, 1, 2, 3, 4` תקינים: 5 שורות",
            "ru": "i = 0, 1, 2, 3, 4 в порядке: 5 строк",
            "en": "i = 0, 1, 2, 3, 4 are fine: 5 lines"
          },
          {
            "he": "`i = 5` עדיין עובר את `i <= 5`, אבל `q[5]` לא קיים: נפילה לפני ההדפסה",
            "ru": "i = 5 ещё проходит i <= 5, но q[5] нет: падение до печати",
            "en": "i = 5 still passes i <= 5, but q[5] does not exist: a crash before printing"
          },
          {
            "he": "תשובה: 5",
            "ru": "Ответ: 5",
            "en": "Answer: 5"
          }
        ]
      },
      {
        "id": "t3",
        "group": "run",
        "label": {
          "he": "באיזה אינדקס נופל",
          "ru": "На каком индексе падает",
          "en": "Which index crashes"
        },
        "kind": "number",
        "text": {
          "he": "הקוד מדף העבודה, כמו שהוא, אחרי שהוסיפו את ה־`}` החסר בסוף. המשתמש הקליד `Admin2026!`. איזה אינדקס יופיע בהודעת השגיאה `Index ... out of bounds`?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```",
          "ru": "Код с рабочего листа как есть, только в конце добавили недостающую }. Пользователь ввёл Admin2026!. Какой индекс будет в сообщении об ошибке Index ... out of bounds?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```",
          "en": "The code from the worksheet as is, after adding the missing } at the end. The user typed Admin2026!. Which index appears in the error message Index ... out of bounds?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```"
        },
        "example": {
          "he": "נתונים לדוגמה, לא מהשיעור: מערך של 3 עם `i <= q.length` נופל ב־`Index 3 out of bounds for length 3`.",
          "ru": "Пример придуман: Массив из 3 с i <= q.length падает на Index 3 out of bounds for length 3.",
          "en": "Made-up example: An array of 3 with i <= q.length crashes with Index 3 out of bounds for length 3."
        },
        "answer": {
          "value": "5"
        },
        "hints": [
          {
            "he": "האינדקס האחרון במערך של 5 הוא 4.",
            "ru": "Последний индекс в массиве из 5 это 4.",
            "en": "The last index in an array of 5 is 4."
          }
        ],
        "solution": [
          {
            "he": "הלולאה רצה עד `i <= 5`",
            "ru": "Цикл идёт до i <= 5",
            "en": "The loop runs until i <= 5"
          },
          {
            "he": "`q[5]` לא קיים",
            "ru": "q[5] не существует",
            "en": "q[5] does not exist"
          },
          "Index 5 out of bounds for length 5",
          {
            "he": "תשובה: 5",
            "ru": "Ответ: 5",
            "en": "Answer: 5"
          }
        ]
      },
      {
        "id": "t4",
        "group": "run",
        "label": {
          "he": "האם יש הנחה",
          "ru": "Есть ли скидка",
          "en": "Is there a discount"
        },
        "kind": "number",
        "text": {
          "he": "הקוד מדף העבודה, כמו שהוא, אחרי שהוסיפו את ה־`}` החסר בסוף. המשתמש הקליד `Admin2026!`. מה משלם `Customer 0`?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```",
          "ru": "Код с рабочего листа как есть, только в конце добавили недостающую }. Пользователь ввёл Admin2026!. Сколько платит Customer 0?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```",
          "en": "The code from the worksheet as is, after adding the missing } at the end. The user typed Admin2026!. What does Customer 0 pay?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        // סיסמת מנהל למתן הנחה\n        String p = \"Admin2026!\";\n        int x = 100; // מחיר כרטיס בסיסי\n        int[] q = {2, 5, 0, -1, 10}; // כמויות שהוזמנו ע\"י 5 לקוחות\n        System.out.println(\"Enter code:\");\n        String c = s.nextLine();\n        // לולאה לעיבוד 5 ההזמנות\n        for (int i = 0; i <= q.length; i++) {\n            int t = q[i] * x;\n            // בדיקת קוד מנהל ל-50% הנחה\n            if (c == p) {\n                t = t / 2;\n            }\n            System.out.println(\"Customer \" + i + \" pays: \" + t);\n        }}\n}\n```"
        },
        "example": {
          "he": "נתונים לדוגמה, לא מהשיעור: `q = {1, 4}`, `x = 30`: לקוח 0 משלם 30 כשאין הנחה.",
          "ru": "Пример придуман: q = {1, 4}, x = 30: клиент 0 платит 30 без скидки.",
          "en": "Made-up example: q = {1, 4}, x = 30: customer 0 pays 30 with no discount."
        },
        "answer": {
          "value": "200"
        },
        "hints": [
          {
            "he": "`q[0] = 2`, מחיר 100.",
            "ru": "q[0] = 2, цена 100.",
            "en": "q[0] = 2, price 100."
          },
          {
            "he": "האם `c == p` נכון כשהטקסט הוקלד במקלדת?",
            "ru": "Истинно ли c == p, когда текст набран с клавиатуры?",
            "en": "Is c == p true when the text was typed on the keyboard?"
          }
        ],
        "solution": [
          "t = 2 × 100 = 200",
          {
            "he": "`c == p` משווה מקום בזיכרון, לא טקסט: לא נכון",
            "ru": "c == p сравнивает место в памяти, а не текст: ложно",
            "en": "c == p compares memory places, not text: false"
          },
          {
            "he": "אין הנחה, `t` נשאר 200",
            "ru": "Скидки нет, t остаётся 200",
            "en": "No discount, t stays 200"
          },
          {
            "he": "תשובה: 200",
            "ru": "Ответ: 200",
            "en": "Answer: 200"
          }
        ]
      },
      {
        "id": "t5",
        "group": "review",
        "label": {
          "he": "למה אין הנחה",
          "ru": "Почему нет скидки",
          "en": "Why there is no discount"
        },
        "kind": "choice",
        "text": {
          "he": "בקוד הלקוי המשתמש הקליד את הקוד הנכון `Admin2026!`, ובכל זאת אין הנחה. למה?",
          "ru": "В плохом коде пользователь ввёл верный код Admin2026!, и всё равно скидки нет. Почему?",
          "en": "In the buggy code the user typed the right code Admin2026!, yet there is no discount. Why?"
        },
        "options": [
          {
            "he": "`c == p` לא משווה את הטקסט, צריך `c.equals(p)`",
            "ru": "c == p не сравнивает текст, нужен c.equals(p)",
            "en": "c == p does not compare the text, c.equals(p) is needed"
          },
          {
            "he": "`t / 2` הוא חילוק שלמים",
            "ru": "t / 2 это деление целых",
            "en": "t / 2 is integer division"
          },
          {
            "he": "הסיסמה בקוד שגויה",
            "ru": "Пароль в коде неверный",
            "en": "The password in the code is wrong"
          }
        ],
        "example": {
          "he": "גם `\"abc\" == sc.nextLine()` ייתן `false`, אפילו אם הקלידו `abc`.",
          "ru": "И \"abc\" == sc.nextLine() даст false, даже если ввели abc.",
          "en": "\"abc\" == sc.nextLine() also gives false, even if abc was typed."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "הבעיה בשורה 15.",
            "ru": "Проблема в строке 15.",
            "en": "The problem is on line 15."
          }
        ],
        "solution": [
          {
            "he": "`==` על מחרוזות בודק אם זה אותו מקום בזיכרון",
            "ru": "== на строках проверяет, то же ли это место в памяти",
            "en": "== on strings checks if it is the same place in memory"
          },
          {
            "he": "הטקסט מהמקלדת נמצא במקום אחר, ולכן `false`",
            "ru": "Текст с клавиатуры лежит в другом месте, поэтому false",
            "en": "The keyboard text is elsewhere, so false"
          },
          {
            "he": "תשובה: `==` לא משווה טקסט, צריך `equals`",
            "ru": "Ответ: == не сравнивает текст, нужен equals",
            "en": "Answer: == does not compare text, equals is needed"
          }
        ]
      },
      {
        "id": "t6",
        "group": "review",
        "label": {
          "he": "איזה סעיף נכשל",
          "ru": "Какой пункт провален",
          "en": "Which item fails"
        },
        "kind": "choice",
        "text": {
          "he": "לקוח 3 הזמין `-1` כרטיסים ומשלם `-100`. לאיזה סעיף של `Zero-Trust` זה שייך?",
          "ru": "Клиент 3 заказал -1 билет и платит -100. К какому пункту Zero-Trust это относится?",
          "en": "Customer 3 ordered -1 tickets and pays -100. Which Zero-Trust item does this belong to?"
        },
        "options": [
          {
            "he": "סעיף 1: מתקמפל",
            "ru": "Пункт 1: компилируется",
            "en": "Item 1: compiles"
          },
          {
            "he": "סעיף 2: 0, שלילי וגבולות מערך",
            "ru": "Пункт 2: 0, отрицательные и границы массива",
            "en": "Item 2: 0, negatives and array bounds"
          },
          {
            "he": "סעיף 3: סיסמאות",
            "ru": "Пункт 3: пароли",
            "en": "Item 3: passwords"
          },
          {
            "he": "סעיף 4: שמות",
            "ru": "Пункт 4: имена",
            "en": "Item 4: names"
          }
        ],
        "example": {
          "he": "שם משתנה `q` שייך לסעיף 4: הוא לא אומר מה יש בו.",
          "ru": "Имя переменной q относится к пункту 4: оно не говорит, что внутри.",
          "en": "A variable name q belongs to item 4: it does not say what is inside."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "הסעיפים: קומפילציה, ערכים בעייתיים, סיסמאות, שמות.",
            "ru": "Пункты: компиляция, проблемные значения, пароли, имена.",
            "en": "The items: compilation, problem values, passwords, names."
          }
        ],
        "solution": [
          {
            "he": "סעיף 2 בודק `0`, מספר שלילי וגבולות מערך",
            "ru": "Пункт 2 проверяет 0, отрицательные числа и границы массива",
            "en": "Item 2 checks 0, negative numbers and array bounds"
          },
          {
            "he": "`-1` הוא מספר שלילי",
            "ru": "-1 это отрицательное число",
            "en": "-1 is a negative number"
          },
          {
            "he": "תשובה: סעיף 2",
            "ru": "Ответ: пункт 2",
            "en": "Answer: item 2"
          }
        ]
      },
      {
        "id": "t7",
        "group": "review",
        "label": {
          "he": "מה עשה הפרומפט",
          "ru": "Что сделал промпт",
          "en": "What the prompt did"
        },
        "kind": "choice",
        "text": {
          "he": "הרצנו את פרומפט ה־`Refactoring` (\"תן שמות משמעותיים... אל תשנה את הלוגיקה\") ואז את הקוד החדש. מה יצא?",
          "ru": "Мы запустили промпт Refactoring («дай понятные имена… не меняй логику»), а потом новый код. Что вышло?",
          "en": "We ran the Refactoring prompt (\"give meaningful names… do not change the logic\") and then the new code. What came out?"
        },
        "options": [
          {
            "he": "כל הבאגים תוקנו",
            "ru": "Все баги исправлены",
            "en": "All bugs were fixed"
          },
          {
            "he": "הקוד לא מתקמפל בכלל",
            "ru": "Код вообще не компилируется",
            "en": "The code does not compile at all"
          },
          {
            "he": "מתקמפל, שמות ברורים, אבל אותם באגים ואותה נפילה ב־`Index 5`",
            "ru": "Компилируется, имена понятные, но те же баги и то же падение на Index 5",
            "en": "Compiles, clear names, but the same bugs and the same crash at Index 5"
          }
        ],
        "example": {
          "he": "אילוץ אחר שאפשר לכתוב: \"אל תוסיף פקודות מתקדמות שלא נלמדו\".",
          "ru": "Другое ограничение, которое можно написать: «не добавляй сложные команды, которых не учили».",
          "en": "Another constraint you can write: \"do not add advanced commands that were not taught\"."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "מה ביקשנו מה־`AI` לא לשנות?",
            "ru": "Что мы просили ИИ не менять?",
            "en": "What did we ask the AI not to change?"
          }
        ],
        "solution": [
          {
            "he": "הלוגיקה לא השתנתה: `<=`, `==` והכמויות נשארו",
            "ru": "Логика не изменилась: <=, == и количества остались",
            "en": "The logic did not change: <=, == and the quantities stayed"
          },
          {
            "he": "השמות השתנו, והקוד מתקמפל (ה־`}` נסגר)",
            "ru": "Имена поменялись, и код компилируется (} закрыта)",
            "en": "The names changed, and the code compiles (the } was closed)"
          },
          {
            "he": "תשובה: מתקמפל, אבל אותם באגים ואותה נפילה",
            "ru": "Ответ: компилируется, но те же баги и то же падение",
            "en": "Answer: it compiles, but the same bugs and the same crash"
          }
        ]
      },
      {
        "id": "t8",
        "group": "review",
        "label": {
          "he": "אחרי התיקון",
          "ru": "После исправления",
          "en": "After the fix"
        },
        "kind": "number",
        "text": {
          "he": "אותה מערכת אחרי התיקונים (פתרון אפשרי). המשתמש הקליד `Admin2026!`. מה משלם `Customer 1`?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner input = new Scanner(System.in);\n        String adminPassword = \"Admin2026!\";\n        int ticketPrice = 100;\n        int[] ticketQuantities = {2, 5, 0, -1, 10};\n        System.out.println(\"Enter code:\");\n        String enteredCode = input.nextLine();\n        for (int i = 0; i < ticketQuantities.length; i++) {\n            if (ticketQuantities[i] <= 0) {\n                System.out.println(\"Customer \" + i + \": invalid quantity \" + ticketQuantities[i]);\n            } else {\n                int totalPrice = ticketQuantities[i] * ticketPrice;\n                if (enteredCode.equals(adminPassword)) {\n                    totalPrice = totalPrice / 2;\n                }\n                System.out.println(\"Customer \" + i + \" pays: \" + totalPrice);\n            }\n        }\n    }\n}\n```",
          "ru": "Та же система после исправлений (возможное решение). Пользователь ввёл Admin2026!. Сколько платит Customer 1?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner input = new Scanner(System.in);\n        String adminPassword = \"Admin2026!\";\n        int ticketPrice = 100;\n        int[] ticketQuantities = {2, 5, 0, -1, 10};\n        System.out.println(\"Enter code:\");\n        String enteredCode = input.nextLine();\n        for (int i = 0; i < ticketQuantities.length; i++) {\n            if (ticketQuantities[i] <= 0) {\n                System.out.println(\"Customer \" + i + \": invalid quantity \" + ticketQuantities[i]);\n            } else {\n                int totalPrice = ticketQuantities[i] * ticketPrice;\n                if (enteredCode.equals(adminPassword)) {\n                    totalPrice = totalPrice / 2;\n                }\n                System.out.println(\"Customer \" + i + \" pays: \" + totalPrice);\n            }\n        }\n    }\n}\n```",
          "en": "The same system after the fixes (a possible solution). The user typed Admin2026!. What does Customer 1 pay?\n```\nimport java.util.Scanner;\npublic class TicketSystemPR {\n    public static void main(String[] args) {\n        Scanner input = new Scanner(System.in);\n        String adminPassword = \"Admin2026!\";\n        int ticketPrice = 100;\n        int[] ticketQuantities = {2, 5, 0, -1, 10};\n        System.out.println(\"Enter code:\");\n        String enteredCode = input.nextLine();\n        for (int i = 0; i < ticketQuantities.length; i++) {\n            if (ticketQuantities[i] <= 0) {\n                System.out.println(\"Customer \" + i + \": invalid quantity \" + ticketQuantities[i]);\n            } else {\n                int totalPrice = ticketQuantities[i] * ticketPrice;\n                if (enteredCode.equals(adminPassword)) {\n                    totalPrice = totalPrice / 2;\n                }\n                System.out.println(\"Customer \" + i + \" pays: \" + totalPrice);\n            }\n        }\n    }\n}\n```"
        },
        "example": {
          "he": "נתונים לדוגמה, לא מהשיעור: כמות 4, מחיר 30, עם הנחה: `4 × 30 / 2 = 60`.",
          "ru": "Пример придуман: Количество 4, цена 30, со скидкой: 4 × 30 / 2 = 60.",
          "en": "Made-up example: Quantity 4, price 30, with the discount: 4 × 30 / 2 = 60."
        },
        "answer": {
          "value": "250"
        },
        "hints": [
          {
            "he": "`ticketQuantities[1] = 5`, וזה יותר מ־0.",
            "ru": "ticketQuantities[1] = 5, это больше 0.",
            "en": "ticketQuantities[1] = 5, which is more than 0."
          },
          {
            "he": "עכשיו `equals` משווה את הטקסט.",
            "ru": "Теперь equals сравнивает текст.",
            "en": "Now equals compares the text."
          }
        ],
        "solution": [
          "5 × 100 = 500",
          {
            "he": "`equals` נכון ← `500 / 2 = 250`",
            "ru": "equals истинно → 500 / 2 = 250",
            "en": "equals is true → 500 / 2 = 250"
          },
          {
            "he": "תשובה: 250",
            "ru": "Ответ: 250",
            "en": "Answer: 250"
          }
        ]
      },
      {
        "id": "t9",
        "group": "review",
        "label": {
          "he": "הודעת קומפילציה",
          "ru": "Сообщение компилятора",
          "en": "The compiler message"
        },
        "kind": "choice",
        "text": {
          "he": "בקוד הלקוי יצא `reached end of file while parsing` בשורה 19. מה זה אומר?",
          "ru": "В плохом коде вышло reached end of file while parsing в строке 19. Что это значит?",
          "en": "The buggy code gave reached end of file while parsing on line 19. What does it mean?"
        },
        "options": [
          {
            "he": "יש מתודה שלא קיימת",
            "ru": "Есть метод, которого не существует",
            "en": "There is a method that does not exist"
          },
          {
            "he": "חסר `}` שסוגר בלוק",
            "ru": "Не хватает }, которая закрывает блок",
            "en": "A } that closes a block is missing"
          },
          {
            "he": "הלולאה רצה יותר מדי",
            "ru": "Цикл идёт слишком долго",
            "en": "The loop runs too far"
          }
        ],
        "example": {
          "he": "הודעה אחרת: `cannot find symbol` אומרת שיש שם (משתנה או מתודה) שהקומפיילר לא מכיר.",
          "ru": "Другое сообщение: cannot find symbol значит, что есть имя (переменная или метод), которого компилятор не знает.",
          "en": "Another message: cannot find symbol says there is a name (variable or method) the compiler does not know."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "\"הגיע לסוף הקובץ\" לפני שסיים לקרוא משהו.",
            "ru": "«Дошёл до конца файла», не дочитав что-то.",
            "en": "\"Reached the end of the file\" before finishing something."
          },
          {
            "he": "ספור את הסוגריים המסולסלים.",
            "ru": "Посчитай фигурные скобки.",
            "en": "Count the curly braces."
          }
        ],
        "solution": [
          {
            "he": "נפתחו 3 בלוקים: מחלקה, `main`, `for` (ועוד `if` שנסגר)",
            "ru": "Открыто 3 блока: класс, main, for (и if, который закрыт)",
            "en": "3 blocks were opened: class, main, for (plus an if that is closed)"
          },
          {
            "he": "בסוף יש רק `}}`: המחלקה לא נסגרה",
            "ru": "В конце только }}: класс не закрыт",
            "en": "At the end there is only }}: the class is not closed"
          },
          {
            "he": "תשובה: חסר `}`",
            "ru": "Ответ: не хватает }",
            "en": "Answer: a } is missing"
          }
        ]
      },
      {
        "id": "t10",
        "group": "review",
        "label": {
          "he": "איזה שם כתוב נכון",
          "ru": "Какое имя написано правильно",
          "en": "Which name is written right"
        },
        "kind": "choice",
        "text": {
          "he": "סעיף 4 של `Zero-Trust`: איזה שם משתנה כתוב ב־`CamelCase`?",
          "ru": "Пункт 4 Zero-Trust: какое имя переменной написано в CamelCase?",
          "en": "Zero-Trust item 4: which variable name is written in CamelCase?"
        },
        "options": [
          "t",
          "total_price",
          "totalPrice"
        ],
        "example": {
          "he": "`enteredCode` גם הוא `CamelCase`: `entered` ו־`Code` מחוברות, ה־`C` גדולה.",
          "ru": "enteredCode тоже CamelCase: entered и Code соединены, C большая.",
          "en": "enteredCode is CamelCase too: entered and Code are joined, the C is capital."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "ב־`CamelCase` אין רווחים ואין קו תחתון.",
            "ru": "В CamelCase нет пробелов и нет подчёркивания.",
            "en": "CamelCase has no spaces and no underscore."
          },
          {
            "he": "כל מילה חדשה מתחילה באות גדולה, והראשונה בקטנה.",
            "ru": "Каждое новое слово с большой буквы, а первое с маленькой.",
            "en": "Each new word starts with a capital, the first one with a small letter."
          }
        ],
        "solution": [
          {
            "he": "`t` לא אומר כלום",
            "ru": "t ничего не говорит",
            "en": "t says nothing"
          },
          {
            "he": "`total_price` זה `snake_case`",
            "ru": "total_price это snake_case",
            "en": "total_price is snake_case"
          },
          {
            "he": "`totalPrice`: שתי מילים, בלי רווח, `P` גדולה",
            "ru": "totalPrice: два слова, без пробела, большая P",
            "en": "totalPrice: two words, no space, a capital P"
          },
          {
            "he": "תשובה: `totalPrice`",
            "ru": "Ответ: totalPrice",
            "en": "Answer: totalPrice"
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
          "he": "נתונים לדוגמה, לא מהשיעור. כמה שורות `pays` יודפסו לפני שהתוכנית נופלת?\n```\nint[] q = {3, 1, 4};\nint x = 50;\nfor (int i = 0; i <= q.length; i++) {\n    int t = q[i] * x;\n    System.out.println(\"Customer \" + i + \" pays: \" + t);\n}\n```",
          "ru": "Пример придуман. Сколько строк pays напечатается, прежде чем программа упадёт?\n```\nint[] q = {3, 1, 4};\nint x = 50;\nfor (int i = 0; i <= q.length; i++) {\n    int t = q[i] * x;\n    System.out.println(\"Customer \" + i + \" pays: \" + t);\n}\n```",
          "en": "Made-up example. How many pays lines are printed before the program crashes?\n```\nint[] q = {3, 1, 4};\nint x = 50;\nfor (int i = 0; i <= q.length; i++) {\n    int t = q[i] * x;\n    System.out.println(\"Customer \" + i + \" pays: \" + t);\n}\n```"
        },
        "example": {
          "he": "במערך של 5 עם `<=` יצאו 5 שורות, ואז `Index 5`.",
          "ru": "В массиве из 5 с <= вышло 5 строк, потом Index 5.",
          "en": "In an array of 5 with <= there were 5 lines, then Index 5."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "`q.length` הוא 3. האינדקסים 0, 1, 2.",
            "ru": "q.length равно 3. Индексы 0, 1, 2.",
            "en": "q.length is 3. Indexes 0, 1, 2."
          }
        ],
        "solution": [
          {
            "he": "`i = 0, 1, 2`: שלוש שורות",
            "ru": "i = 0, 1, 2: три строки",
            "en": "i = 0, 1, 2: three lines"
          },
          {
            "he": "`i = 3`: `q[3]` לא קיים, נפילה",
            "ru": "i = 3: q[3] нет, падение",
            "en": "i = 3: q[3] does not exist, a crash"
          },
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": "2.1",
        "kind": "number",
        "text": {
          "he": "נתונים לדוגמה, לא מהשיעור. מה משלם `Customer 2`?\n```\nint[] q = {2, 0, 3};\nint x = 50;\nfor (int i = 0; i < q.length; i++) {\n    if (q[i] <= 0) {\n        System.out.println(\"Customer \" + i + \": invalid\");\n    } else {\n        System.out.println(\"Customer \" + i + \" pays: \" + q[i] * x);\n    }\n}\n```",
          "ru": "Пример придуман. Сколько платит Customer 2?\n```\nint[] q = {2, 0, 3};\nint x = 50;\nfor (int i = 0; i < q.length; i++) {\n    if (q[i] <= 0) {\n        System.out.println(\"Customer \" + i + \": invalid\");\n    } else {\n        System.out.println(\"Customer \" + i + \" pays: \" + q[i] * x);\n    }\n}\n```",
          "en": "Made-up example. What does Customer 2 pay?\n```\nint[] q = {2, 0, 3};\nint x = 50;\nfor (int i = 0; i < q.length; i++) {\n    if (q[i] <= 0) {\n        System.out.println(\"Customer \" + i + \": invalid\");\n    } else {\n        System.out.println(\"Customer \" + i + \" pays: \" + q[i] * x);\n    }\n}\n```"
        },
        "example": {
          "he": "`Customer 1` באותו קוד: `q[1] = 0`, ולכן מודפס `Customer 1: invalid`.",
          "ru": "Customer 1 в том же коде: q[1] = 0, поэтому печатается Customer 1: invalid.",
          "en": "Customer 1 in the same code: q[1] = 0, so Customer 1: invalid is printed."
        },
        "answer": {
          "value": "150"
        },
        "hints": [
          {
            "he": "`q[2]` הוא האיבר השלישי.",
            "ru": "q[2] это третий элемент.",
            "en": "q[2] is the third element."
          },
          {
            "he": "האם הוא `<= 0`?",
            "ru": "Он <= 0?",
            "en": "Is it <= 0?"
          }
        ],
        "solution": [
          "q[2] = 3",
          {
            "he": "3 לא קטן או שווה 0, אז `else`",
            "ru": "3 не меньше и не равно 0, значит else",
            "en": "3 is not <= 0, so else"
          },
          "3 × 50 = 150",
          {
            "he": "תשובה: 150",
            "ru": "Ответ: 150",
            "en": "Answer: 150"
          }
        ]
      },
      {
        "id": "a3",
        "level": 3,
        "label": "3.1",
        "kind": "text",
        "text": {
          "he": "נתונים לדוגמה, לא מהשיעור. המשתמש הקליד `abc`. מה התוכנית מדפיסה? (שתי מילים, לפי הסדר)\n```\nScanner sc = new Scanner(System.in);\nString a = sc.nextLine();\nString b = \"abc\";\nif (a == b) {\n    System.out.println(\"same\");\n} else {\n    System.out.println(\"different\");\n}\nif (a.equals(b)) {\n    System.out.println(\"equal\");\n} else {\n    System.out.println(\"not equal\");\n}\n```",
          "ru": "Пример придуман. Пользователь ввёл abc. Что напечатает программа? (два слова, по порядку)\n```\nScanner sc = new Scanner(System.in);\nString a = sc.nextLine();\nString b = \"abc\";\nif (a == b) {\n    System.out.println(\"same\");\n} else {\n    System.out.println(\"different\");\n}\nif (a.equals(b)) {\n    System.out.println(\"equal\");\n} else {\n    System.out.println(\"not equal\");\n}\n```",
          "en": "Made-up example. The user typed abc. What does the program print? (two words, in order)\n```\nScanner sc = new Scanner(System.in);\nString a = sc.nextLine();\nString b = \"abc\";\nif (a == b) {\n    System.out.println(\"same\");\n} else {\n    System.out.println(\"different\");\n}\nif (a.equals(b)) {\n    System.out.println(\"equal\");\n} else {\n    System.out.println(\"not equal\");\n}\n```"
        },
        "example": {
          "he": "אם הקלידו `xyz`, יודפס `different` ואחריו `not equal`.",
          "ru": "Если ввели xyz, напечатается different, а потом not equal.",
          "en": "If xyz was typed, different is printed and then not equal."
        },
        "answer": {
          "accept": [
            "different equal",
            "different, equal"
          ]
        },
        "hints": [
          {
            "he": "`a` הגיע מהמקלדת, `b` כתוב בקוד.",
            "ru": "a пришло с клавиатуры, b написано в коде.",
            "en": "a came from the keyboard, b is written in the code."
          },
          {
            "he": "`==` בודק מקום בזיכרון, `equals` בודק אותיות.",
            "ru": "== проверяет место в памяти, equals проверяет буквы.",
            "en": "== checks the memory place, equals checks the letters."
          }
        ],
        "solution": [
          {
            "he": "`a == b`: מקומות שונים בזיכרון ← `different`",
            "ru": "a == b: разные места в памяти → different",
            "en": "a == b: different memory places → different"
          },
          {
            "he": "`a.equals(b)`: אותן אותיות ← `equal`",
            "ru": "a.equals(b): те же буквы → equal",
            "en": "a.equals(b): the same letters → equal"
          },
          {
            "he": "תשובה: `different equal`",
            "ru": "Ответ: different equal",
            "en": "Answer: different equal"
          }
        ]
      }
    ]
  }
};
