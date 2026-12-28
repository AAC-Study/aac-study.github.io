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
    "he": "`charAt` ו־`length()`, מחרוזת מול מערך, ספירת אות, קלט של תו, השוואה עם `equals`, חיפוש תו עם `boolean` ו־`break`, `startsWith`, `endsWith`, `contains`, `toLowerCase` וטבלת התווים.",
    "ru": "charAt и length(), строка и массив, подсчёт буквы, ввод символа, сравнение через equals, поиск символа с boolean и break, startsWith, endsWith, contains, toLowerCase и таблица символов.",
    "en": "charAt and length(), a string vs an array, counting a letter, reading a character, comparing with equals, finding a character with a boolean and break, startsWith, endsWith, contains, toLowerCase and the character table."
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
      "kind": "tip",
      "title": {
        "he": "מחרוזת מול מערך: `length()` ו־`charAt`",
        "ru": "Строка и массив: length() и charAt",
        "en": "A string vs an array: length() and charAt"
      },
      "text": {
        "he": "מחרוזת דומה למערך של תווים: גם בה יש מקומות, והם מתחילים מ־`0`. אבל היא לא מערך, ולכן כותבים אחרת:\nבמערך `arr.length` בלי סוגריים, במחרוזת `word.length()` עם סוגריים.\nבמערך `arr[i]`, במחרוזת `word.charAt(i)`. אם כותבים `word[i]`, הקוד מסומן באדום: זה כלי של מערך.\n`String` כותבים באות גדולה: זה לא טיפוס פשוט כמו `int` או `char`, ויש לו הרבה פעולות מוכנות.",
        "ru": "Строка похожа на массив символов: в ней тоже есть места, и они начинаются с 0. Но это не массив, поэтому пишут по-другому:\nу массива arr.length без скобок, у строки word.length() со скобками.\nу массива arr[i], у строки word.charAt(i). Если написать word[i], код подчеркнёт красным: это инструмент массива.\nString пишут с большой буквы: это не простой тип, как int или char, и у него много готовых действий.",
        "en": "A string is like an array of characters: it has positions too, and they start at 0. But it is not an array, so you write it differently:\nfor an array arr.length without brackets, for a string word.length() with brackets.\nfor an array arr[i], for a string word.charAt(i). If you write word[i], the code is underlined red: that is an array tool.\nString starts with a capital letter: it is not a simple type like int or char, and it has many ready actions."
      },
      "math": [
        "int[] arr = new int[5];",
        "for (int i = 0; i < arr.length; i++)       // no ()",
        "    System.out.println(arr[i]);",
        "",
        "String word = \"hello\";",
        "for (int i = 0; i < word.length(); i++)    // with ()",
        "    System.out.println(word.charAt(i));    // not word[i]"
      ],
      "why": {
        "he": "`charAt` מחזיר `char`, ולכן את התוצאה אפשר לשמור במשתנה: `char c = word.charAt(2);`. את רשימת כל הפעולות של `String` רואים כשכותבים `word.` ומחכים, או מחפשים ברשת.",
        "ru": "charAt возвращает char, поэтому результат можно сохранить в переменной: char c = word.charAt(2);. Список всех действий String видно, если написать word. и подождать, или найти в интернете.",
        "en": "charAt returns a char, so the result can be kept in a variable: char c = word.charAt(2);. You see the list of all String actions when you type word. and wait, or search online."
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
        "he": "השוואת מחרוזות: `equals` ולא `==`",
        "ru": "Сравнение строк: equals, а не ==",
        "en": "Comparing strings: equals, not =="
      },
      "text": {
        "he": "מספרים, תווים ו־`boolean` משווים עם `==`. מחרוזות לא. בשיעור קלטו שתי מילים, הקלידו אותה מילה פעמיים, ו־`word == word2` נתן `false`. גם הסביבה סימנה את זה באזהרה.\nאת המחרוזות משווים עם `word.equals(word2)`: הוא בודק אם התווים זהים.",
        "ru": "Числа, символы и boolean сравнивают через ==. Строки нет. На уроке прочитали два слова, ввели одно и то же слово два раза, и word == word2 дало false. Среда тоже подсветила это предупреждением.\nСтроки сравнивают через word.equals(word2): он проверяет, одинаковы ли символы.",
        "en": "Numbers, characters and boolean are compared with ==. Strings are not. In class two words were read, the same word was typed twice, and word == word2 gave false. The editor also marked it with a warning.\nStrings are compared with word.equals(word2): it checks whether the characters are the same."
      },
      "math": [
        "Scanner sc = new Scanner(System.in);",
        "String word = sc.next();",
        "String word2 = sc.next();",
        "System.out.println(word == word2);",
        "System.out.println(word.equals(word2));",
        "// cat cat  ->  false, true"
      ],
      "why": {
        "he": "`==` על מחרוזות בודק אם זה אותו אובייקט בזיכרון, ולא אם הטקסט שווה. שתי מילים שנקלטו בנפרד הן שני אובייקטים, גם אם הטקסט זהה. `equals` מבחין בין אותיות גדולות לקטנות: `\"dog\"` ו־`\"Dog\"` לא שווים.",
        "ru": "== у строк проверяет, тот же ли это объект в памяти, а не одинаковый ли текст. Два слова, прочитанных отдельно, это два объекта, даже если текст один. equals различает большие и маленькие буквы: \"dog\" и \"Dog\" не равны.",
        "en": "== on strings checks whether it is the same object in memory, not whether the text is equal. Two words read separately are two objects even if the text is the same. equals tells capitals from small letters: \"dog\" and \"Dog\" are not equal."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "האם יש במילה תו: משתנה `boolean` ו־`break`",
        "ru": "Есть ли в слове символ: boolean и break",
        "en": "Does the word have a character: a boolean and break"
      },
      "text": {
        "he": "תרגיל: קולטים מילה ותו, ומדפיסים `true` אם התו נמצא במילה, אחרת `false`.\nניסיון ראשון: `if` עם `else` בתוך הלולאה. הוא מדפיס שורה בכל סיבוב, הרבה `false` ואולי `true`. `break` אחרי `true` לא מספיק: ה־`false` לפני כן כבר הודפסו.\nהפתרון: ההדפסה צריכה לקרות פעם אחת, ולכן מוציאים אותה אל אחרי הלולאה. משתנה `boolean check = false` לפני הלולאה. כשמוצאים את התו, `check = true` ו־`break`. אחרי הלולאה מדפיסים את `check`.",
        "ru": "Задача: читаем слово и символ и печатаем true, если символ есть в слове, иначе false.\nПервая попытка: if с else внутри цикла. Он печатает строку на каждом круге, много false и может быть true. break после true не помогает: false до этого уже напечатаны.\nРешение: печать должна быть один раз, поэтому её выносим после цикла. Переменная boolean check = false до цикла. Нашли символ: check = true и break. После цикла печатаем check.",
        "en": "Exercise: read a word and a character, print true if the character is in the word, otherwise false.\nFirst try: if with else inside the loop. It prints a line on every round, many false and maybe true. break after true is not enough: the false lines before it were already printed.\nThe fix: the print must happen once, so move it after the loop. A variable boolean check = false before the loop. When the character is found, check = true and break. After the loop print check."
      },
      "math": [
        "// ❌ prints on every round:",
        "for (int i = 0; i < word.length(); i++) {",
        "    if (word.charAt(i) == c) {",
        "        System.out.println(\"true\");",
        "        break;",
        "    } else {",
        "        System.out.println(\"false\");",
        "    }",
        "}",
        "",
        "// ✅ one print, after the loop:",
        "Scanner sc = new Scanner(System.in);",
        "String word = sc.next();",
        "char c = sc.next().charAt(0);",
        "boolean check = false;",
        "for (int i = 0; i < word.length(); i++) {",
        "    if (word.charAt(i) == c) {",
        "        check = true;",
        "        break;",
        "    }",
        "}",
        "System.out.println(check);"
      ],
      "why": {
        "he": "`break` עוצר את הלולאה מיד. בלי `break` הקוד עדיין נכון, אבל ממשיך לבדוק תווים אחרי שהתשובה כבר ידועה: במילה ארוכה אלה עשרות סיבובים מיותרים. מתכנת בודק את הקוד על כמה מקרים: התו בהתחלה, בסוף, באמצע, ולא קיים בכלל.",
        "ru": "break сразу останавливает цикл. Без break код всё равно верный, но продолжает проверять символы, когда ответ уже известен: в длинном слове это десятки лишних кругов. Программист проверяет код на разных случаях: символ в начале, в конце, в середине и когда его нет совсем.",
        "en": "break stops the loop at once. Without break the code is still correct, but it keeps checking characters after the answer is known: in a long word that is dozens of extra rounds. A programmer tests the code on several cases: the character at the start, at the end, in the middle, and not there at all."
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
    },
    {
      "kind": "board",
      "title": {
        "he": "`contains` ו־`endsWith`",
        "ru": "contains и endsWith",
        "en": "contains and endsWith"
      },
      "text": {
        "he": "`word.contains(s)` בודק אם המחרוזת `s` נמצאת בתוך `word`. זה עושה בשורה אחת את מה שבנינו עם לולאה ו־`boolean`.\n`word.endsWith(s)` בודק אם `word` נגמר ב־`s`, כמו `startsWith` להתחלה. אם נותנים את כל המילה, גם מתקבל `true`.\nכל הפעולות האלה מחזירות `true` או `false`.",
        "ru": "word.contains(s) проверяет, есть ли строка s внутри word. Он делает в одну строку то, что мы строили циклом и boolean.\nword.endsWith(s) проверяет, кончается ли word на s, как startsWith для начала. Если дать всё слово, тоже будет true.\nВсе эти действия возвращают true или false.",
        "en": "word.contains(s) checks whether the string s is inside word. It does in one line what we built with a loop and a boolean.\nword.endsWith(s) checks whether word ends with s, like startsWith for the start. If you give the whole word, you also get true.\nAll these actions return true or false."
      },
      "math": [
        "String w = \"hello\";",
        "System.out.println(w.contains(\"ll\"));       // true",
        "System.out.println(w.endsWith(\"lo\"));       // true",
        "System.out.println(w.endsWith(\"hello\"));    // true",
        "System.out.println(w.startsWith(\"hel\"));    // true",
        "System.out.println(w.contains(\"H\"));        // false"
      ],
      "why": {
        "he": "`contains` מקבל מחרוזת, לא `char`: כותבים `contains(\"a\")` בגרשיים. בפנים הוא עובד עם לולאה, אבל חוסך לכתוב אותה. בהמשך הרבה תרגילים על מספרים נעשים קלים יותר כשהופכים את המספר למחרוזת.",
        "ru": "contains принимает строку, а не char: пишут contains(\"a\") в двойных кавычках. Внутри он работает циклом, но избавляет от его написания. Позже многие задачи про числа станут проще, если превратить число в строку.",
        "en": "contains takes a string, not a char: write contains(\"a\") in double quotes. Inside it works with a loop, but saves you writing it. Later many exercises about numbers get easier when you turn the number into a string."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "טבלת התווים: אותיות לפי הסדר",
        "ru": "Таблица символов: буквы по порядку",
        "en": "The character table: letters in order"
      },
      "text": {
        "he": "לכל תו יש מספר בטבלה (טבלת `ASCII`). האותיות הקטנות מ־`a` עד `z` באות לפי הסדר, וכך גם הגדולות וגם הספרות `0` עד `9`.\nבשיעור הפכו אות קטנה לגדולה בעזרת הטבלה. הטבלה עלתה לאתר הקורס, בלשונית של מחרוזות.\nדרך אפשרית (הפרש קבוע של 32 בין קטנה לגדולה): `(char) (c - 32)`.",
        "ru": "У каждого символа есть номер в таблице (таблица ASCII). Маленькие буквы от a до z идут по порядку, так же большие и цифры от 0 до 9.\nНа уроке с помощью таблицы превращали маленькую букву в большую. Таблицу выложили на сайт курса, во вкладку строк.\nВозможный способ (разница между маленькой и большой всегда 32): (char) (c - 32).",
        "en": "Every character has a number in a table (the ASCII table). Small letters a to z come in order, and so do capitals and the digits 0 to 9.\nIn class a small letter was turned into a capital with the help of the table. The table was put on the course site, in the strings tab.\nA possible way (small and capital always differ by 32): (char) (c - 32)."
      },
      "math": [
        "char c = 'd';",
        "char up = (char) (c - 32);",
        "System.out.println(up);       // D",
        "System.out.println(c - 32);   // 68"
      ],
      "why": {
        "he": "`'a'` הוא 97 ו־`'A'` הוא 65, ההפרש 32. `c - 32` נותן מספר (`int`), ולכן צריך `(char)` כדי לקבל שוב תו. בלי ההמרה מודפס מספר. כך עובד גם `toUpperCase` מבפנים.",
        "ru": "'a' это 97, 'A' это 65, разница 32. c - 32 даёт число (int), поэтому нужен (char), чтобы снова получить символ. Без приведения печатается число. Так внутри работает и toUpperCase.",
        "en": "'a' is 97 and 'A' is 65, the difference is 32. c - 32 gives a number (int), so (char) is needed to get a character back. Without the cast a number is printed. This is also how toUpperCase works inside."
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
    },
    {
      "title": {
        "he": "`equals`",
        "ru": "equals",
        "en": "equals"
      },
      "text": {
        "he": "מחרוזות: `a.equals(b)`, לא `a == b`.",
        "ru": "Строки: a.equals(b), не a == b.",
        "en": "Strings: a.equals(b), not a == b."
      }
    },
    {
      "title": {
        "he": "הדפסה אחת",
        "ru": "Одна печать",
        "en": "One print"
      },
      "text": {
        "he": "`boolean` לפני הלולאה, `break` כשמצאנו, הדפסה אחרי.",
        "ru": "boolean до цикла, break когда нашли, печать после.",
        "en": "A boolean before the loop, break when found, print after."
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
      },
      {
        "id": "t7",
        "group": "str",
        "label": {
          "he": "שתי מילים זהות",
          "ru": "Два одинаковых слова",
          "en": "Two equal words"
        },
        "kind": "text",
        "text": {
          "he": "המשתמש הקליד בזה אחר זה `cat` ו־`cat`. מה מודפס בשורה הראשונה?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nString word2 = sc.next();\nSystem.out.println(word == word2);\nSystem.out.println(word.equals(word2));\n```",
          "ru": "Пользователь ввёл по очереди cat и cat. Что напечатается в первой строке?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nString word2 = sc.next();\nSystem.out.println(word == word2);\nSystem.out.println(word.equals(word2));\n```",
          "en": "The user typed in turn cat and cat. What is printed on the first line?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nString word2 = sc.next();\nSystem.out.println(word == word2);\nSystem.out.println(word.equals(word2));\n```"
        },
        "example": {
          "he": "עם `dog` ו־`Dog` שתי השורות `false`: `==` בגלל אובייקטים שונים, `equals` בגלל האות הגדולה.",
          "ru": "С dog и Dog обе строки false: == из-за разных объектов, equals из-за большой буквы.",
          "en": "With dog and Dog both lines are false: == because of different objects, equals because of the capital letter."
        },
        "answer": {
          "accept": [
            "false"
          ]
        },
        "hints": [
          {
            "he": "השורה הראשונה משווה עם `==`.",
            "ru": "Первая строка сравнивает через ==.",
            "en": "The first line compares with ==."
          },
          {
            "he": "שתי מילים שנקלטו בנפרד הן שני אובייקטים שונים.",
            "ru": "Два слова, прочитанные отдельно, это два разных объекта.",
            "en": "Two words read separately are two different objects."
          }
        ],
        "solution": [
          {
            "he": "`word == word2` בודק אם זה אותו אובייקט: לא",
            "ru": "word == word2 проверяет, тот же ли это объект: нет",
            "en": "word == word2 checks whether it is the same object: no"
          },
          {
            "he": "שורה 1: `false`. שורה 2 (`equals`): `true`",
            "ru": "Строка 1: false. Строка 2 (equals): true",
            "en": "Line 1: false. Line 2 (equals): true"
          },
          {
            "he": "תשובה: `false`",
            "ru": "Ответ: false",
            "en": "Answer: false"
          }
        ]
      },
      {
        "id": "t8",
        "group": "str",
        "label": {
          "he": "הדפסה בכל סיבוב",
          "ru": "Печать на каждом круге",
          "en": "A print on every round"
        },
        "kind": "number",
        "text": {
          "he": "זה הניסיון הראשון מהשיעור. המשתמש הקליד `bread` ואז `a`. כמה שורות יודפסו?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nchar c = sc.next().charAt(0);\nfor (int i = 0; i < word.length(); i++) {\n    if (word.charAt(i) == c) {\n        System.out.println(\"true\");\n        break;\n    } else {\n        System.out.println(\"false\");\n    }\n}\n```",
          "ru": "Это первая попытка с урока. Пользователь ввёл bread, потом a. Сколько строк напечатается?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nchar c = sc.next().charAt(0);\nfor (int i = 0; i < word.length(); i++) {\n    if (word.charAt(i) == c) {\n        System.out.println(\"true\");\n        break;\n    } else {\n        System.out.println(\"false\");\n    }\n}\n```",
          "en": "This is the first try from the lesson. The user typed bread, then a. How many lines are printed?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nchar c = sc.next().charAt(0);\nfor (int i = 0; i < word.length(); i++) {\n    if (word.charAt(i) == c) {\n        System.out.println(\"true\");\n        break;\n    } else {\n        System.out.println(\"false\");\n    }\n}\n```"
        },
        "example": {
          "he": "עם `milk` ו־`k`: `false`, `false`, `false`, `true`, כלומר 4 שורות.",
          "ru": "С milk и k: false, false, false, true, то есть 4 строки.",
          "en": "With milk and k: false, false, false, true, so 4 lines."
        },
        "answer": {
          "value": "4"
        },
        "hints": [
          {
            "he": "עברו תו אחרי תו: `b`, `r`, `e`, `a`.",
            "ru": "Пройдите символ за символом: b, r, e, a.",
            "en": "Go character by character: b, r, e, a."
          },
          {
            "he": "אחרי `true` יש `break`.",
            "ru": "После true стоит break.",
            "en": "After true there is break."
          }
        ],
        "solution": [
          "b → false",
          "r → false",
          "e → false",
          {
            "he": "`a` → `true`, ואז `break`",
            "ru": "a → true, потом break",
            "en": "a → true, then break"
          },
          {
            "he": "תשובה: 4 שורות",
            "ru": "Ответ: 4 строки",
            "en": "Answer: 4 lines"
          }
        ]
      },
      {
        "id": "t9",
        "group": "str",
        "label": {
          "he": "כמה סיבובים",
          "ru": "Сколько кругов",
          "en": "How many rounds"
        },
        "kind": "number",
        "text": {
          "he": "הוסיפו לפתרון מונה סיבובים. המשתמש הקליד `banana` ואז `n`. מה המספר שיודפס אחרי `true`?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nchar c = sc.next().charAt(0);\nboolean check = false;\nint rounds = 0;\nfor (int i = 0; i < word.length(); i++) {\n    rounds++;\n    if (word.charAt(i) == c) {\n        check = true;\n        break;\n    }\n}\nSystem.out.println(check + \" \" + rounds);\n```",
          "ru": "В решение добавили счётчик кругов. Пользователь ввёл banana, потом n. Какое число напечатается после true?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nchar c = sc.next().charAt(0);\nboolean check = false;\nint rounds = 0;\nfor (int i = 0; i < word.length(); i++) {\n    rounds++;\n    if (word.charAt(i) == c) {\n        check = true;\n        break;\n    }\n}\nSystem.out.println(check + \" \" + rounds);\n```",
          "en": "A round counter was added to the solution. The user typed banana, then n. What number is printed after true?\n```\nScanner sc = new Scanner(System.in);\nString word = sc.next();\nchar c = sc.next().charAt(0);\nboolean check = false;\nint rounds = 0;\nfor (int i = 0; i < word.length(); i++) {\n    rounds++;\n    if (word.charAt(i) == c) {\n        check = true;\n        break;\n    }\n}\nSystem.out.println(check + \" \" + rounds);\n```"
        },
        "example": {
          "he": "עם `apple` ו־`l`: ה־`l` במקום 3, ולכן `true 4`.",
          "ru": "С apple и l: l на месте 3, поэтому true 4.",
          "en": "With apple and l: l is at position 3, so true 4."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "`rounds++` קורה בתחילת כל סיבוב, לפני הבדיקה.",
            "ru": "rounds++ стоит в начале каждого круга, до проверки.",
            "en": "rounds++ happens at the start of each round, before the check."
          },
          {
            "he": "איפה ה־`n` הראשון ב־`banana`?",
            "ru": "Где первая n в banana?",
            "en": "Where is the first n in banana?"
          }
        ],
        "solution": [
          "i = 0: b, rounds = 1",
          "i = 1: a, rounds = 2",
          {
            "he": "`i = 2`: `n`, `rounds = 3`, `check = true`, `break`",
            "ru": "i = 2: n, rounds = 3, check = true, break",
            "en": "i = 2: n, rounds = 3, check = true, break"
          },
          {
            "he": "מודפס `true 3`. תשובה: 3",
            "ru": "Печатается true 3. Ответ: 3",
            "en": "Printed true 3. Answer: 3"
          }
        ]
      },
      {
        "id": "t10",
        "group": "str",
        "label": {
          "he": "כמה פעמים אמת",
          "ru": "Сколько раз true",
          "en": "How many times true"
        },
        "kind": "number",
        "text": {
          "he": "כמה פעמים יודפס `true`?\n```\nString w = \"hello\";\nSystem.out.println(w.contains(\"ll\"));\nSystem.out.println(w.endsWith(\"l\"));\nSystem.out.println(w.endsWith(\"lo\"));\nSystem.out.println(w.startsWith(\"hello\"));\nSystem.out.println(w.contains(\"H\"));\n```",
          "ru": "Сколько раз напечатается true?\n```\nString w = \"hello\";\nSystem.out.println(w.contains(\"ll\"));\nSystem.out.println(w.endsWith(\"l\"));\nSystem.out.println(w.endsWith(\"lo\"));\nSystem.out.println(w.startsWith(\"hello\"));\nSystem.out.println(w.contains(\"H\"));\n```",
          "en": "How many times is true printed?\n```\nString w = \"hello\";\nSystem.out.println(w.contains(\"ll\"));\nSystem.out.println(w.endsWith(\"l\"));\nSystem.out.println(w.endsWith(\"lo\"));\nSystem.out.println(w.startsWith(\"hello\"));\nSystem.out.println(w.contains(\"H\"));\n```"
        },
        "example": {
          "he": "עם `\"table\"`: `contains(\"bl\")`, `endsWith(\"e\")`, `startsWith(\"ta\")` נותנים `true`, ו־`contains(\"T\")` נותן `false`.",
          "ru": "С \"table\": contains(\"bl\"), endsWith(\"e\"), startsWith(\"ta\") дают true, а contains(\"T\") даёт false.",
          "en": "With \"table\": contains(\"bl\"), endsWith(\"e\"), startsWith(\"ta\") give true, and contains(\"T\") gives false."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "בדקו כל שורה לבד.",
            "ru": "Проверьте каждую строку отдельно.",
            "en": "Check each line on its own."
          },
          {
            "he": "`\"H\"` גדולה, ובמילה יש `h` קטנה.",
            "ru": "\"H\" большая, а в слове маленькая h.",
            "en": "\"H\" is a capital, and the word has a small h."
          }
        ],
        "solution": [
          "contains(\"ll\") → true",
          "endsWith(\"l\") → false",
          "endsWith(\"lo\") → true",
          "startsWith(\"hello\") → true",
          "contains(\"H\") → false",
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "t11",
        "group": "str",
        "label": {
          "he": "מקטנה לגדולה",
          "ru": "Из маленькой в большую",
          "en": "From small to capital"
        },
        "kind": "choice",
        "text": {
          "he": "מה מודפס בשורה הראשונה?\n```\nchar c = 'd';\nchar up = (char) (c - 32);\nSystem.out.println(up);\nSystem.out.println(c - 32);\n```",
          "ru": "Что напечатается в первой строке?\n```\nchar c = 'd';\nchar up = (char) (c - 32);\nSystem.out.println(up);\nSystem.out.println(c - 32);\n```",
          "en": "What is printed on the first line?\n```\nchar c = 'd';\nchar up = (char) (c - 32);\nSystem.out.println(up);\nSystem.out.println(c - 32);\n```"
        },
        "options": [
          "D",
          "d",
          "68"
        ],
        "example": {
          "he": "`(char) ('g' - 32)` נותן `G`.",
          "ru": "(char) ('g' - 32) даёт G.",
          "en": "(char) ('g' - 32) gives G."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "ההפרש בין אות קטנה לגדולה בטבלה הוא 32.",
            "ru": "Разница между маленькой и большой буквой в таблице 32.",
            "en": "Small and capital letters differ by 32 in the table."
          },
          {
            "he": "יש `(char)` לפני החישוב בשורה הראשונה.",
            "ru": "Перед вычислением в первой строке стоит (char).",
            "en": "There is (char) before the calculation on the first line."
          }
        ],
        "solution": [
          {
            "he": "`'d'` הוא 100",
            "ru": "'d' это 100",
            "en": "'d' is 100"
          },
          "100 - 32 = 68",
          {
            "he": "`(char) 68` הוא `D`",
            "ru": "(char) 68 это D",
            "en": "(char) 68 is D"
          },
          {
            "he": "(בשורה השנייה, בלי `(char)`, מודפס `68`) תשובה: `D`",
            "ru": "(во второй строке без (char) печатается 68) Ответ: D",
            "en": "(on the second line, without (char), 68 is printed) Answer: D"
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
      },
      {
        "id": "a3",
        "level": 1,
        "label": {
          "he": "מילה עם רווח",
          "ru": "Слово с пробелом",
          "en": "A word with a space"
        },
        "kind": "text",
        "text": {
          "he": "המשתמש הקליד `hello world` ולחץ אנטר. מה יודפס?\n```\nScanner sc = new Scanner(System.in);\nString a = sc.next();\nSystem.out.println(a);\n```",
          "ru": "Пользователь ввёл hello world и нажал Enter. Что напечатается?\n```\nScanner sc = new Scanner(System.in);\nString a = sc.next();\nSystem.out.println(a);\n```",
          "en": "The user typed hello world and pressed Enter. What is printed?\n```\nScanner sc = new Scanner(System.in);\nString a = sc.next();\nSystem.out.println(a);\n```"
        },
        "example": {
          "he": "עם `nextLine()` במקום `next()` היה מודפס `hello world`, כל השורה.",
          "ru": "С nextLine() вместо next() напечаталось бы hello world, вся строка.",
          "en": "With nextLine() instead of next() it would print hello world, the whole line."
        },
        "answer": {
          "accept": [
            "hello"
          ]
        },
        "hints": [
          {
            "he": "עד איפה `next()` קורא?",
            "ru": "До какого места читает next()?",
            "en": "How far does next() read?"
          }
        ],
        "solution": [
          {
            "he": "`next()` קורא מילה עד הרווח",
            "ru": "next() читает слово до пробела",
            "en": "next() reads a word up to the space"
          },
          {
            "he": "תשובה: `hello`",
            "ru": "Ответ: hello",
            "en": "Answer: hello"
          }
        ]
      }
    ]
  }
};
