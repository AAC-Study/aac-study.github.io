/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value in this file was checked by compiling and running the Java code (javac/java) with the given input. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["algo-2026-11-22"] = {
  "id": "algo-2026-11-22",
  "subject": "algo",
  "date": "2026-11-22",
  "title": {
    "he": "מערכים",
    "ru": "Массивы",
    "en": "Arrays"
  },
  "summary": {
    "he": "מערך: הרבה ערכים מאותו טיפוס תחת שם אחד. `int[] numbers = {58, 70, 98}`, אינדקס שמתחיל ב־`0`, `new int[3]`, `numbers.length`, לולאה שעוברת על כל המערך, קליטה עם `Scanner`, ערכי ברירת מחדל `0` ו־`null`, `Arrays.toString`, ושני תרגילים: מספרים עוקבים ושינוי תא לפי אינדקס.",
    "ru": "Массив: много значений одного типа под одним именем. int[] numbers = {58, 70, 98}, индекс с 0, new int[3], numbers.length, цикл по всему массиву, ввод через Scanner, значения по умолчанию 0 и null, Arrays.toString и две задачи: числа подряд и замена ячейки по индексу.",
    "en": "An array: many values of one type under one name. int[] numbers = {58, 70, 98}, an index that starts at 0, new int[3], numbers.length, a loop over the whole array, reading with Scanner, the default values 0 and null, Arrays.toString, and two exercises: consecutive numbers and changing a cell by its index."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "למה צריך מערך",
        "ru": "Зачем нужен массив",
        "en": "Why we need an array"
      },
      "text": {
        "he": "עד היום, כדי לשמור ציונים של כמה תלמידים, יצרנו משתנה לכל ציון: `avg1`, `avg2`, `avg3`. הם נפרדים, אין ביניהם קשר, ועם הרבה תלמידים זה לא נוח.\nמערך הוא משתנה שמחזיק הרבה ערכים מאותו טיפוס תחת שם אחד. בזיכרון הוא תופס תאים צמודים, תא אחרי תא.",
        "ru": "До сих пор, чтобы хранить оценки нескольких учеников, мы делали переменную на каждую: avg1, avg2, avg3. Они отдельные, между ними нет связи, и при многих учениках это неудобно.\nМассив это переменная, которая хранит много значений одного типа под одним именем. В памяти он занимает соседние ячейки, одну за другой.",
        "en": "Until now, to keep the grades of several students, we made a variable for each grade: avg1, avg2, avg3. They are separate, not connected, and with many students it is awkward.\nAn array is a variable that holds many values of one type under one name. In memory it takes neighbouring cells, one after another."
      },
      "why": {
        "he": "כשהכול תחת שם אחד, אפשר לעבור על כל הערכים בלולאה. בשיעור נאמר שזה השימוש הגדול של לולאות: לעבור על מערכים.",
        "ru": "Когда всё под одним именем, по всем значениям можно пройти циклом. На уроке сказали, что это главное применение циклов: проходить по массивам.",
        "en": "With everything under one name, a loop can go over all the values. In class it was said that this is the main use of loops: going over arrays."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "יצירת מערך עם ערכים, ואינדקס מ־0",
        "ru": "Массив со значениями и индекс с 0",
        "en": "An array with values, and the index from 0"
      },
      "text": {
        "he": "כותבים את הטיפוס, ואחריו סוגריים מרובעים `[]`: `int[]`. אחרי השם, `=` וסוגריים מסולסלים עם הערכים, מופרדים בפסיקים.\nלכל תא יש מספר: אינדקס. הספירה מתחילה ב־`0`: האיבר הראשון ב־`numbers[0]`, השני ב־`numbers[1]`, השלישי ב־`numbers[2]`.",
        "ru": "Пишем тип, а за ним квадратные скобки []: int[]. После имени = и фигурные скобки со значениями через запятую.\nУ каждой ячейки есть номер: индекс. Счёт начинается с 0: первый элемент в numbers[0], второй в numbers[1], третий в numbers[2].",
        "en": "Write the type and then square brackets []: int[]. After the name, = and curly brackets with the values, separated by commas.\nEach cell has a number: the index. Counting starts at 0: the first element is numbers[0], the second numbers[1], the third numbers[2]."
      },
      "math": [
        "int[] numbers = {58, 70, 98};",
        "System.out.println(numbers[0]);",
        "System.out.println(numbers[2]);",
        "",
        "// 58",
        "// 98"
      ],
      "why": {
        "he": "`[]` אומר ל־`Java` שזה לא משתנה אחד אלא קבוצה. האינדקס הוא \"כמה צעדים מההתחלה\", ולכן הראשון במרחק `0`.",
        "ru": "[] говорит Java, что это не одна переменная, а группа. Индекс это «сколько шагов от начала», поэтому первый на расстоянии 0.",
        "en": "[] tells Java this is not one variable but a group. The index is \"how many steps from the start\", so the first one is 0 steps away."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "משתנים בתוך מערך, ושינוי תא",
        "ru": "Переменные в массиве и замена ячейки",
        "en": "Variables in an array, and changing a cell"
      },
      "text": {
        "he": "בתוך הסוגריים המסולסלים אפשר לשים גם משתנים מאותו טיפוס: `{num1, num2, num3}`.\nכדי לשנות תא, כותבים את האינדקס: `numbers[0] = 23`. זו השמה רגילה, רק לתא אחד.\nכל האיברים חייבים להיות מהטיפוס של המערך. אם שמים מחרוזת במערך של `int`, מקבלים שגיאה.",
        "ru": "В фигурные скобки можно поставить и переменные того же типа: {num1, num2, num3}.\nЧтобы изменить ячейку, пишем индекс: numbers[0] = 23. Это обычное присваивание, только одной ячейке.\nВсе элементы должны быть типа массива. Если положить строку в массив int, будет ошибка.",
        "en": "Inside the curly brackets you can also put variables of the same type: {num1, num2, num3}.\nTo change a cell, write its index: numbers[0] = 23. It is a normal assignment, just for one cell.\nAll the elements must be of the array type. Putting a string in an int array gives an error."
      },
      "math": [
        "int num1 = 12;",
        "int num2 = 34;",
        "int num3 = 2;",
        "int[] numbers = {num1, num2, num3};",
        "numbers[0] = 23;",
        "for (int i = 0; i < numbers.length; i++) {",
        "    System.out.print(numbers[i] + \" \");",
        "}",
        "",
        "// 23 34 2"
      ],
      "why": {
        "he": "המערך מעתיק את הערך של `num1`. אחרי `numbers[0] = 23` המשתנה `num1` עדיין `12`.",
        "ru": "Массив копирует значение num1. После numbers[0] = 23 переменная num1 всё ещё 12.",
        "en": "The array copies the value of num1. After numbers[0] = 23, num1 is still 12."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`new int[3]`: מערך בגודל קבוע",
        "ru": "new int[3]: массив заданного размера",
        "en": "new int[3]: an array of a set size"
      },
      "text": {
        "he": "אם עוד אין ערכים, יוצרים מערך ריק בגודל מסוים: `new int[3]`. בתוך הסוגריים המרובעים כותבים כמה תאים צריך.\nאחר כך ממלאים תא אחרי תא: `numbers[0] = 67`.\nתא שלא קיבל ערך לא ריק: ב־`int` יש בו `0`. במערך של `String` יש בו `null`, כלומר \"אין כאן כלום\".",
        "ru": "Если значений ещё нет, создаём пустой массив нужного размера: new int[3]. В квадратных скобках пишем, сколько нужно ячеек.\nПотом заполняем ячейку за ячейкой: numbers[0] = 67.\nЯчейка без значения не пустая: в int там 0. В массиве String там null, то есть «здесь ничего нет».",
        "en": "If there are no values yet, create an empty array of a set size: new int[3]. In the square brackets write how many cells are needed.\nThen fill it cell by cell: numbers[0] = 67.\nA cell that got no value is not empty: in an int array it holds 0. In a String array it holds null, meaning \"nothing here\"."
      },
      "math": [
        "int[] numbers = new int[3];",
        "numbers[0] = 67;",
        "numbers[2] = 17;",
        "System.out.println(numbers[0] + \" \" + numbers[1] + \" \" + numbers[2]);",
        "",
        "// 67 0 17",
        "",
        "int[] numbers = new int[3];",
        "String[] strings = new String[3];",
        "System.out.println(numbers[1]);",
        "System.out.println(strings[1]);",
        "",
        "// 0",
        "// null"
      ],
      "why": {
        "he": "הגודל חובה, כי `Java` צריכה לשמור מראש תאים צמודים בזיכרון. לכן גודל המערך לא משתנה אחרי שיצרנו אותו.",
        "ru": "Размер обязателен, потому что Java должна заранее выделить соседние ячейки в памяти. Поэтому размер массива после создания не меняется.",
        "en": "The size is required because Java must reserve neighbouring memory cells in advance. That is why an array size does not change after it is created."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הדפסה: לא את המערך כולו",
        "ru": "Печать: не весь массив сразу",
        "en": "Printing: not the whole array at once"
      },
      "text": {
        "he": "`System.out.println(numbers)` לא מדפיס את המספרים. מקבלים משהו כמו `[I@1b6d3586`: המיקום של המערך בזיכרון.\nבמערך יש הרבה ערכים, ו־`Java` לא יודעת איזה מהם רוצים. מדפיסים איבר עם אינדקס: `numbers[0]`, או את כולם בלולאה.",
        "ru": "System.out.println(numbers) не печатает числа. Получаем что-то вроде [I@1b6d3586: место массива в памяти.\nВ массиве много значений, и Java не знает, какое нужно. Печатаем элемент по индексу: numbers[0], или все в цикле.",
        "en": "System.out.println(numbers) does not print the numbers. You get something like [I@1b6d3586: where the array is in memory.\nThe array has many values and Java does not know which one you want. Print an element by index, numbers[0], or all of them in a loop."
      },
      "math": [
        "int[] numbers = {2, 3, 4};",
        "System.out.println(numbers);",
        "// [I@... (an address, not the numbers)"
      ],
      "why": {
        "he": "המספרים אחרי `@` משתנים מהרצה להרצה. אם רואים דבר כזה, זה סימן שהדפסתם את המערך ולא איבר ממנו.",
        "ru": "Числа после @ меняются от запуска к запуску. Если видишь такое, значит, напечатан массив, а не его элемент.",
        "en": "The digits after @ change from run to run. If you see this, you printed the array and not one of its elements."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "לולאה על כל המערך עם `length`",
        "ru": "Цикл по всему массиву с length",
        "en": "A loop over the whole array with length"
      },
      "text": {
        "he": "`i` הוא האינדקס: מתחיל ב־`0` ועולה ב־1. `numbers.length` הוא אורך המערך (מספר התאים). התנאי `i < numbers.length` עוצר אחרי התא האחרון.\nבתוך הלולאה `numbers[i]` הוא התא הנוכחי. עם `print` ורווח, כל המספרים באותה שורה.",
        "ru": "i это индекс: начинается с 0 и растёт на 1. numbers.length это длина массива (число ячеек). Условие i < numbers.length останавливает после последней ячейки.\nВнутри цикла numbers[i] это текущая ячейка. С print и пробелом все числа на одной строке.",
        "en": "i is the index: it starts at 0 and grows by 1. numbers.length is the length of the array (the number of cells). The condition i < numbers.length stops after the last cell.\nInside the loop numbers[i] is the current cell. With print and a space, all the numbers are on one line."
      },
      "math": [
        "int[] numbers = {2, 3, 4};",
        "for (int i = 0; i < numbers.length; i++) {",
        "    System.out.println(numbers[i]);",
        "}",
        "",
        "// 2",
        "// 3",
        "// 4"
      ],
      "why": {
        "he": "באורך `3` האינדקסים הם `0, 1, 2`. כש־`i = 3`, התנאי `3 < 3` לא מתקיים ויוצאים. משתמשים ב־`length` ולא כותבים `3`, כי לפעמים לא יודעים מראש כמה גדול המערך.",
        "ru": "При длине 3 индексы 0, 1, 2. Когда i = 3, условие 3 < 3 не выполняется, и цикл кончается. Пишем length, а не 3, потому что часто размер заранее неизвестен.",
        "en": "With length 3 the indexes are 0, 1, 2. When i = 3, the condition 3 < 3 fails and we leave. Use length and not 3, because often you do not know the size in advance."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "קליטת ערכים למערך עם `Scanner`",
        "ru": "Ввод значений в массив через Scanner",
        "en": "Reading values into an array with Scanner"
      },
      "text": {
        "he": "לולאה ראשונה קולטת: בכל סיבוב `numbers[i] = sc.nextInt()`. לולאה שנייה מדפיסה, כדי לראות שהערכים באמת נכנסו.\nמערך יכול להיות מכל טיפוס: `char[]`, `String[]`, `double[]`, `boolean[]`. בעבודה נראה בעיקר מספרים ומחרוזות.",
        "ru": "Первый цикл читает: на каждом круге numbers[i] = sc.nextInt(). Второй цикл печатает, чтобы увидеть, что значения правда попали.\nМассив может быть любого типа: char[], String[], double[], boolean[]. Чаще всего будут числа и строки.",
        "en": "The first loop reads: each round numbers[i] = sc.nextInt(). The second loop prints, to see that the values really got in.\nAn array can be of any type: char[], String[], double[], boolean[]. Mostly we will see numbers and strings."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int[] numbers = new int[3];",
        "for (int i = 0; i < numbers.length; i++) {",
        "    System.out.print(\"Enter a number: \");",
        "    numbers[i] = sc.nextInt();",
        "}",
        "for (int i = 0; i < numbers.length; i++) {",
        "    System.out.print(numbers[i] + \" \");",
        "}"
      ],
      "why": {
        "he": "ההודעה `Enter a number: ` עם `print` (בלי `ln`), כדי שהמשתמש יקליד באותה שורה. לולאה אחת לקליטה ואחת להדפסה: קודם ממלאים, אחר כך בודקים.",
        "ru": "Сообщение Enter a number: через print (без ln), чтобы пользователь печатал на той же строке. Один цикл на ввод, другой на печать: сначала заполняем, потом проверяем.",
        "en": "The message Enter a number: uses print (no ln), so the user types on the same line. One loop to read and one to print: first fill, then check."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "`Arrays.toString`: הדפסה בלי לולאה",
        "ru": "Arrays.toString: печать без цикла",
        "en": "Arrays.toString: printing without a loop"
      },
      "text": {
        "he": "`Arrays.toString(numbers)` הופך את המערך למחרוזת אחת, למשל `[2, 3, 4]`, ואפשר להדפיס אותה ישר. `Arrays` באות גדולה, וצריך `import java.util.Arrays;` בראש הקובץ.\nבשיעור נאמר: לא חובה להשתמש בזה, ואת מה שזה בדיוק נלמד בהמשך.",
        "ru": "Arrays.toString(numbers) превращает массив в одну строку, например [2, 3, 4], и её можно сразу напечатать. Arrays с большой буквы, и нужен import java.util.Arrays; в начале файла.\nНа уроке сказали: это не обязательно, а что это такое, разберём позже.",
        "en": "Arrays.toString(numbers) turns the array into one string, for example [2, 3, 4], and you can print it directly. Arrays has a capital A, and you need import java.util.Arrays; at the top of the file.\nIn class it was said: you do not have to use it, and what it really is comes later."
      },
      "math": [
        "import java.util.Arrays;",
        "",
        "int[] numbers = {2, 3, 4};",
        "System.out.println(Arrays.toString(numbers));",
        "// [2, 3, 4]"
      ],
      "why": {
        "he": "נוח לבדוק מהר מה יש במערך. אבל כשרוצים לעשות משהו עם כל איבר (לסכום, להשוות), עדיין צריך לולאה.",
        "ru": "Удобно, чтобы быстро посмотреть, что в массиве. Но если нужно что-то делать с каждым элементом (сложить, сравнить), всё равно нужен цикл.",
        "en": "It is handy for a quick look at the array. But to do something with each element (add, compare), you still need a loop."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: מערך של מספרים עוקבים",
        "ru": "Задача: массив чисел подряд",
        "en": "Exercise: an array of consecutive numbers"
      },
      "text": {
        "he": "קולטים מספר `n`, יוצרים מערך בגודל `n` (`new int[n]`) וממלאים אותו במספרים `1, 2, 3, ...`.\nניסיון ראשון בשיעור: משתנה `current = 1` בתוך הלולאה. יצא `1, 1, 1`: בכל סיבוב `current` נוצר מחדש עם `1`, וה־`current++` לא עוזר.\nתיקון 1: להוציא את `current` אל לפני הלולאה. תיקון 2, קצר יותר: `numbers[i] = i + 1`, כי האינדקס תמיד קטן ב־1 מהמספר שרוצים.",
        "ru": "Читаем число n, создаём массив размера n (new int[n]) и заполняем его числами 1, 2, 3, ...\nПервая попытка на уроке: переменная current = 1 внутри цикла. Вышло 1, 1, 1: на каждом круге current создаётся заново с 1, и current++ не помогает.\nИсправление 1: вынести current до цикла. Исправление 2, короче: numbers[i] = i + 1, потому что индекс всегда на 1 меньше нужного числа.",
        "en": "Read a number n, create an array of size n (new int[n]) and fill it with 1, 2, 3, ...\nThe first try in class: a variable current = 1 inside the loop. It gave 1, 1, 1: each round current is created again with 1, and current++ does not help.\nFix 1: move current before the loop. Fix 2, shorter: numbers[i] = i + 1, because the index is always 1 less than the number we want."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int n = sc.nextInt();",
        "int[] numbers = new int[n];",
        "for (int i = 0; i < numbers.length; i++) {",
        "    int current = 1;",
        "    numbers[i] = current;",
        "    current++;",
        "}",
        "System.out.println(Arrays.toString(numbers));",
        "// n = 3 → [1, 1, 1] ❌",
        "",
        "numbers[i] = i + 1;   // ✅ n = 4 → [1, 2, 3, 4]"
      ],
      "why": {
        "he": "טיפ מהשיעור: סביבת העבודה צובעת באפור משתנה שהערך שלו לא בשימוש, וכתבה שה־`current++` `\"never used\"`. זה סימן שמשהו לא בסדר: ההגדלה נזרקת, כי בסיבוב הבא `current` שוב `1`.\nגם הפתרון עם `current` נכון. `i + 1` פשוט חוסך משתנה.",
        "ru": "Совет с урока: среда разработки красит серым переменную, значение которой не используется, и писала, что current++ «never used». Это знак, что что-то не так: увеличение пропадает, потому что на следующем круге current снова 1.\nРешение с current тоже верное. i + 1 просто экономит переменную.",
        "en": "A tip from class: the editor greys out a variable whose value is never used, and it said current++ is \"never used\". That is a sign something is wrong: the increase is thrown away, because next round current is 1 again.\nThe solution with current is also right. i + 1 just saves a variable."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: שינוי תא לפי אינדקס",
        "ru": "Задача: замена ячейки по индексу",
        "en": "Exercise: changing a cell by index"
      },
      "text": {
        "he": "יש מערך `{2, 3, 4}`. קולטים מהמשתמש אינדקס, ומשנים את התא הזה ל־`10`.\nלא צריך לולאה: האינדקס כבר ידוע, ניגשים ישר לתא.\nקודם בודקים שהאינדקס תקין. אחרת, אם אין תא כזה, התוכנית נופלת עם שגיאה (`ArrayIndexOutOfBoundsException`).",
        "ru": "Есть массив {2, 3, 4}. Читаем у пользователя индекс и меняем эту ячейку на 10.\nЦикл не нужен: индекс уже известен, идём прямо к ячейке.\nСначала проверяем, что индекс правильный. Иначе, если такой ячейки нет, программа падает с ошибкой (ArrayIndexOutOfBoundsException).",
        "en": "There is an array {2, 3, 4}. Read an index from the user and change that cell to 10.\nNo loop is needed: the index is already known, go straight to the cell.\nFirst check that the index is valid. Otherwise, if there is no such cell, the program crashes with an error (ArrayIndexOutOfBoundsException)."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "int[] numbers = {2, 3, 4};",
        "int index = sc.nextInt();",
        "if (index < 0 || index >= numbers.length) {",
        "    System.out.println(\"Error\");",
        "} else {",
        "    numbers[index] = 10;",
        "}",
        "System.out.println(Arrays.toString(numbers));",
        "",
        "// 1 → [2, 10, 4]",
        "// 3 → Error"
      ],
      "why": {
        "he": "שימו לב לגבול: האינדקס האחרון הוא `length − 1`, כאן `2`. גם `3` כבר מחוץ למערך, כמו שהודגם בשיעור. לכן התנאי לשגיאה הוא `index >= numbers.length` ולא `>`. כאן נוספה גם בדיקה של מספר שלילי (פתרון אפשרי).",
        "ru": "Внимание на границу: последний индекс length − 1, здесь 2. 3 уже за пределами массива, как показали на уроке. Поэтому условие ошибки index >= numbers.length, а не >. Здесь добавлена ещё проверка на отрицательное число (возможное решение).",
        "en": "Watch the edge: the last index is length − 1, here 2. 3 is already outside the array, as shown in class. So the error condition is index >= numbers.length and not >. A check for a negative number was added here too (a possible solution)."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "אינדקס",
        "ru": "Индекс",
        "en": "Index"
      },
      "text": {
        "he": "מתחיל ב־`0`. האחרון: `length − 1`.",
        "ru": "С 0. Последний: length − 1.",
        "en": "Starts at 0. The last one: length − 1."
      }
    },
    {
      "title": {
        "he": "יצירה",
        "ru": "Создание",
        "en": "Creating"
      },
      "text": {
        "he": "`{58, 70, 98}` או `new int[3]` (מלא ב־`0`).",
        "ru": "{58, 70, 98} или new int[3] (заполнен 0).",
        "en": "{58, 70, 98} or new int[3] (filled with 0)."
      }
    },
    {
      "title": {
        "he": "לולאה",
        "ru": "Цикл",
        "en": "Loop"
      },
      "text": {
        "he": "`for (int i = 0; i < a.length; i++)`",
        "ru": "for (int i = 0; i < a.length; i++)",
        "en": "for (int i = 0; i < a.length; i++)"
      }
    },
    {
      "title": {
        "he": "הדפסה",
        "ru": "Печать",
        "en": "Printing"
      },
      "text": {
        "he": "`println(a)` נותן כתובת. `Arrays.toString(a)` נותן `[...]`.",
        "ru": "println(a) даёт адрес. Arrays.toString(a) даёт [...].",
        "en": "println(a) gives an address. Arrays.toString(a) gives [...]."
      }
    }
  ],
  "tasks": {
    "groups": {
      "base": {
        "he": "יסודות המערך",
        "ru": "Основы массива",
        "en": "Array basics"
      },
      "ex": {
        "he": "התרגילים מהשיעור",
        "ru": "Задачи с урока",
        "en": "The class exercises"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "base",
        "label": {
          "he": "איבר לפי אינדקס",
          "ru": "Элемент по индексу",
          "en": "An element by index"
        },
        "kind": "number",
        "text": {
          "he": "מה ידפיס הקוד?\n```\nint[] numbers = {58, 70, 98};\nSystem.out.println(numbers[1]);\n```",
          "ru": "Что напечатает код?\n```\nint[] numbers = {58, 70, 98};\nSystem.out.println(numbers[1]);\n```",
          "en": "What does the code print?\n```\nint[] numbers = {58, 70, 98};\nSystem.out.println(numbers[1]);\n```"
        },
        "example": {
          "he": "ב־`{4, 9, 1}`, `numbers[2]` הוא `1`.",
          "ru": "В {4, 9, 1} numbers[2] это 1.",
          "en": "In {4, 9, 1}, numbers[2] is 1."
        },
        "answer": {
          "value": "70"
        },
        "hints": [
          {
            "he": "הספירה מתחילה ב־`0`.",
            "ru": "Счёт начинается с 0.",
            "en": "Counting starts at 0."
          }
        ],
        "solution": [
          "numbers[0] = 58",
          "numbers[1] = 70",
          {
            "he": "תשובה: 70",
            "ru": "Ответ: 70",
            "en": "Answer: 70"
          }
        ]
      },
      {
        "id": "t2",
        "group": "base",
        "label": {
          "he": "אחרי שינוי",
          "ru": "После замены",
          "en": "After a change"
        },
        "kind": "text",
        "text": {
          "he": "מה ידפיס הקוד? (כתבו את המספרים עם רווח ביניהם)\n```\nint num1 = 12;\nint num2 = 34;\nint num3 = 2;\nint[] numbers = {num1, num2, num3};\nnumbers[0] = 23;\nfor (int i = 0; i < numbers.length; i++) {\n    System.out.print(numbers[i] + \" \");\n}\n```",
          "ru": "Что напечатает код? (напиши числа через пробел)\n```\nint num1 = 12;\nint num2 = 34;\nint num3 = 2;\nint[] numbers = {num1, num2, num3};\nnumbers[0] = 23;\nfor (int i = 0; i < numbers.length; i++) {\n    System.out.print(numbers[i] + \" \");\n}\n```",
          "en": "What does the code print? (write the numbers with spaces)\n```\nint num1 = 12;\nint num2 = 34;\nint num3 = 2;\nint[] numbers = {num1, num2, num3};\nnumbers[0] = 23;\nfor (int i = 0; i < numbers.length; i++) {\n    System.out.print(numbers[i] + \" \");\n}\n```"
        },
        "example": {
          "he": "`{5, 6, 7}` ואז `numbers[2] = 0`: יודפס `5 6 0`.",
          "ru": "{5, 6, 7}, потом numbers[2] = 0: напечатается 5 6 0.",
          "en": "{5, 6, 7} then numbers[2] = 0: prints 5 6 0."
        },
        "answer": {
          "accept": [
            "23 34 2",
            "23 34 2 "
          ]
        },
        "hints": [
          {
            "he": "`numbers[0] = 23` משנה רק את התא הראשון.",
            "ru": "numbers[0] = 23 меняет только первую ячейку.",
            "en": "numbers[0] = 23 changes only the first cell."
          }
        ],
        "solution": [
          {
            "he": "בהתחלה: `12 34 2`",
            "ru": "Сначала: 12 34 2",
            "en": "At first: 12 34 2"
          },
          {
            "he": "אחרי השינוי: `23 34 2`",
            "ru": "После замены: 23 34 2",
            "en": "After the change: 23 34 2"
          },
          {
            "he": "תשובה: `23 34 2`",
            "ru": "Ответ: 23 34 2",
            "en": "Answer: 23 34 2"
          }
        ]
      },
      {
        "id": "t3",
        "group": "base",
        "label": {
          "he": "תא שלא מילאו",
          "ru": "Незаполненная ячейка",
          "en": "An unfilled cell"
        },
        "kind": "text",
        "text": {
          "he": "מה ידפיס הקוד? (כתבו את המספרים עם רווח ביניהם)\n```\nint[] numbers = new int[3];\nnumbers[0] = 67;\nnumbers[2] = 17;\nSystem.out.println(numbers[0] + \" \" + numbers[1] + \" \" + numbers[2]);\n```",
          "ru": "Что напечатает код? (напиши числа через пробел)\n```\nint[] numbers = new int[3];\nnumbers[0] = 67;\nnumbers[2] = 17;\nSystem.out.println(numbers[0] + \" \" + numbers[1] + \" \" + numbers[2]);\n```",
          "en": "What does the code print? (write the numbers with spaces)\n```\nint[] numbers = new int[3];\nnumbers[0] = 67;\nnumbers[2] = 17;\nSystem.out.println(numbers[0] + \" \" + numbers[1] + \" \" + numbers[2]);\n```"
        },
        "example": {
          "he": "ב־`new int[2]` בלי השמות יודפס `0 0`.",
          "ru": "В new int[2] без присваиваний напечатается 0 0.",
          "en": "In new int[2] with no assignments, 0 0 is printed."
        },
        "answer": {
          "accept": [
            "67 0 17"
          ]
        },
        "hints": [
          {
            "he": "ל־`numbers[1]` לא נתנו ערך. מה יש בתא `int` כזה?",
            "ru": "numbers[1] не дали значения. Что лежит в такой ячейке int?",
            "en": "numbers[1] got no value. What is in such an int cell?"
          }
        ],
        "solution": [
          "numbers[0] = 67",
          {
            "he": "`numbers[1]` לא קיבל ערך → `0`",
            "ru": "numbers[1] не получил значения → 0",
            "en": "numbers[1] got no value → 0"
          },
          "numbers[2] = 17",
          {
            "he": "תשובה: `67 0 17`",
            "ru": "Ответ: 67 0 17",
            "en": "Answer: 67 0 17"
          }
        ]
      },
      {
        "id": "t4",
        "group": "base",
        "label": {
          "he": "מחרוזת ריקה",
          "ru": "Пустая строка",
          "en": "An empty string cell"
        },
        "kind": "text",
        "text": {
          "he": "מה ידפיס הקוד?\n```\nString[] strings = new String[3];\nSystem.out.println(strings[1]);\n```",
          "ru": "Что напечатает код?\n```\nString[] strings = new String[3];\nSystem.out.println(strings[1]);\n```",
          "en": "What does the code print?\n```\nString[] strings = new String[3];\nSystem.out.println(strings[1]);\n```"
        },
        "example": {
          "he": "ב־`new int[3]`, `numbers[1]` מדפיס `0`.",
          "ru": "В new int[3] numbers[1] печатает 0.",
          "en": "In new int[3], numbers[1] prints 0."
        },
        "answer": {
          "accept": [
            "null"
          ]
        },
        "hints": [
          {
            "he": "מחרוזת היא לא מספר, ולכן זה לא `0`.",
            "ru": "Строка не число, поэтому это не 0.",
            "en": "A string is not a number, so it is not 0."
          }
        ],
        "solution": [
          {
            "he": "בתא של `String` שלא קיבל ערך יש `null`",
            "ru": "В ячейке String без значения лежит null",
            "en": "An unset String cell holds null"
          },
          {
            "he": "תשובה: `null`",
            "ru": "Ответ: null",
            "en": "Answer: null"
          }
        ]
      },
      {
        "id": "t5",
        "group": "base",
        "label": {
          "he": "הדפסת המערך עצמו",
          "ru": "Печать самого массива",
          "en": "Printing the array itself"
        },
        "kind": "choice",
        "text": {
          "he": "מה ידפיס הקוד?\n```\nint[] numbers = {2, 3, 4};\nSystem.out.println(numbers);\n```",
          "ru": "Что напечатает код?\n```\nint[] numbers = {2, 3, 4};\nSystem.out.println(numbers);\n```",
          "en": "What does the code print?\n```\nint[] numbers = {2, 3, 4};\nSystem.out.println(numbers);\n```"
        },
        "options": [
          "2 3 4",
          {
            "he": "משהו כמו `[I@1b6d3586`",
            "ru": "что-то вроде [I@1b6d3586",
            "en": "something like [I@1b6d3586"
          },
          "2"
        ],
        "example": {
          "he": "`System.out.println(numbers[0]);` כן מדפיס `2`.",
          "ru": "System.out.println(numbers[0]); печатает 2.",
          "en": "System.out.println(numbers[0]); does print 2."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "`Java` לא יודעת איזה איבר מתוך השלושה רוצים.",
            "ru": "Java не знает, какой из трёх элементов нужен.",
            "en": "Java does not know which of the three elements you want."
          }
        ],
        "solution": [
          {
            "he": "הדפסת המערך עצמו נותנת את המקום שלו בזיכרון",
            "ru": "Печать самого массива даёт его место в памяти",
            "en": "Printing the array itself gives its place in memory"
          },
          {
            "he": "תשובה: משהו כמו `[I@1b6d3586`",
            "ru": "Ответ: что-то вроде [I@1b6d3586",
            "en": "Answer: something like [I@1b6d3586"
          }
        ]
      },
      {
        "id": "t6",
        "group": "ex",
        "label": {
          "he": "הבאג במספרים העוקבים",
          "ru": "Ошибка в числах подряд",
          "en": "The bug in the consecutive numbers"
        },
        "kind": "text",
        "text": {
          "he": "המשתמש הקליד `3`. מה ידפיס הקוד?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] numbers = new int[n];\nfor (int i = 0; i < numbers.length; i++) {\n    int current = 1;\n    numbers[i] = current;\n    current++;\n}\nSystem.out.println(Arrays.toString(numbers));\n```",
          "ru": "Пользователь ввёл 3. Что напечатает код?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] numbers = new int[n];\nfor (int i = 0; i < numbers.length; i++) {\n    int current = 1;\n    numbers[i] = current;\n    current++;\n}\nSystem.out.println(Arrays.toString(numbers));\n```",
          "en": "The user typed 3. What does the code print?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] numbers = new int[n];\nfor (int i = 0; i < numbers.length; i++) {\n    int current = 1;\n    numbers[i] = current;\n    current++;\n}\nSystem.out.println(Arrays.toString(numbers));\n```"
        },
        "example": {
          "he": "אם `int current = 1;` נמצא לפני הלולאה, עם `3` יודפס `[1, 2, 3]`.",
          "ru": "Если int current = 1; стоит до цикла, при 3 напечатается [1, 2, 3].",
          "en": "If int current = 1; is before the loop, with 3 it prints [1, 2, 3]."
        },
        "answer": {
          "accept": [
            "[1, 1, 1]"
          ]
        },
        "hints": [
          {
            "he": "איפה נוצר `current`? מה הערך שלו בתחילת כל סיבוב?",
            "ru": "Где создаётся current? Чему он равен в начале каждого круга?",
            "en": "Where is current created? What is it at the start of each round?"
          }
        ],
        "solution": [
          {
            "he": "בכל סיבוב: `int current = 1`",
            "ru": "На каждом круге: int current = 1",
            "en": "Each round: int current = 1"
          },
          {
            "he": "לתא נכנס `1`, וה־`++` הולך לאיבוד",
            "ru": "В ячейку попадает 1, а ++ пропадает",
            "en": "1 goes into the cell, and the ++ is lost"
          },
          {
            "he": "תשובה: `[1, 1, 1]`",
            "ru": "Ответ: [1, 1, 1]",
            "en": "Answer: [1, 1, 1]"
          }
        ]
      },
      {
        "id": "t7",
        "group": "ex",
        "label": {
          "he": "עם אינדקס ועוד אחד",
          "ru": "С индексом плюс один",
          "en": "With index plus one"
        },
        "kind": "text",
        "text": {
          "he": "המשתמש הקליד `4`. מה ידפיס הקוד?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] numbers = new int[n];\nfor (int i = 0; i < numbers.length; i++) {\n    numbers[i] = i + 1;\n}\nSystem.out.println(Arrays.toString(numbers));\n```",
          "ru": "Пользователь ввёл 4. Что напечатает код?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] numbers = new int[n];\nfor (int i = 0; i < numbers.length; i++) {\n    numbers[i] = i + 1;\n}\nSystem.out.println(Arrays.toString(numbers));\n```",
          "en": "The user typed 4. What does the code print?\n```\nScanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nint[] numbers = new int[n];\nfor (int i = 0; i < numbers.length; i++) {\n    numbers[i] = i + 1;\n}\nSystem.out.println(Arrays.toString(numbers));\n```"
        },
        "example": {
          "he": "עם `2` יודפס `[1, 2]`.",
          "ru": "При 2 напечатается [1, 2].",
          "en": "With 2 it prints [1, 2]."
        },
        "answer": {
          "accept": [
            "[1, 2, 3, 4]"
          ]
        },
        "hints": [
          {
            "he": "לכל `i` נכנס `i + 1`.",
            "ru": "Для каждого i записывается i + 1.",
            "en": "For each i, i + 1 goes in."
          }
        ],
        "solution": [
          "i = 0 → 1",
          "i = 1 → 2",
          "i = 2 → 3",
          "i = 3 → 4",
          {
            "he": "תשובה: `[1, 2, 3, 4]`",
            "ru": "Ответ: [1, 2, 3, 4]",
            "en": "Answer: [1, 2, 3, 4]"
          }
        ]
      },
      {
        "id": "t8",
        "group": "ex",
        "label": {
          "he": "שינוי לפי אינדקס",
          "ru": "Замена по индексу",
          "en": "A change by index"
        },
        "kind": "text",
        "text": {
          "he": "המשתמש הקליד `1`. מה ידפיס הקוד?\n```\nScanner sc = new Scanner(System.in);\nint[] numbers = {2, 3, 4};\nint index = sc.nextInt();\nif (index < 0 || index >= numbers.length) {\n    System.out.println(\"Error\");\n} else {\n    numbers[index] = 10;\n}\nSystem.out.println(Arrays.toString(numbers));\n```",
          "ru": "Пользователь ввёл 1. Что напечатает код?\n```\nScanner sc = new Scanner(System.in);\nint[] numbers = {2, 3, 4};\nint index = sc.nextInt();\nif (index < 0 || index >= numbers.length) {\n    System.out.println(\"Error\");\n} else {\n    numbers[index] = 10;\n}\nSystem.out.println(Arrays.toString(numbers));\n```",
          "en": "The user typed 1. What does the code print?\n```\nScanner sc = new Scanner(System.in);\nint[] numbers = {2, 3, 4};\nint index = sc.nextInt();\nif (index < 0 || index >= numbers.length) {\n    System.out.println(\"Error\");\n} else {\n    numbers[index] = 10;\n}\nSystem.out.println(Arrays.toString(numbers));\n```"
        },
        "example": {
          "he": "אם הקלידו `0`, יודפס `[10, 3, 4]`.",
          "ru": "Если ввели 0, напечатается [10, 3, 4].",
          "en": "If 0 was typed, it prints [10, 3, 4]."
        },
        "answer": {
          "accept": [
            "[2, 10, 4]"
          ]
        },
        "hints": [
          {
            "he": "האם `1` הוא אינדקס תקין במערך באורך 3?",
            "ru": "Правильный ли индекс 1 в массиве длины 3?",
            "en": "Is 1 a valid index in an array of length 3?"
          }
        ],
        "solution": [
          {
            "he": "`1` בין `0` ל־`2`: תקין",
            "ru": "1 между 0 и 2: правильный",
            "en": "1 is between 0 and 2: valid"
          },
          "numbers[1] = 10",
          {
            "he": "תשובה: `[2, 10, 4]`",
            "ru": "Ответ: [2, 10, 4]",
            "en": "Answer: [2, 10, 4]"
          }
        ]
      },
      {
        "id": "t9",
        "group": "ex",
        "label": {
          "he": "הגבול",
          "ru": "Граница",
          "en": "The edge"
        },
        "kind": "choice",
        "text": {
          "he": "מישהו כתב את הבדיקה כך: `if (index > numbers.length)`. המשתמש הקליד `3`, והמערך `{2, 3, 4}`. מה יקרה?",
          "ru": "Кто-то написал проверку так: if (index > numbers.length). Пользователь ввёл 3, массив {2, 3, 4}. Что будет?",
          "en": "Someone wrote the check as if (index > numbers.length). The user typed 3, and the array is {2, 3, 4}. What happens?"
        },
        "options": [
          {
            "he": "יודפס `Error`",
            "ru": "напечатается Error",
            "en": "Error is printed"
          },
          {
            "he": "התא האחרון יהפוך ל־`10`",
            "ru": "последняя ячейка станет 10",
            "en": "the last cell becomes 10"
          },
          {
            "he": "התוכנית תיפול עם שגיאה",
            "ru": "программа упадёт с ошибкой",
            "en": "the program crashes with an error"
          }
        ],
        "example": {
          "he": "עם `index >= numbers.length`, ההקלדה `3` מדפיסה `Error`.",
          "ru": "С index >= numbers.length ввод 3 печатает Error.",
          "en": "With index >= numbers.length, typing 3 prints Error."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "כמה זה `numbers.length`? האם `3 > 3`?",
            "ru": "Чему равно numbers.length? Верно ли 3 > 3?",
            "en": "What is numbers.length? Is 3 > 3?"
          },
          {
            "he": "האם יש תא `numbers[3]`?",
            "ru": "Есть ли ячейка numbers[3]?",
            "en": "Is there a cell numbers[3]?"
          }
        ],
        "solution": [
          "numbers.length = 3",
          {
            "he": "`3 > 3` לא נכון, אז נכנסים ל־`else`",
            "ru": "3 > 3 неверно, идём в else",
            "en": "3 > 3 is false, so we go to else"
          },
          {
            "he": "`numbers[3]` לא קיים: התוכנית נופלת",
            "ru": "numbers[3] нет: программа падает",
            "en": "numbers[3] does not exist: the program crashes"
          },
          {
            "he": "תשובה: שגיאה בזמן ריצה. צריך `>=`.",
            "ru": "Ответ: ошибка при выполнении. Нужно >=.",
            "en": "Answer: a runtime error. You need >=."
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "סכום המערך",
          "ru": "Сумма массива",
          "en": "The array sum"
        },
        "kind": "number",
        "text": {
          "he": "מה ידפיס הקוד?\n```\nint[] numbers = {5, 8, 1, 6};\nint sum = 0;\nfor (int i = 0; i < numbers.length; i++) {\n    sum += numbers[i];\n}\nSystem.out.println(sum);\n```",
          "ru": "Что напечатает код?\n```\nint[] numbers = {5, 8, 1, 6};\nint sum = 0;\nfor (int i = 0; i < numbers.length; i++) {\n    sum += numbers[i];\n}\nSystem.out.println(sum);\n```",
          "en": "What does the code print?\n```\nint[] numbers = {5, 8, 1, 6};\nint sum = 0;\nfor (int i = 0; i < numbers.length; i++) {\n    sum += numbers[i];\n}\nSystem.out.println(sum);\n```"
        },
        "example": {
          "he": "ב־`{2, 2, 3}` הסכום `7`.",
          "ru": "В {2, 2, 3} сумма 7.",
          "en": "In {2, 2, 3} the sum is 7."
        },
        "answer": {
          "value": "20"
        },
        "hints": [
          {
            "he": "`sum` מתחיל ב־`0` ומוסיף כל תא.",
            "ru": "sum начинается с 0 и прибавляет каждую ячейку.",
            "en": "sum starts at 0 and adds every cell."
          }
        ],
        "solution": [
          "5 + 8 + 1 + 6 = 20",
          {
            "he": "תשובה: 20",
            "ru": "Ответ: 20",
            "en": "Answer: 20"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "האיבר האחרון",
          "ru": "Последний элемент",
          "en": "The last element"
        },
        "kind": "number",
        "text": {
          "he": "מה ידפיס הקוד בשורה השנייה?\n```\nint[] numbers = {7, 3, 9, 4, 1};\nSystem.out.println(numbers.length);\nSystem.out.println(numbers[numbers.length - 1]);\n```",
          "ru": "Что напечатает код во второй строке?\n```\nint[] numbers = {7, 3, 9, 4, 1};\nSystem.out.println(numbers.length);\nSystem.out.println(numbers[numbers.length - 1]);\n```",
          "en": "What does the code print on the second line?\n```\nint[] numbers = {7, 3, 9, 4, 1};\nSystem.out.println(numbers.length);\nSystem.out.println(numbers[numbers.length - 1]);\n```"
        },
        "example": {
          "he": "ב־`{3, 8}`: `numbers[1]` הוא `8`.",
          "ru": "В {3, 8}: numbers[1] это 8.",
          "en": "In {3, 8}: numbers[1] is 8."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "האינדקס האחרון הוא `length − 1`.",
            "ru": "Последний индекс: length − 1.",
            "en": "The last index is length − 1."
          }
        ],
        "solution": [
          "numbers.length = 5",
          "5 − 1 = 4",
          "numbers[4] = 1",
          {
            "he": "תשובה: 1",
            "ru": "Ответ: 1",
            "en": "Answer: 1"
          }
        ]
      },
      {
        "id": "a3",
        "level": 3,
        "label": {
          "he": "כתבו תוכנית: כפול שתיים",
          "ru": "Напиши программу: умножить на два",
          "en": "Write a program: times two"
        },
        "kind": "text",
        "text": {
          "he": "כתבו תוכנית שעוברת על המערך `{3, 1, 4}`, מכפילה כל איבר ב־2 ושומרת אותו באותו תא, ובסוף מדפיסה עם `Arrays.toString`. מה יודפס?",
          "ru": "Напиши программу: проходит по массиву {3, 1, 4}, умножает каждый элемент на 2, сохраняет в ту же ячейку и в конце печатает через Arrays.toString. Что напечатается?",
          "en": "Write a program that goes over the array {3, 1, 4}, multiplies each element by 2 and stores it in the same cell, and at the end prints with Arrays.toString. What is printed?"
        },
        "example": {
          "he": "`{5, 0}` אחרי ההכפלה: `[10, 0]`.",
          "ru": "{5, 0} после умножения: [10, 0].",
          "en": "{5, 0} after doubling: [10, 0]."
        },
        "answer": {
          "accept": [
            "[6, 2, 8]"
          ]
        },
        "hints": [
          {
            "he": "בתוך הלולאה: `numbers[i] = numbers[i] * 2`.",
            "ru": "Внутри цикла: numbers[i] = numbers[i] * 2.",
            "en": "Inside the loop: numbers[i] = numbers[i] * 2."
          }
        ],
        "solution": [
          {
            "he": "פתרון אפשרי:",
            "ru": "Возможное решение:",
            "en": "A possible solution:"
          },
          "int[] numbers = {3, 1, 4};",
          "for (int i = 0; i < numbers.length; i++) {",
          "    numbers[i] = numbers[i] * 2;",
          "}",
          "System.out.println(Arrays.toString(numbers));",
          {
            "he": "תשובה: `[6, 2, 8]`",
            "ru": "Ответ: [6, 2, 8]",
            "en": "Answer: [6, 2, 8]"
          }
        ]
      }
    ]
  }
};
