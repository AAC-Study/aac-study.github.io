/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every printed value here was checked by compiling and running the Java code (javac/java). Board and screen photos of 13.12; the screen code for random arrays and the password program, the exercise from the slide. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["algo-2026-12-13"] = {
  "id": "algo-2026-12-13",
  "subject": "algo",
  "date": "2026-12-13",
  "title": {
    "he": "מערכים אקראיים ועבודה עם `String`",
    "ru": "Случайные массивы и работа со String",
    "en": "Random arrays and working with String"
  },
  "summary": {
    "he": "מערך עם `Random` ו־`Arrays.toString`, האינדקס של הקטן ביותר, תרגיל \"המקום הראשון שבו יש ירידה\". אחר כך `String`: יצירה, חיבור עם `+`, `length()`, `charAt(i)` שרק קורא, השוואת תווים, ו־`equals` במקום `==` (תוכנית סיסמה עם `nextLine()`).",
    "ru": "Массив с Random и Arrays.toString, индекс самого маленького, упражнение «первое место, где есть спад». Потом String: создание, склейка через +, length(), charAt(i), который только читает, сравнение символов и equals вместо == (программа пароля с nextLine()).",
    "en": "An array with Random and Arrays.toString, the index of the smallest, the exercise \"the first place where the order drops\". Then String: creating, joining with +, length(), charAt(i) that only reads, comparing characters, and equals instead of == (a password program with nextLine())."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "מערך של מספרים אקראיים",
        "ru": "Массив случайных чисел",
        "en": "An array of random numbers"
      },
      "text": {
        "he": "יוצרים `Random random = new Random();` ומערך `new int[10]`.\nבלולאה על כל המקומות: `arr[i] = random.nextInt(300);`.\n`nextInt(300)` נותן מספר שלם מ־`0` עד `299`. ה־`300` עצמו לא יוצא.\n`Arrays.toString(arr)` מדפיס את כל המערך בשורה אחת, בסוגריים מרובעים.\nצריך `import java.util.Random;` ו־`import java.util.Arrays;`.",
        "ru": "Создаём Random random = new Random(); и массив new int[10].\nВ цикле по всем местам: arr[i] = random.nextInt(300);.\nnextInt(300) даёт целое число от 0 до 299. Само 300 не выпадает.\nArrays.toString(arr) печатает весь массив в одну строку, в квадратных скобках.\nНужны import java.util.Random; и import java.util.Arrays;.",
        "en": "Create Random random = new Random(); and an array new int[10].\nIn a loop over all places: arr[i] = random.nextInt(300);.\nnextInt(300) gives a whole number from 0 to 299. 300 itself never comes out.\nArrays.toString(arr) prints the whole array on one line, in square brackets.\nYou need import java.util.Random; and import java.util.Arrays;."
      },
      "math": [
        "Random random = new Random();",
        "int[] arr = new int[10];",
        "for (int i = 0; i < arr.length; i++) {",
        "    arr[i] = random.nextInt(300);",
        "}",
        "System.out.println(Arrays.toString(arr));",
        "// [ ... 6, 118, 172, 118]"
      ],
      "why": {
        "he": "`System.out.println(arr)` בלי `Arrays.toString` מדפיס כתובת מוזרה, לא את המספרים. וכדי לקבל עד `300` כולל כותבים `nextInt(301)`.",
        "ru": "System.out.println(arr) без Arrays.toString печатает странный адрес, а не числа. А чтобы получить до 300 включительно, пишут nextInt(301).",
        "en": "System.out.println(arr) without Arrays.toString prints a strange address, not the numbers. And to get up to 300 inclusive, write nextInt(301)."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "האינדקס של המספר הקטן ביותר",
        "ru": "Индекс самого маленького числа",
        "en": "The index of the smallest number"
      },
      "text": {
        "he": "מתחילים מ־`indexOfMin = 0`: נניח שהקטן ביותר במקום `0`.\nהלולאה מתחילה מ־`i = 1`.\nאם `arr[i] < arr[indexOfMin]`, מצאנו קטן יותר, ושומרים `indexOfMin = i`.\nבסוף מדפיסים את המקום, לא את הערך.\nבשיעור למשל יצא `indexOfMin= 5` כשבמקום `5` היה `16`.",
        "ru": "Начинаем с indexOfMin = 0: допустим, самое маленькое на месте 0.\nЦикл начинается с i = 1.\nЕсли arr[i] < arr[indexOfMin], нашли меньше, и запоминаем indexOfMin = i.\nВ конце печатаем место, а не значение.\nНа уроке, например, вышло indexOfMin= 5, когда на месте 5 было 16.",
        "en": "Start with indexOfMin = 0: assume the smallest is at place 0.\nThe loop starts at i = 1.\nIf arr[i] < arr[indexOfMin], we found a smaller one, and save indexOfMin = i.\nAt the end print the place, not the value.\nIn class, for example, it printed indexOfMin= 5 when place 5 held 16."
      },
      "math": [
        "int[] arr = {...};",
        "int indexOfMin = 0;",
        "for (int i = 1; i < arr.length; i++) {",
        "    if (arr[i] < arr[indexOfMin]) {",
        "        indexOfMin = i;",
        "    }",
        "}",
        "System.out.println(\"indexOfMin= \" + indexOfMin);"
      ],
      "why": {
        "he": "שומרים מקום ולא ערך, כי מהמקום תמיד אפשר לקבל את הערך: `arr[indexOfMin]`. מהערך אי אפשר לדעת איפה הוא היה. מתחילים מ־`1` כי את מקום `0` כבר לקחנו.",
        "ru": "Храним место, а не значение: по месту всегда можно получить значение arr[indexOfMin]. А по значению не узнать, где оно было. Начинаем с 1, потому что место 0 мы уже взяли.",
        "en": "Keep the place, not the value: from the place you can always get the value arr[indexOfMin]. From the value you cannot tell where it was. Start at 1 because place 0 is already taken."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: המקום הראשון שבו יש ירידה",
        "ru": "Упражнение: первое место, где есть спад",
        "en": "Exercise: the first place where the order drops"
      },
      "text": {
        "he": "מהשקף: צרו מערך בגודל `17` של מספרים שלמים אקראיים בין `0` ל־`300`.\nמצאו את האינדקס הראשון שבו המיון מופר (המקום הראשון שממנו יש ירידה).\nאם המערך ממוין, מחזירים `-1`.\nדוגמה: `{18, 24, 73, 57}`. המיון מופר כש־`73` גדול מ־`57`. ההפרה היא `73`, במקום `2`.",
        "ru": "Со слайда: создайте массив размера 17 из случайных целых чисел от 0 до 300.\nНайдите первый индекс, где порядок нарушен (первое место, после которого идёт спад).\nЕсли массив отсортирован, возвращаем -1.\nПример: {18, 24, 73, 57}. Порядок нарушен, когда 73 больше 57. Нарушение это 73, на месте 2.",
        "en": "From the slide: create an array of size 17 of random whole numbers between 0 and 300.\nFind the first index where the sorting breaks (the first place after which the order drops).\nIf the array is sorted, return -1.\nExample: {18, 24, 73, 57}. The order breaks when 73 is bigger than 57. The break is 73, at place 2."
      },
      "math": [
        "// possible solution (not shown by the teacher)",
        "Random random = new Random();",
        "int[] arr = new int[17];",
        "for (int i = 0; i < arr.length; i++) {",
        "    arr[i] = random.nextInt(301);   // 0..300",
        "}",
        "System.out.println(Arrays.toString(arr));",
        "int index = -1;",
        "for (int i = 0; i < arr.length - 1; i++) {",
        "    if (arr[i] > arr[i + 1]) {",
        "        index = i;",
        "        break;",
        "    }",
        "}",
        "System.out.println(index);"
      ],
      "why": {
        "he": "משווים כל מספר עם השכן שאחריו: `arr[i]` מול `arr[i + 1]`. לכן הלולאה עוצרת ב־`arr.length - 1`, אחרת `i + 1` יוצא מהמערך. `break` עוצר בירידה הראשונה, ו־`-1` נשאר אם לא הייתה ירידה.",
        "ru": "Сравниваем каждое число с соседом после него: arr[i] и arr[i + 1]. Поэтому цикл идёт до arr.length - 1, иначе i + 1 выйдет за массив. break останавливает на первом спаде, а -1 остаётся, если спада не было.",
        "en": "Compare each number with the neighbour after it: arr[i] against arr[i + 1]. So the loop stops at arr.length - 1, otherwise i + 1 goes outside the array. break stops at the first drop, and -1 stays if there was no drop."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "שגיאה: יציאה מגבולות המערך",
        "ru": "Ошибка: выход за границы массива",
        "en": "Error: going outside the array"
      },
      "text": {
        "he": "בשיעור הופיעה השגיאה `ArrayIndexOutOfBoundsException: Index 79 out of bounds for length 8`.\nזה אומר: ביקשו את מקום `79`, אבל במערך יש רק `8` מקומות (`0` עד `7`).\nזה קורה כששמים ערך מהמערך בתור אינדקס, או כשהלולאה הולכת עד `i <= arr.length`, או עם `i + 1` במקום האחרון.",
        "ru": "На уроке появилась ошибка ArrayIndexOutOfBoundsException: Index 79 out of bounds for length 8.\nЭто значит: попросили место 79, а в массиве только 8 мест (от 0 до 7).\nТак бывает, когда значение из массива ставят как индекс, или цикл идёт до i <= arr.length, или с i + 1 на последнем месте.",
        "en": "In class the error ArrayIndexOutOfBoundsException: Index 79 out of bounds for length 8 appeared.\nIt means: place 79 was asked for, but the array has only 8 places (0 to 7).\nThis happens when a value from the array is used as an index, or the loop goes to i <= arr.length, or with i + 1 at the last place."
      },
      "math": [
        "for (int i = 0; i <= arr.length; i++)      // ❌ last i = arr.length",
        "for (int i = 0; i < arr.length; i++)       // ✅",
        "for (int i = 0; i < arr.length - 1; i++)   // ✅ when using arr[i + 1]"
      ],
      "why": {
        "he": "ערך ומקום הם שני דברים שונים. `arr[i]` הוא הערך שבמקום `i`. אם כותבים `arr[arr[i]]`, הערך הופך למקום, וערך כמו `79` גדול מגודל המערך.",
        "ru": "Значение и место это разные вещи. arr[i] это значение на месте i. Если написать arr[arr[i]], значение становится местом, а значение вроде 79 больше размера массива.",
        "en": "A value and a place are different things. arr[i] is the value at place i. If you write arr[arr[i]], the value becomes a place, and a value like 79 is bigger than the array."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "עבודה עם `String`",
        "ru": "Работа со String",
        "en": "Working with String"
      },
      "text": {
        "he": "מהלוח: כמו שלמדנו, אפשר ליצור משתנה מסוג `String`, ולתת לו ערך בתוך גרשיים `\" \"`.\nהאופרטור `+` מחבר בין שני `String`.",
        "ru": "С доски: как мы учили, можно создать переменную типа String и дать ей значение в двойных кавычках \" \".\nОператор + склеивает два String.",
        "en": "From the board: as we learned, you can create a variable of type String and give it a value in double quotes \" \".\nThe + operator joins two Strings."
      },
      "math": [
        "String a = \"Hello\";",
        "String b = \"World\";",
        "String s = a + \" \" + b;",
        "System.out.println(s);",
        "System.out.println(s.length());",
        "// Hello World",
        "// 11"
      ],
      "why": {
        "he": "`+` בין מחרוזות לא מחשב, הוא מדביק. `\"Hello\" + \" \" + \"World\"` נותן `\"Hello World\"`. הרווח הוא גם תו, ולכן הוא נספר ב־`length()`.",
        "ru": "Знак + между строками не считает, а склеивает. \"Hello\" + \" \" + \"World\" даёт \"Hello World\". Пробел тоже символ, поэтому он считается в length().",
        "en": "The + sign between strings does not calculate, it glues. \"Hello\" + \" \" + \"World\" gives \"Hello World\". A space is a character too, so length() counts it."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תכונות של `String`",
        "ru": "Свойства String",
        "en": "Properties of String"
      },
      "text": {
        "he": "מהלוח: `String` יכול להיות מורכב ממערך של תווים (`char`).\nאך יש הבדל: במערך אפשר לעדכן איבר בודד, למשל `arr[i] = ...`.\nב־`String` אין דבר כזה. אי אפשר לשנות תו בודד בתוך המחרוזת.",
        "ru": "С доски: String можно представить как массив символов (char).\nНо есть разница: в массиве можно изменить один элемент, например arr[i] = ....\nВ String такого нет. Изменить один символ внутри строки нельзя.",
        "en": "From the board: a String can be seen as an array of characters (char).\nBut there is a difference: in an array you can update one element, for example arr[i] = ....\nIn a String there is no such thing. You cannot change one character inside the string."
      },
      "math": [
        "int[] arr = {1, 2, 3};",
        "arr[0] = 9;              // ✅ array: ok",
        "String w = \"cat\";",
        "w.charAt(0) = 'b';       // ❌ does not compile"
      ],
      "why": {
        "he": "ב־`Java` מחרוזת לא משתנה אחרי שנוצרה. אפשר רק ליצור מחרוזת חדשה ולשים אותה באותו משתנה, למשל עם `+`.",
        "ru": "В Java строка не меняется после создания. Можно только создать новую строку и положить её в ту же переменную, например через +.",
        "en": "In Java a string does not change after it is created. You can only make a new string and put it in the same variable, for example with +."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`length()` ו־`charAt(i)`",
        "ru": "length() и charAt(i)",
        "en": "length() and charAt(i)"
      },
      "text": {
        "he": "אורך: `name.length()` נותן כמה תווים יש במחרוזת.\nגישה למיקום: `name.charAt(i)` נותן את התו במקום `i`.\nמהלוח: הפונקציה `charAt` יכולה לתת לי את התו במיקום, אך בשום אופן לא לשנות אותו.",
        "ru": "Длина: name.length() даёт, сколько символов в строке.\nДоступ к месту: name.charAt(i) даёт символ на месте i.\nС доски: функция charAt может дать символ на месте, но никак не изменить его.",
        "en": "Length: name.length() gives how many characters the string has.\nAccess to a place: name.charAt(i) gives the character at place i.\nFrom the board: the charAt function can give me the character at a place, but never change it."
      },
      "math": [
        "String w = \"computer\";",
        "for (int i = 0; i < w.length(); i++) {",
        "    if (i % 2 == 0) {",
        "        System.out.print(w.charAt(i));",
        "    }",
        "}",
        "// cmue"
      ],
      "why": {
        "he": "כמו במערך, הספירה מתחילה מ־`0`, והמקום האחרון הוא `length() - 1`. במערך כותבים `arr.length` בלי סוגריים, וב־`String` כותבים `length()` עם סוגריים.",
        "ru": "Как в массиве, счёт начинается с 0, а последнее место это length() - 1. У массива пишут arr.length без скобок, а у String length() со скобками.",
        "en": "As in an array, counting starts at 0, and the last place is length() - 1. For an array write arr.length without brackets, for a String write length() with brackets."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "השוואה בין תווים",
        "ru": "Сравнение символов",
        "en": "Comparing characters"
      },
      "text": {
        "he": "מהלוח: באותיות אנגליות יש הבדל בין גדולות לקטנות.\nבאותיות גדולות: כל אות שנמצאת מאוחר יותר באלפבית, ערך ה־`ascii` שלה גבוה יותר. לכן `'Z' > 'A'`.\nכך גם באותיות קטנות.\nתווים (`char`) מותר להשוות עם `==`.",
        "ru": "С доски: в английских буквах есть разница между большими и маленькими.\nУ больших букв: чем дальше буква в алфавите, тем выше её значение ascii. Поэтому 'Z' > 'A'.\nТак же у маленьких букв.\nСимволы (char) можно сравнивать через ==.",
        "en": "From the board: English letters have a difference between capital and small.\nFor capitals: a letter later in the alphabet has a higher ascii value. So 'Z' > 'A'.\nThe same for small letters.\nCharacters (char) may be compared with ==."
      },
      "math": [
        "'Z' > 'A'        // true",
        "'A' == 'a'       // false: capital and small differ",
        "w.charAt(i) == ' '   // ✅ char with =="
      ],
      "why": {
        "he": "כל `char` שמור במחשב כמספר (קוד `ascii`). `'A'` ו־`'a'` הם מספרים שונים, ולכן `'A' == 'a'` הוא `false`.",
        "ru": "Каждый char хранится в компьютере как число (код ascii). 'A' и 'a' это разные числа, поэтому 'A' == 'a' даёт false.",
        "en": "Every char is stored as a number (an ascii code). 'A' and 'a' are different numbers, so 'A' == 'a' is false."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`equals`: השוואה בין מחרוזות",
        "ru": "equals: сравнение строк",
        "en": "equals: comparing strings"
      },
      "text": {
        "he": "מהלוח: על מנת להשוות בין `String` אסור להשתמש ב־`==` (בין `char` מותר).\nבמקום זה משתמשים ב־`a.equals(b)`.\nבמסך: תוכנית שמבקשת סיסמה ואז אישור סיסמה. שתיהן נקלטות עם `input.nextLine()`, ונבדקות עם `pass.equals(confirm)`.",
        "ru": "С доски: чтобы сравнить String, нельзя использовать == (для char можно).\nВместо этого используют a.equals(b).\nНа экране: программа просит пароль, потом подтверждение пароля. Оба читаются через input.nextLine() и проверяются через pass.equals(confirm).",
        "en": "From the board: to compare Strings you must not use == (for char it is fine).\nInstead use a.equals(b).\nOn the screen: a program asks for a password, then for a confirmation. Both are read with input.nextLine() and checked with pass.equals(confirm)."
      },
      "math": [
        "Scanner input = new Scanner(System.in);",
        "System.out.print(\"Please enter a password: \");",
        "String pass = input.nextLine();",
        "System.out.print(\"Please confirm the password: \");",
        "String confirm = input.nextLine();",
        "if (pass.equals(confirm)) {",
        "    System.out.println(\"Password successfully entered!\");",
        "}",
        "else {",
        "    System.out.println(\"Passwords don't match!\");",
        "}"
      ],
      "why": {
        "he": "`==` על מחרוזות בודק אם זה אותו אובייקט בזיכרון, לא אם התווים זהים. מחרוזת מהקלט היא אובייקט חדש, ולכן `==` יכול לתת `false` גם כשהקלדנו אותו דבר. `equals` משווה תו אחרי תו, ורגיש לאותיות גדולות: `\"Secret\"` ו־`\"secret\"` שונים. `nextLine()` קורא את כל השורה, גם עם רווחים.",
        "ru": "== у строк проверяет, тот же ли это объект в памяти, а не одинаковые ли символы. Строка из ввода это новый объект, поэтому == может дать false, даже если ввели одно и то же. equals сравнивает символ за символом и различает большие буквы: \"Secret\" и \"secret\" разные. nextLine() читает всю строку, вместе с пробелами.",
        "en": "== on strings checks whether it is the same object in memory, not whether the characters are the same. A string from input is a new object, so == can give false even if the same text was typed. equals compares character by character and is case sensitive: \"Secret\" and \"secret\" differ. nextLine() reads the whole line, spaces included."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "מערך אקראי",
        "ru": "Случайный массив",
        "en": "Random array"
      },
      "text": {
        "he": "`random.nextInt(300)`: `0` עד `299`. הדפסה: `Arrays.toString(arr)`.",
        "ru": "random.nextInt(300): от 0 до 299. Печать: Arrays.toString(arr).",
        "en": "random.nextInt(300): 0 to 299. Print: Arrays.toString(arr)."
      }
    },
    {
      "title": {
        "he": "שכן הבא",
        "ru": "Следующий сосед",
        "en": "Next neighbour"
      },
      "text": {
        "he": "עם `arr[i + 1]` הלולאה עד `i < arr.length - 1`.",
        "ru": "С arr[i + 1] цикл до i < arr.length - 1.",
        "en": "With arr[i + 1] the loop goes to i < arr.length - 1."
      }
    },
    {
      "title": {
        "he": "`charAt` רק קורא",
        "ru": "charAt только читает",
        "en": "charAt only reads"
      },
      "text": {
        "he": "אי אפשר לשנות תו בתוך `String`.",
        "ru": "Изменить символ внутри String нельзя.",
        "en": "You cannot change a character inside a String."
      }
    },
    {
      "title": {
        "he": "`equals`",
        "ru": "equals",
        "en": "equals"
      },
      "text": {
        "he": "מחרוזות: `a.equals(b)`. תווים: `==`.",
        "ru": "Строки: a.equals(b). Символы: ==.",
        "en": "Strings: a.equals(b). Characters: ==."
      }
    }
  ],
  "tasks": {
    "groups": {
      "arr": {
        "he": "מערכים",
        "ru": "Массивы",
        "en": "Arrays"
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
        "group": "arr",
        "label": {
          "he": "ירידה ראשונה",
          "ru": "Первый спад",
          "en": "First drop"
        },
        "kind": "number",
        "text": {
          "he": "התרגיל מהשקף: כתבו תוכנית שמוצאת את המקום הראשון שבו יש ירידה (ואם אין, `-1`). אם המערך הוא `{5, 12, 40, 41, 39, 60, 2}`, מה התוכנית תדפיס? הנה פתרון אפשרי:\n```\nint[] arr = {5, 12, 40, 41, 39, 60, 2};\nint index = -1;\nfor (int i = 0; i < arr.length - 1; i++) {\n    if (arr[i] > arr[i + 1]) {\n        index = i;\n        break;\n    }\n}\nSystem.out.println(index);\n```",
          "ru": "Упражнение со слайда: напиши программу, которая находит первое место, где есть спад (а если нет, -1). Если массив {5, 12, 40, 41, 39, 60, 2}, что напечатает программа? Вот возможное решение:\n```\nint[] arr = {5, 12, 40, 41, 39, 60, 2};\nint index = -1;\nfor (int i = 0; i < arr.length - 1; i++) {\n    if (arr[i] > arr[i + 1]) {\n        index = i;\n        break;\n    }\n}\nSystem.out.println(index);\n```",
          "en": "The exercise from the slide: write a program that finds the first place where the order drops (and if none, -1). If the array is {5, 12, 40, 41, 39, 60, 2}, what does the program print? Here is a possible solution:\n```\nint[] arr = {5, 12, 40, 41, 39, 60, 2};\nint index = -1;\nfor (int i = 0; i < arr.length - 1; i++) {\n    if (arr[i] > arr[i + 1]) {\n        index = i;\n        break;\n    }\n}\nSystem.out.println(index);\n```"
        },
        "example": {
          "he": "מהשקף: `{18, 24, 73, 57}` נותן `2`, כי `73 > 57` ו־`73` במקום `2`.",
          "ru": "Со слайда: {18, 24, 73, 57} даёт 2, потому что 73 > 57, а 73 на месте 2.",
          "en": "From the slide: {18, 24, 73, 57} gives 2, because 73 > 57 and 73 is at place 2."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "השוו כל מספר עם המספר שאחריו.",
            "ru": "Сравни каждое число со следующим.",
            "en": "Compare each number with the next one."
          },
          {
            "he": "איפה לראשונה מספר גדול מהשכן שאחריו?",
            "ru": "Где впервые число больше соседа после него?",
            "en": "Where is a number bigger than the next one for the first time?"
          },
          {
            "he": "מדפיסים את המקום של המספר הגדול, לא של הקטן.",
            "ru": "Печатаем место большого числа, а не маленького.",
            "en": "Print the place of the big number, not the small one."
          }
        ],
        "solution": [
          "5 < 12,  12 < 40,  40 < 41",
          {
            "he": "`41 > 39`: ירידה ראשונה",
            "ru": "41 > 39: первый спад",
            "en": "41 > 39: the first drop"
          },
          {
            "he": "`41` נמצא במקום `3` (סופרים מ־`0`)",
            "ru": "41 стоит на месте 3 (считаем с 0)",
            "en": "41 is at place 3 (counting from 0)"
          },
          {
            "he": "`break` עוצר, ולא מגיעים ל־`60 > 2`",
            "ru": "break останавливает, до 60 > 2 не доходим",
            "en": "break stops, we never reach 60 > 2"
          },
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "t2",
        "group": "arr",
        "label": {
          "he": "ממוין",
          "ru": "Отсортирован",
          "en": "Sorted"
        },
        "kind": "number",
        "text": {
          "he": "אותה תוכנית, והמערך הוא `{3, 3, 10, 25}`. מה יודפס?\n```\nint[] arr = {3, 3, 10, 25};\nint index = -1;\nfor (int i = 0; i < arr.length - 1; i++) {\n    if (arr[i] > arr[i + 1]) {\n        index = i;\n        break;\n    }\n}\nSystem.out.println(index);\n```",
          "ru": "Та же программа, массив {3, 3, 10, 25}. Что напечатается?\n```\nint[] arr = {3, 3, 10, 25};\nint index = -1;\nfor (int i = 0; i < arr.length - 1; i++) {\n    if (arr[i] > arr[i + 1]) {\n        index = i;\n        break;\n    }\n}\nSystem.out.println(index);\n```",
          "en": "The same program, and the array is {3, 3, 10, 25}. What is printed?\n```\nint[] arr = {3, 3, 10, 25};\nint index = -1;\nfor (int i = 0; i < arr.length - 1; i++) {\n    if (arr[i] > arr[i + 1]) {\n        index = i;\n        break;\n    }\n}\nSystem.out.println(index);\n```"
        },
        "example": {
          "he": "`{1, 2, 3}` נותן `-1`.",
          "ru": "{1, 2, 3} даёт -1.",
          "en": "{1, 2, 3} gives -1."
        },
        "answer": {
          "value": "-1"
        },
        "hints": [
          {
            "he": "האם יש מקום שבו מספר גדול מהשכן שאחריו?",
            "ru": "Есть ли место, где число больше соседа после него?",
            "en": "Is there a place where a number is bigger than the next one?"
          },
          {
            "he": "`3` ו־`3` שווים. האם `3 > 3`?",
            "ru": "3 и 3 равны. Верно ли 3 > 3?",
            "en": "3 and 3 are equal. Is 3 > 3?"
          }
        ],
        "solution": [
          "3 > 3 ?  false",
          "3 > 10 ?  false",
          "10 > 25 ?  false",
          {
            "he": "לא הייתה ירידה, `index` נשאר `-1`",
            "ru": "Спада не было, index остался -1",
            "en": "There was no drop, index stays -1"
          },
          {
            "he": "תשובה: −1",
            "ru": "Ответ: −1",
            "en": "Answer: −1"
          }
        ]
      },
      {
        "id": "t3",
        "group": "arr",
        "label": {
          "he": "מקום הקטן ביותר",
          "ru": "Место самого маленького",
          "en": "Place of the smallest"
        },
        "kind": "text",
        "text": {
          "he": "מה יודפס? (המערך לדוגמה, לא מהשיעור)\n```\nint[] arr = {40, 12, 77, 5, 30};\nint indexOfMin = 0;\nfor (int i = 1; i < arr.length; i++) {\n    if (arr[i] < arr[indexOfMin]) {\n        indexOfMin = i;\n    }\n}\nSystem.out.println(\"indexOfMin= \" + indexOfMin);\n```",
          "ru": "Что напечатается? (массив придуман, не с урока)\n```\nint[] arr = {40, 12, 77, 5, 30};\nint indexOfMin = 0;\nfor (int i = 1; i < arr.length; i++) {\n    if (arr[i] < arr[indexOfMin]) {\n        indexOfMin = i;\n    }\n}\nSystem.out.println(\"indexOfMin= \" + indexOfMin);\n```",
          "en": "What is printed? (the array is made up, not from the lesson)\n```\nint[] arr = {40, 12, 77, 5, 30};\nint indexOfMin = 0;\nfor (int i = 1; i < arr.length; i++) {\n    if (arr[i] < arr[indexOfMin]) {\n        indexOfMin = i;\n    }\n}\nSystem.out.println(\"indexOfMin= \" + indexOfMin);\n```"
        },
        "example": {
          "he": "`{9, 4, 4, 20}` נותן `indexOfMin= 1`: ה־`4` השני לא קטן מה־`4` הראשון.",
          "ru": "{9, 4, 4, 20} даёт indexOfMin= 1: вторая 4 не меньше первой 4.",
          "en": "{9, 4, 4, 20} gives indexOfMin= 1: the second 4 is not smaller than the first 4."
        },
        "answer": {
          "accept": [
            "indexOfMin= 3",
            "indexOfMin=3",
            "3"
          ]
        },
        "hints": [
          {
            "he": "עקבו אחרי `indexOfMin` בכל סיבוב.",
            "ru": "Следи за indexOfMin на каждом круге.",
            "en": "Follow indexOfMin in every round."
          },
          {
            "he": "משווים תמיד מול `arr[indexOfMin]`, לא מול המספר הקודם.",
            "ru": "Сравниваем всегда с arr[indexOfMin], а не с предыдущим числом.",
            "en": "Always compare with arr[indexOfMin], not with the previous number."
          }
        ],
        "solution": [
          "indexOfMin = 0  (40)",
          "i = 1: 12 < 40 → indexOfMin = 1",
          "i = 2: 77 < 12 ? no",
          "i = 3: 5 < 12 → indexOfMin = 3",
          "i = 4: 30 < 5 ? no",
          {
            "he": "תשובה: `indexOfMin= 3`",
            "ru": "Ответ: indexOfMin= 3",
            "en": "Answer: indexOfMin= 3"
          }
        ]
      },
      {
        "id": "t4",
        "group": "str",
        "label": {
          "he": "סיסמה",
          "ru": "Пароль",
          "en": "Password"
        },
        "kind": "choice",
        "text": {
          "he": "תוכנית הסיסמה מהשיעור. המשתמש הקליד בתורו `Secret` ואז `secret`. מה תהיה השורה האחרונה?\n```\nScanner input = new Scanner(System.in);\nSystem.out.print(\"Please enter a password: \");\nString pass = input.nextLine();\nSystem.out.print(\"Please confirm the password: \");\nString confirm = input.nextLine();\nif (pass.equals(confirm)) {\n    System.out.println(\"Password successfully entered!\");\n}\nelse {\n    System.out.println(\"Passwords don't match!\");\n}\n```",
          "ru": "Программа пароля с урока. Пользователь ввёл по очереди Secret, потом secret. Какой будет последняя строка?\n```\nScanner input = new Scanner(System.in);\nSystem.out.print(\"Please enter a password: \");\nString pass = input.nextLine();\nSystem.out.print(\"Please confirm the password: \");\nString confirm = input.nextLine();\nif (pass.equals(confirm)) {\n    System.out.println(\"Password successfully entered!\");\n}\nelse {\n    System.out.println(\"Passwords don't match!\");\n}\n```",
          "en": "The password program from the lesson. The user typed in turn Secret, then secret. What is the last line?\n```\nScanner input = new Scanner(System.in);\nSystem.out.print(\"Please enter a password: \");\nString pass = input.nextLine();\nSystem.out.print(\"Please confirm the password: \");\nString confirm = input.nextLine();\nif (pass.equals(confirm)) {\n    System.out.println(\"Password successfully entered!\");\n}\nelse {\n    System.out.println(\"Passwords don't match!\");\n}\n```"
        },
        "options": [
          "Password successfully entered!",
          "Passwords don't match!",
          {
            "he": "שגיאה",
            "ru": "ошибка",
            "en": "error"
          }
        ],
        "example": {
          "he": "אם הקלידו `my pass 1` פעמיים, יודפס `Password successfully entered!`. `nextLine()` קורא גם את הרווחים.",
          "ru": "Если два раза ввели my pass 1, напечатается Password successfully entered!. nextLine() читает и пробелы.",
          "en": "If my pass 1 is typed twice, Password successfully entered! is printed. nextLine() reads the spaces too."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "`equals` משווה תו אחרי תו.",
            "ru": "equals сравнивает символ за символом.",
            "en": "equals compares character by character."
          },
          {
            "he": "האם `'S'` ו־`'s'` זה אותו תו?",
            "ru": "Одинаковы ли 'S' и 's'?",
            "en": "Are 'S' and 's' the same character?"
          }
        ],
        "solution": [
          {
            "he": "`pass = \"Secret\"`, `confirm = \"secret\"`",
            "ru": "pass = \"Secret\", confirm = \"secret\"",
            "en": "pass = \"Secret\", confirm = \"secret\""
          },
          {
            "he": "התו הראשון שונה: גדולה מול קטנה",
            "ru": "Первый символ разный: большая и маленькая",
            "en": "The first character differs: capital vs small"
          },
          {
            "he": "`equals` נותן `false`, נכנסים ל־`else`",
            "ru": "equals даёт false, идём в else",
            "en": "equals gives false, we go to else"
          },
          {
            "he": "תשובה: `Passwords don't match!`",
            "ru": "Ответ: Passwords don't match!",
            "en": "Answer: Passwords don't match!"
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
          "he": "חיבור מחרוזות",
          "ru": "Склейка строк",
          "en": "Joining strings"
        },
        "kind": "number",
        "text": {
          "he": "מה המספר שיודפס בשורה השנייה?\n```\nString a = \"Hello\";\nString b = \"World\";\nString s = a + \" \" + b;\nSystem.out.println(s);\nSystem.out.println(s.length());\n```",
          "ru": "Какое число напечатается во второй строке?\n```\nString a = \"Hello\";\nString b = \"World\";\nString s = a + \" \" + b;\nSystem.out.println(s);\nSystem.out.println(s.length());\n```",
          "en": "What number is printed on the second line?\n```\nString a = \"Hello\";\nString b = \"World\";\nString s = a + \" \" + b;\nSystem.out.println(s);\nSystem.out.println(s.length());\n```"
        },
        "example": {
          "he": "`\"ab\" + \"cd\"` נותן `\"abcd\"`, והאורך `4`.",
          "ru": "\"ab\" + \"cd\" даёт \"abcd\", длина 4.",
          "en": "\"ab\" + \"cd\" gives \"abcd\", length 4."
        },
        "answer": {
          "value": "11"
        },
        "hints": [
          {
            "he": "`+` מדביק. מה יוצא ב־`s`?",
            "ru": "Знак + склеивает. Что получится в s?",
            "en": "The + sign glues. What is in s?"
          },
          {
            "he": "גם הרווח נספר.",
            "ru": "Пробел тоже считается.",
            "en": "The space is counted too."
          }
        ],
        "solution": [
          "s = \"Hello World\"",
          "5 + 1 + 5 = 11",
          {
            "he": "תשובה: 11",
            "ru": "Ответ: 11",
            "en": "Answer: 11"
          }
        ]
      },
      {
        "id": "a2",
        "group": "str",
        "level": 2,
        "label": {
          "he": "מקומות זוגיים",
          "ru": "Чётные места",
          "en": "Even places"
        },
        "kind": "text",
        "text": {
          "he": "מה יודפס?\n```\nString w = \"computer\";\nfor (int i = 0; i < w.length(); i++) {\n    if (i % 2 == 0) {\n        System.out.print(w.charAt(i));\n    }\n}\n```",
          "ru": "Что напечатается?\n```\nString w = \"computer\";\nfor (int i = 0; i < w.length(); i++) {\n    if (i % 2 == 0) {\n        System.out.print(w.charAt(i));\n    }\n}\n```",
          "en": "What is printed?\n```\nString w = \"computer\";\nfor (int i = 0; i < w.length(); i++) {\n    if (i % 2 == 0) {\n        System.out.print(w.charAt(i));\n    }\n}\n```"
        },
        "example": {
          "he": "עם `\"window\"` יודפס `wno`.",
          "ru": "С \"window\" напечатается wno.",
          "en": "With \"window\" it prints wno."
        },
        "answer": {
          "accept": [
            "cmue"
          ]
        },
        "hints": [
          {
            "he": "כתבו את המקום מתחת לכל אות.",
            "ru": "Подпиши место под каждой буквой.",
            "en": "Write the place under each letter."
          },
          {
            "he": "מדפיסים רק כש־`i % 2 == 0`.",
            "ru": "Печатаем, только когда i % 2 == 0.",
            "en": "Print only when i % 2 == 0."
          }
        ],
        "solution": [
          "c o m p u t e r",
          "0 1 2 3 4 5 6 7",
          {
            "he": "מקומות זוגיים: `0, 2, 4, 6`",
            "ru": "Чётные места: 0, 2, 4, 6",
            "en": "Even places: 0, 2, 4, 6"
          },
          "c, m, u, e",
          {
            "he": "`print` בלי `ln`, הכול באותה שורה",
            "ru": "print без ln, всё в одной строке",
            "en": "print without ln, all on one line"
          },
          {
            "he": "תשובה: `cmue`",
            "ru": "Ответ: cmue",
            "en": "Answer: cmue"
          }
        ]
      },
      {
        "id": "a3",
        "group": "str",
        "level": 1,
        "label": {
          "he": "לשנות תו",
          "ru": "Изменить символ",
          "en": "Change a character"
        },
        "kind": "choice",
        "text": {
          "he": "מה יקרה?\n```\nString w = \"cat\";\nw.charAt(0) = 'b';\nSystem.out.println(w);\n```",
          "ru": "Что произойдёт?\n```\nString w = \"cat\";\nw.charAt(0) = 'b';\nSystem.out.println(w);\n```",
          "en": "What happens?\n```\nString w = \"cat\";\nw.charAt(0) = 'b';\nSystem.out.println(w);\n```"
        },
        "options": [
          "bat",
          "cat",
          {
            "he": "שגיאת קומפילציה, התוכנית לא רצה",
            "ru": "ошибка компиляции, программа не запускается",
            "en": "a compile error, the program does not run"
          }
        ],
        "example": {
          "he": "במערך זה כן עובד: `arr[0] = 9;`.",
          "ru": "В массиве это работает: arr[0] = 9;.",
          "en": "In an array it does work: arr[0] = 9;."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "מה כתוב על הלוח על `charAt`?",
            "ru": "Что написано на доске про charAt?",
            "en": "What does the board say about charAt?"
          }
        ],
        "solution": [
          {
            "he": "`charAt` רק נותן את התו, לא משנה אותו",
            "ru": "charAt только даёт символ, а не меняет его",
            "en": "charAt only gives the character, it does not change it"
          },
          {
            "he": "אי אפשר לשים ערך בתוך `w.charAt(0)`",
            "ru": "Нельзя присвоить значение в w.charAt(0)",
            "en": "You cannot assign a value into w.charAt(0)"
          },
          {
            "he": "תשובה: שגיאת קומפילציה",
            "ru": "Ответ: ошибка компиляции",
            "en": "Answer: a compile error"
          }
        ]
      },
      {
        "id": "a4",
        "group": "arr",
        "level": 2,
        "label": {
          "he": "מספרים במערך",
          "ru": "Числа в массиве",
          "en": "Numbers in an array"
        },
        "kind": "text",
        "text": {
          "he": "מה יודפס?\n```\nint[] arr = new int[5];\nfor (int i = 0; i < arr.length; i++) {\n    arr[i] = i * 3;\n}\narr[4] = arr[1] + arr[2];\nSystem.out.println(Arrays.toString(arr));\n```",
          "ru": "Что напечатается?\n```\nint[] arr = new int[5];\nfor (int i = 0; i < arr.length; i++) {\n    arr[i] = i * 3;\n}\narr[4] = arr[1] + arr[2];\nSystem.out.println(Arrays.toString(arr));\n```",
          "en": "What is printed?\n```\nint[] arr = new int[5];\nfor (int i = 0; i < arr.length; i++) {\n    arr[i] = i * 3;\n}\narr[4] = arr[1] + arr[2];\nSystem.out.println(Arrays.toString(arr));\n```"
        },
        "example": {
          "he": "עם `arr[i] = i * 2` ובלי השורה האחרונה: `[0, 2, 4, 6, 8]`.",
          "ru": "С arr[i] = i * 2 и без последней строки: [0, 2, 4, 6, 8].",
          "en": "With arr[i] = i * 2 and without the last line: [0, 2, 4, 6, 8]."
        },
        "answer": {
          "accept": [
            "[0, 3, 6, 9, 9]",
            "[0,3,6,9,9]",
            "0, 3, 6, 9, 9",
            "0 3 6 9 9"
          ]
        },
        "hints": [
          {
            "he": "קודם מלאו את המערך בלולאה, ורק אחר כך השורה `arr[4] = ...`.",
            "ru": "Сначала заполни массив в цикле, и только потом строка arr[4] = ....",
            "en": "First fill the array in the loop, only then the line arr[4] = ...."
          }
        ],
        "solution": [
          "i = 0..4:  arr = [0, 3, 6, 9, 12]",
          "arr[4] = arr[1] + arr[2] = 3 + 6 = 9",
          {
            "he": "תשובה: `[0, 3, 6, 9, 9]`",
            "ru": "Ответ: [0, 3, 6, 9, 9]",
            "en": "Answer: [0, 3, 6, 9, 9]"
          }
        ]
      },
      {
        "id": "a5",
        "group": "str",
        "level": 2,
        "label": {
          "he": "ספירת רווחים",
          "ru": "Подсчёт пробелов",
          "en": "Counting spaces"
        },
        "kind": "number",
        "text": {
          "he": "המשתמש הקליד `I love Java` ולחץ אנטר. מה יודפס?\n```\nScanner input = new Scanner(System.in);\nString line = input.nextLine();\nint count = 0;\nfor (int i = 0; i < line.length(); i++) {\n    if (line.charAt(i) == ' ') {\n        count++;\n    }\n}\nSystem.out.println(count);\n```",
          "ru": "Пользователь ввёл I love Java и нажал Enter. Что напечатается?\n```\nScanner input = new Scanner(System.in);\nString line = input.nextLine();\nint count = 0;\nfor (int i = 0; i < line.length(); i++) {\n    if (line.charAt(i) == ' ') {\n        count++;\n    }\n}\nSystem.out.println(count);\n```",
          "en": "The user typed I love Java and pressed Enter. What is printed?\n```\nScanner input = new Scanner(System.in);\nString line = input.nextLine();\nint count = 0;\nfor (int i = 0; i < line.length(); i++) {\n    if (line.charAt(i) == ' ') {\n        count++;\n    }\n}\nSystem.out.println(count);\n```"
        },
        "example": {
          "he": "הקלט `a b` נותן `1`. עם `next()` במקום `nextLine()` היינו מקבלים רק `a`.",
          "ru": "Ввод a b даёт 1. С next() вместо nextLine() мы получили бы только a.",
          "en": "The input a b gives 1. With next() instead of nextLine() we would get only a."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "`nextLine()` קורא את כל השורה, עם הרווחים.",
            "ru": "nextLine() читает всю строку, с пробелами.",
            "en": "nextLine() reads the whole line, with the spaces."
          },
          {
            "he": "`' '` הוא תו, ולכן מותר `==`.",
            "ru": "' ' это символ, поэтому можно ==.",
            "en": "' ' is a char, so == is allowed."
          }
        ],
        "solution": [
          "line = \"I love Java\"",
          {
            "he": "רווח אחרי `I` ורווח אחרי `love`",
            "ru": "Пробел после I и пробел после love",
            "en": "A space after I and a space after love"
          },
          {
            "he": "תשובה: 2",
            "ru": "Ответ: 2",
            "en": "Answer: 2"
          }
        ]
      },
      {
        "id": "a6",
        "group": "arr",
        "level": 2,
        "label": {
          "he": "עד הסוף ואחד יותר",
          "ru": "До конца и ещё один",
          "en": "One past the end"
        },
        "kind": "choice",
        "text": {
          "he": "מה יקרה?\n```\nint[] arr = {4, 8, 15};\nfor (int i = 0; i <= arr.length; i++) {\n    System.out.println(arr[i]);\n}\n```",
          "ru": "Что произойдёт?\n```\nint[] arr = {4, 8, 15};\nfor (int i = 0; i <= arr.length; i++) {\n    System.out.println(arr[i]);\n}\n```",
          "en": "What happens?\n```\nint[] arr = {4, 8, 15};\nfor (int i = 0; i <= arr.length; i++) {\n    System.out.println(arr[i]);\n}\n```"
        },
        "options": [
          {
            "he": "מדפיס `4`, `8`, `15`",
            "ru": "печатает 4, 8, 15",
            "en": "prints 4, 8, 15"
          },
          {
            "he": "מדפיס `4`, `8`, `15` ואז שגיאה `ArrayIndexOutOfBoundsException`",
            "ru": "печатает 4, 8, 15, потом ошибка ArrayIndexOutOfBoundsException",
            "en": "prints 4, 8, 15, then an ArrayIndexOutOfBoundsException error"
          },
          {
            "he": "שגיאת קומפילציה",
            "ru": "ошибка компиляции",
            "en": "a compile error"
          }
        ],
        "example": {
          "he": "עם `i < arr.length` יודפסו רק `4`, `8`, `15`, בלי שגיאה.",
          "ru": "С i < arr.length напечатаются только 4, 8, 15, без ошибки.",
          "en": "With i < arr.length only 4, 8, 15 are printed, with no error."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "מה הערך האחרון של `i` בלולאה?",
            "ru": "Какое последнее значение i в цикле?",
            "en": "What is the last value of i in the loop?"
          },
          {
            "he": "אילו מקומות יש במערך בגודל `3`?",
            "ru": "Какие места есть в массиве размера 3?",
            "en": "Which places does an array of size 3 have?"
          }
        ],
        "solution": [
          {
            "he": "מקומות: `0, 1, 2`",
            "ru": "Места: 0, 1, 2",
            "en": "Places: 0, 1, 2"
          },
          {
            "he": "`i <= 3` נותן גם `i = 3`",
            "ru": "i <= 3 даёт ещё и i = 3",
            "en": "i <= 3 also gives i = 3"
          },
          {
            "he": "מודפסים `4`, `8`, `15`, ואז `arr[3]` נותן שגיאה",
            "ru": "Печатаются 4, 8, 15, потом arr[3] даёт ошибку",
            "en": "4, 8, 15 are printed, then arr[3] gives an error"
          },
          "Index 3 out of bounds for length 3"
        ]
      }
    ]
  }
};
