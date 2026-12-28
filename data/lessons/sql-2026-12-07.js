/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every number checked in SQLite on the mechirot data from sql-2026-12-03; the two inserted rows (yael 1000, noa NULL) are example data. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["sql-2026-12-07"] = {
  "id": "sql-2026-12-07",
  "subject": "sql",
  "date": "2026-12-07",
  "title": {
    "he": "חזרה על צבירה: `where` מול `having`, ו־`count` עם `NULL`",
    "ru": "Повтор агрегатов: where и having, count и NULL",
    "en": "Aggregates review: where vs having, and count with NULL"
  },
  "summary": {
    "he": "שיעור חזרה על טבלת `mechirot`: למה `sum` ו־`avg` לא נכנסים ל־`where` ועוברים ל־`having`, הוספת שורה עם `NULL` בשיעור וההבדל בין `count(*)` ל־`count(עמודה)`, גרשיים בהוספה, ו־`distinct`, `min`, `max`, `group by` בקצרה.",
    "ru": "Повторение на таблице mechirot: почему sum и avg нельзя писать в where и их переносят в having, добавление строки с NULL на уроке и разница между count(*) и count(столбец), кавычки при вставке, и коротко distinct, min, max, group by.",
    "en": "A review lesson on the mechirot table: why sum and avg cannot go in where and move to having, inserting a row with NULL in class and the difference between count(*) and count(column), quotes when inserting, and distinct, min, max, group by in short."
  },
  "timeline": [
    {
      "kind": "tip",
      "title": {
        "he": "`sum` לא נכנס ל־`where`: עוברים ל־`having`",
        "ru": "sum нельзя в where: переходим в having",
        "en": "sum does not go in where: use having"
      },
      "text": {
        "he": "בשיעור ניסו לבחור ימים לפי הסכום שלהם עם `where`, וקיבלו שגיאה. הסיבה: `sum` היא פונקציית צבירה. היא מחשבת ערך אחד מהרבה שורות, ו־`SQL` לא יכול להצמיד את התוצאה הזו לכל שורה בנפרד.\nהחוק מהשקף: `having must go with aggregation`. תנאי על פונקציית צבירה (`sum`, `avg`, `count`, `min`, `max`) כותבים ב־`having`, אחרי `group by`. כך גם עם `avg`.",
        "ru": "На уроке пробовали выбрать дни по их сумме через where и получили ошибку. Причина: sum это агрегатная функция. Она считает одно значение из многих строк, и SQL не может приписать этот результат каждой строке отдельно.\nПравило со слайда: having must go with aggregation. Условие на агрегатную функцию (sum, avg, count, min, max) пишем в having, после group by. С avg так же.",
        "en": "In class we tried to pick days by their sum with where, and got an error. The reason: sum is an aggregate function. It computes one value from many rows, and SQL cannot attach that result to each row separately.\nThe rule from the slide: having must go with aggregation. A condition on an aggregate function (sum, avg, count, min, max) goes in having, after group by. Same with avg."
      },
      "math": [
        "select yom, sum(mechiraYomit) from mechirot",
        "where sum(mechiraYomit) > 5000        -- error",
        "group by yom",
        "",
        "select yom, sum(mechiraYomit) from mechirot",
        "group by yom",
        "having sum(mechiraYomit) > 5000       -- days 1 (6600), 4 (5300)"
      ],
      "why": {
        "he": "`where` עובר על השורות לפני שיש קבוצות, ולכן עוד אין סכום לבדוק. `having` רץ אחרי `group by`, כשלכל קבוצה כבר יש סכום.",
        "ru": "where идёт по строкам ещё до групп, поэтому суммы пока нет. having работает после group by, когда у каждой группы уже есть сумма.",
        "en": "where goes over the rows before there are groups, so there is no sum yet to check. having runs after group by, when each group already has its sum."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הוספנו שורה עם `NULL`",
        "ru": "Добавили строку с NULL",
        "en": "We inserted a row with NULL"
      },
      "text": {
        "he": "כדי לראות את ההבדל בין שתי הספירות, הוספנו בשיעור שורות עם `insert`: קודם שורה רגילה, ואחר כך שורה בלי מכירה (`NULL`).\n• `count(*)` סופר את כל השורות, בלי יוצא מן הכלל.\n• `count(mechiraYomit)` סופר רק שורות שבהן יש ערך, ומדלג על `NULL`.\n(נתונים לדוגמה, לא מהשיעור: בשיעור הוסיפו כמה שורות ולכן יצאו מספרים קצת אחרים.)",
        "ru": "Чтобы увидеть разницу между двумя подсчётами, на уроке добавили строки через insert: сначала обычную, потом строку без продажи (NULL).\n• count(*) считает все строки, без исключения.\n• count(mechiraYomit) считает только строки, где есть значение, и пропускает NULL.\n(Пример придуман: на уроке добавили несколько строк, поэтому там числа были немного другие.)",
        "en": "To see the difference between the two counts, in class we added rows with insert: first a normal row, then a row with no sale (NULL).\n• count(*) counts all rows, with no exception.\n• count(mechiraYomit) counts only rows that have a value, and skips NULL.\n(Example data, not from class: in class several rows were added, so the numbers there were a bit different.)"
      },
      "math": [
        "insert into mechirot values ('yael', 'merkaz', '2', 1000)",
        "select count(*), count(mechiraYomit) from mechirot     -- 16, 16",
        "insert into mechirot values ('noa', 'merkaz', '1', NULL)",
        "select count(*), count(mechiraYomit) from mechirot     -- 17, 16"
      ],
      "why": {
        "he": "`NULL` הוא \"אין ערך\", לא אפס. שורה עם `0` נספרת ב־`count(mechiraYomit)`, ושורה עם `NULL` לא. גם `sum`, `avg`, `min`, `max` מדלגים על `NULL`.",
        "ru": "NULL это «нет значения», а не ноль. Строка с 0 считается в count(mechiraYomit), а строка с NULL нет. sum, avg, min, max тоже пропускают NULL.",
        "en": "NULL means \"no value\", not zero. A row with 0 is counted by count(mechiraYomit), a row with NULL is not. sum, avg, min, max also skip NULL."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "גרשיים ב־`insert`",
        "ru": "Кавычки в insert",
        "en": "Quotes in insert"
      },
      "text": {
        "he": "בזמן ההוספה בשיעור הייתה שגיאה: נכתב `zafon` בלי גרשיים. ערך טקסט כותבים בגרשיים: `'zafon'`. מספר כותבים בלי גרשיים: `1000`.\n`NULL` כותבים בלי גרשיים. `'NULL'` בגרשיים הוא סתם טקסט של ארבע אותיות, לא \"אין ערך\".",
        "ru": "Во время вставки на уроке была ошибка: написали zafon без кавычек. Текст пишем в кавычках: 'zafon'. Число без кавычек: 1000.\nNULL пишем без кавычек. 'NULL' в кавычках это просто текст из четырёх букв, а не «нет значения».",
        "en": "While inserting in class there was an error: zafon was written without quotes. A text value goes in quotes: 'zafon'. A number goes without quotes: 1000.\nNULL is written without quotes. 'NULL' in quotes is just four letters of text, not \"no value\"."
      },
      "math": [
        "insert into mechirot values ('yael', 'merkaz', '2', 1000)   -- ok",
        "insert into mechirot values ('yael', zafon, '2', 1000)      -- error: zafon without quotes"
      ],
      "why": {
        "he": "בלי גרשיים `SQL` חושב ש־`zafon` הוא שם של עמודה ומחפש אותה. עם גרשיים הוא יודע שזה ערך.",
        "ru": "Без кавычек SQL думает, что zafon это имя столбца, и ищет его. С кавычками он знает, что это значение.",
        "en": "Without quotes SQL thinks zafon is a column name and looks for it. With quotes it knows it is a value."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "חזרה מהירה: `distinct`, `min`, `max`, `group by`",
        "ru": "Быстрый повтор: distinct, min, max, group by",
        "en": "Quick review: distinct, min, max, group by"
      },
      "text": {
        "he": "• `count(distinct shem)` סופר שמות שונים. בדוגמה בשיעור יצא 2, כי בדקנו שמות, ומוכרת שמופיעה בכמה שורות נספרת פעם אחת.\n• `min` ו־`max` נותנים את הערך הקטן והגדול.\n• `group by` מחלק לקבוצות, וכל פונקציית צבירה מחושבת לכל קבוצה לחוד.\n• `having` בודק את התוצאה של הקבוצה.\nהטבלה כאן היא 15 השורות מ־`3.12`, בלי ההוספות.",
        "ru": "• count(distinct shem) считает разные имена. В примере на уроке вышло 2, потому что проверяли имена, и продавщица, которая есть в нескольких строках, считается один раз.\n• min и max дают самое маленькое и самое большое значение.\n• group by делит на группы, и каждая агрегатная функция считается для каждой группы отдельно.\n• having проверяет результат группы.\nТаблица здесь это 15 строк с 3.12, без добавлений.",
        "en": "• count(distinct shem) counts different names. In the class example it came out 2, because we checked names, and a seller who appears in many rows is counted once.\n• min and max give the smallest and largest value.\n• group by splits into groups, and each aggregate function is computed per group.\n• having checks the group result.\nThe table here is the 15 rows from 3.12, without the inserts."
      },
      "math": [
        "select count(*) from mechirot where mechiraYomit > 1000                -- 7",
        "select count(distinct shem) from mechirot where mechiraYomit > 1000    -- 2",
        "select ezor, min(mechiraYomit), max(mechiraYomit) from mechirot",
        "group by ezor                         -- merkaz 0, 600 | zafon 1000, 4000"
      ],
      "why": {
        "he": "`distinct` מוריד כפילויות לפני הספירה. בלי `distinct` היינו מקבלים את מספר השורות, לא את מספר המוכרות.",
        "ru": "distinct убирает повторы до подсчёта. Без distinct получили бы число строк, а не число продавщиц.",
        "en": "distinct removes duplicates before counting. Without distinct we would get the number of rows, not the number of sellers."
      }
    },
    {
      "kind": "faq",
      "q": {
        "he": "האם `avg` סופר את שורת ה־`NULL` כאפס?",
        "ru": "Считает ли avg строку с NULL как ноль?",
        "en": "Does avg count the NULL row as zero?"
      },
      "a": {
        "he": "לא. `avg` מחשב רק על שורות שיש בהן ערך: סכום חלקי `count(עמודה)`, לא חלקי `count(*)`. אם רוצים ש־`NULL` ייחשב אפס, צריך להכניס `0` במקום `NULL`.",
        "ru": "Нет. avg считает только по строкам со значением: сумма делить на count(столбец), а не на count(*). Если нужно, чтобы NULL считался нулём, надо вставить 0 вместо NULL.",
        "en": "No. avg uses only rows that have a value: the sum divided by count(column), not by count(*). If you want NULL to count as zero, insert 0 instead of NULL."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`where` מול `having`",
        "ru": "where и having",
        "en": "where vs having"
      },
      "text": {
        "he": "תנאי על שורה → `where`. תנאי על `sum`/`avg`/`count` → `having` אחרי `group by`.",
        "ru": "Условие на строку → where. Условие на sum/avg/count → having после group by.",
        "en": "Condition on a row → where. Condition on sum/avg/count → having after group by."
      }
    },
    {
      "title": {
        "he": "שתי ספירות",
        "ru": "Два подсчёта",
        "en": "Two counts"
      },
      "text": {
        "he": "`count(*)` = כל השורות. `count(עמודה)` = בלי `NULL`.",
        "ru": "count(*) = все строки. count(столбец) = без NULL.",
        "en": "count(*) = all rows. count(column) = without NULL."
      }
    },
    {
      "title": {
        "he": "גרשיים",
        "ru": "Кавычки",
        "en": "Quotes"
      },
      "text": {
        "he": "טקסט בגרשיים, מספר ו־`NULL` בלי.",
        "ru": "Текст в кавычках, число и NULL без.",
        "en": "Text in quotes, numbers and NULL without."
      }
    }
  ],
  "tasks": {
    "groups": {
      "class": {
        "he": "מה שהודגש בשיעור",
        "ru": "Что подчеркнули на уроке",
        "en": "What the lesson stressed"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "class",
        "label": {
          "he": "איפה התנאי על הסכום",
          "ru": "Где условие на сумму",
          "en": "Where the sum condition goes"
        },
        "kind": "choice",
        "text": {
          "he": "רוצים את הימים שסכום המכירות בהם גדול מ־5000. איזו שאילתה נכונה?",
          "ru": "Нужны дни, где сумма продаж больше 5000. Какой запрос правильный?",
          "en": "We want the days whose sales total is above 5000. Which query is correct?"
        },
        "options": [
          "select yom, sum(mechiraYomit) from mechirot where sum(mechiraYomit) > 5000 group by yom",
          "select yom, sum(mechiraYomit) from mechirot group by yom having sum(mechiraYomit) > 5000",
          "select yom, sum(mechiraYomit) from mechirot having sum(mechiraYomit) > 5000 group by yom"
        ],
        "example": {
          "he": "ממוצע מעל 1000 לכל מוכרת: `group by shem having avg(mechiraYomit) > 1000`.",
          "ru": "Среднее больше 1000 для каждой продавщицы: group by shem having avg(mechiraYomit) > 1000.",
          "en": "An average above 1000 per seller: group by shem having avg(mechiraYomit) > 1000."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "האם בשלב של `where` כבר יש סכום לכל יום?",
            "ru": "Есть ли на этапе where уже сумма для каждого дня?",
            "en": "At the where stage, is there already a sum for each day?"
          },
          {
            "he": "החוק מהשקף: תנאי על צבירה הולך עם `having`.",
            "ru": "Правило со слайда: условие на агрегат идёт с having.",
            "en": "The rule from the slide: a condition on an aggregate goes with having."
          }
        ],
        "solution": [
          {
            "he": "`where sum(...)` → שגיאה: `sum` היא פונקציית צבירה",
            "ru": "where sum(...) → ошибка: sum агрегатная функция",
            "en": "where sum(...) → error: sum is an aggregate function"
          },
          {
            "he": "`having` אחרי `group by` (ולא לפניו)",
            "ru": "having после group by (а не до)",
            "en": "having after group by (not before it)"
          },
          {
            "he": "תשובה: האפשרות השנייה",
            "ru": "Ответ: второй вариант",
            "en": "Answer: the second option"
          }
        ]
      },
      {
        "id": "t2",
        "group": "class",
        "label": {
          "he": "אילו ימים מעל חמשת אלפים",
          "ru": "Какие дни больше 5000",
          "en": "Which days are above 5000"
        },
        "kind": "text",
        "text": {
          "he": "הטבלה של 15 השורות (בלי הוספות). אילו ימים מחזירה השאילתה? כתבו את המספרים עם רווח.\n```\nselect yom, sum(mechiraYomit) from mechirot\ngroup by yom\nhaving sum(mechiraYomit) > 5000\n```",
          "ru": "Таблица из 15 строк (без добавлений). Какие дни вернёт запрос? Напиши числа через пробел.\n```\nselect yom, sum(mechiraYomit) from mechirot\ngroup by yom\nhaving sum(mechiraYomit) > 5000\n```",
          "en": "The 15-row table (no inserts). Which days does the query return? Write the numbers with a space.\n```\nselect yom, sum(mechiraYomit) from mechirot\ngroup by yom\nhaving sum(mechiraYomit) > 5000\n```"
        },
        "example": {
          "he": "עם `having sum(mechiraYomit) > 6000` יוחזר רק יום 1.",
          "ru": "С having sum(mechiraYomit) > 6000 вернётся только день 1.",
          "en": "With having sum(mechiraYomit) > 6000 only day 1 is returned."
        },
        "answer": {
          "accept": [
            "1 4",
            "1, 4",
            "1,4"
          ]
        },
        "hints": [
          {
            "he": "חשבו סכום לכל יום: `malka` + `liat` + `eden`.",
            "ru": "Посчитай сумму за каждый день: malka + liat + eden.",
            "en": "Compute the sum for each day: malka + liat + eden."
          }
        ],
        "solution": [
          "1: 2000 + 4000 + 600 = 6600",
          "2: 1000 + 2000 + 300 = 3300",
          "3: 1000 + 2000 + 0 = 3000",
          "4: 2000 + 3000 + 300 = 5300",
          "5: 1000 + 2000 + 300 = 3300",
          {
            "he": "מעל 5000: ימים 1 ו־4",
            "ru": "Больше 5000: дни 1 и 4",
            "en": "Above 5000: days 1 and 4"
          },
          {
            "he": "תשובה: `1 4`",
            "ru": "Ответ: 1 4",
            "en": "Answer: 1 4"
          }
        ]
      },
      {
        "id": "t3",
        "group": "class",
        "label": {
          "he": "שתי ספירות אחרי ההוספה",
          "ru": "Два подсчёта после вставки",
          "en": "Two counts after the insert"
        },
        "kind": "text",
        "text": {
          "he": "אחרי ההוספות מהשיעור: לטבלה של 15 השורות נוספו `('yael', 'merkaz', '2', 1000)` ו־`('noa', 'merkaz', '1', NULL)` (נתונים לדוגמה). מה תחזיר השאילתה? כתבו שני מספרים.\n```\nselect count(*), count(mechiraYomit) from mechirot\n```",
          "ru": "После добавлений с урока: к таблице из 15 строк добавили ('yael', 'merkaz', '2', 1000) и ('noa', 'merkaz', '1', NULL) (пример придуман). Что вернёт запрос? Напиши два числа.\n```\nselect count(*), count(mechiraYomit) from mechirot\n```",
          "en": "After the inserts from the lesson: the 15-row table got ('yael', 'merkaz', '2', 1000) and ('noa', 'merkaz', '1', NULL) (example data). What does the query return? Write two numbers.\n```\nselect count(*), count(mechiraYomit) from mechirot\n```"
        },
        "example": {
          "he": "אם מוסיפים לטבלה של 15 רק שורה אחת עם `NULL`: `16 15`.",
          "ru": "Если к 15 строкам добавить только одну строку с NULL: 16 15.",
          "en": "If you add only one NULL row to the 15: 16 15."
        },
        "answer": {
          "accept": [
            "17 16",
            "17, 16",
            "17,16"
          ]
        },
        "hints": [
          {
            "he": "כמה שורות יש עכשיו בסך הכול?",
            "ru": "Сколько всего строк теперь?",
            "en": "How many rows are there now in total?"
          },
          {
            "he": "באיזו שורה אין ערך ב־`mechiraYomit`?",
            "ru": "В какой строке нет значения в mechiraYomit?",
            "en": "Which row has no value in mechiraYomit?"
          }
        ],
        "solution": [
          "count(*) = 15 + 2 = 17",
          {
            "he": "`count(mechiraYomit)`: השורה של `noa` היא `NULL` → `16`",
            "ru": "count(mechiraYomit): у noa NULL → 16",
            "en": "count(mechiraYomit): the noa row is NULL → 16"
          },
          {
            "he": "תשובה: `17 16`",
            "ru": "Ответ: 17 16",
            "en": "Answer: 17 16"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "המינימום באזור מרכז",
          "ru": "Минимум в районе merkaz",
          "en": "The minimum in merkaz"
        },
        "kind": "number",
        "text": {
          "he": "אחרי ההוספות מהשיעור: לטבלה של 15 השורות נוספו `('yael', 'merkaz', '2', 1000)` ו־`('noa', 'merkaz', '1', NULL)` (נתונים לדוגמה). מה תחזיר השאילתה?\n```\nselect min(mechiraYomit) from mechirot\nwhere ezor = 'merkaz'\n```",
          "ru": "После добавлений с урока: к таблице из 15 строк добавили ('yael', 'merkaz', '2', 1000) и ('noa', 'merkaz', '1', NULL) (пример придуман). Что вернёт запрос?\n```\nselect min(mechiraYomit) from mechirot\nwhere ezor = 'merkaz'\n```",
          "en": "After the inserts from the lesson: the 15-row table got ('yael', 'merkaz', '2', 1000) and ('noa', 'merkaz', '1', NULL) (example data). What does the query return?\n```\nselect min(mechiraYomit) from mechirot\nwhere ezor = 'merkaz'\n```"
        },
        "example": {
          "he": "`max(mechiraYomit)` באזור מרכז, אחרי ההוספות, נותן `1000`.",
          "ru": "max(mechiraYomit) в merkaz после добавлений даёт 1000.",
          "en": "max(mechiraYomit) in merkaz after the inserts gives 1000."
        },
        "answer": {
          "value": "0"
        },
        "hints": [
          {
            "he": "`min` מדלג על `NULL`.",
            "ru": "min пропускает NULL.",
            "en": "min skips NULL."
          },
          {
            "he": "מה הערך הכי קטן אצל `eden`?",
            "ru": "Какое самое маленькое значение у eden?",
            "en": "What is the smallest value for eden?"
          }
        ],
        "solution": [
          {
            "he": "שורות מרכז: `600, 300, 0, 300, 300` של `eden`, `1000` של `yael`, `NULL` של `noa`",
            "ru": "Строки merkaz: 600, 300, 0, 300, 300 у eden, 1000 у yael, NULL у noa",
            "en": "merkaz rows: 600, 300, 0, 300, 300 of eden, 1000 of yael, NULL of noa"
          },
          {
            "he": "`NULL` לא משתתף, ו־`0` כן",
            "ru": "NULL не участвует, а 0 участвует",
            "en": "NULL does not take part, 0 does"
          },
          {
            "he": "תשובה: 0",
            "ru": "Ответ: 0",
            "en": "Answer: 0"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "כמה מוכרות במרכז",
          "ru": "Сколько продавщиц в merkaz",
          "en": "How many sellers in merkaz"
        },
        "kind": "number",
        "text": {
          "he": "אחרי ההוספות מהשיעור: לטבלה של 15 השורות נוספו `('yael', 'merkaz', '2', 1000)` ו־`('noa', 'merkaz', '1', NULL)` (נתונים לדוגמה). מה תחזיר השאילתה?\n```\nselect count(distinct shem) from mechirot\nwhere ezor = 'merkaz'\n```",
          "ru": "После добавлений с урока: к таблице из 15 строк добавили ('yael', 'merkaz', '2', 1000) и ('noa', 'merkaz', '1', NULL) (пример придуман). Что вернёт запрос?\n```\nselect count(distinct shem) from mechirot\nwhere ezor = 'merkaz'\n```",
          "en": "After the inserts from the lesson: the 15-row table got ('yael', 'merkaz', '2', 1000) and ('noa', 'merkaz', '1', NULL) (example data). What does the query return?\n```\nselect count(distinct shem) from mechirot\nwhere ezor = 'merkaz'\n```"
        },
        "example": {
          "he": "באזור `zafon` (בלי שינוי): `count(distinct shem)` = 2.",
          "ru": "В районе zafon (без изменений): count(distinct shem) = 2.",
          "en": "In zafon (unchanged): count(distinct shem) = 2."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "`distinct` סופר כל שם פעם אחת.",
            "ru": "distinct считает каждое имя один раз.",
            "en": "distinct counts each name once."
          },
          {
            "he": "גם ל־`noa` יש שם, רק המכירה שלה `NULL`.",
            "ru": "У noa тоже есть имя, только продажа NULL.",
            "en": "noa has a name too; only her sale is NULL."
          }
        ],
        "solution": [
          {
            "he": "שמות במרכז: `eden` (5 שורות), `yael`, `noa`",
            "ru": "Имена в merkaz: eden (5 строк), yael, noa",
            "en": "Names in merkaz: eden (5 rows), yael, noa"
          },
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "a3",
        "level": 2,
        "label": {
          "he": "מעל חמש מאות",
          "ru": "Больше 500",
          "en": "Above 500"
        },
        "kind": "number",
        "text": {
          "he": "אחרי ההוספות מהשיעור: לטבלה של 15 השורות נוספו `('yael', 'merkaz', '2', 1000)` ו־`('noa', 'merkaz', '1', NULL)` (נתונים לדוגמה). מה תחזיר השאילתה?\n```\nselect count(*) from mechirot\nwhere mechiraYomit > 500\n```",
          "ru": "После добавлений с урока: к таблице из 15 строк добавили ('yael', 'merkaz', '2', 1000) и ('noa', 'merkaz', '1', NULL) (пример придуман). Что вернёт запрос?\n```\nselect count(*) from mechirot\nwhere mechiraYomit > 500\n```",
          "en": "After the inserts from the lesson: the 15-row table got ('yael', 'merkaz', '2', 1000) and ('noa', 'merkaz', '1', NULL) (example data). What does the query return?\n```\nselect count(*) from mechirot\nwhere mechiraYomit > 500\n```"
        },
        "example": {
          "he": "`where mechiraYomit > 2000` (אחרי ההוספות) נותן 2: `4000` ו־`3000` של `liat`.",
          "ru": "where mechiraYomit > 2000 (после добавлений) даёт 2: 4000 и 3000 у liat.",
          "en": "where mechiraYomit > 2000 (after the inserts) gives 2: liat's 4000 and 3000."
        },
        "answer": {
          "value": "12"
        },
        "hints": [
          {
            "he": "כל השורות של `malka` ו־`liat` מעל 500.",
            "ru": "Все строки malka и liat больше 500.",
            "en": "All rows of malka and liat are above 500."
          },
          {
            "he": "האם `NULL > 500` נכון?",
            "ru": "Верно ли NULL > 500?",
            "en": "Is NULL > 500 true?"
          }
        ],
        "solution": [
          {
            "he": "`malka` + `liat`: 10 שורות",
            "ru": "malka + liat: 10 строк",
            "en": "malka + liat: 10 rows"
          },
          {
            "he": "`eden`: רק `600` → 1",
            "ru": "eden: только 600 → 1",
            "en": "eden: only 600 → 1"
          },
          {
            "he": "`yael`: `1000` → 1. `noa`: `NULL` לא עובר את התנאי",
            "ru": "yael: 1000 → 1. noa: NULL не проходит условие",
            "en": "yael: 1000 → 1. noa: NULL does not pass the condition"
          },
          "10 + 1 + 1 = 12",
          {
            "he": "תשובה: 12",
            "ru": "Ответ: 12",
            "en": "Answer: 12"
          }
        ]
      },
      {
        "id": "a4",
        "level": 3,
        "label": {
          "he": "טקסט או אין ערך",
          "ru": "Текст или нет значения",
          "en": "Text or no value"
        },
        "kind": "choice",
        "text": {
          "he": "כתבו `insert into mechirot values ('NULL', 'merkaz', '3', 200)` (עם גרשיים סביב `NULL`). מה יש עכשיו בעמודה `shem` בשורה החדשה?",
          "ru": "Написали insert into mechirot values ('NULL', 'merkaz', '3', 200) (с кавычками вокруг NULL). Что теперь в столбце shem новой строки?",
          "en": "Someone wrote insert into mechirot values ('NULL', 'merkaz', '3', 200) (with quotes around NULL). What is now in the shem column of the new row?"
        },
        "options": [
          {
            "he": "אין ערך (`NULL` אמיתי)",
            "ru": "Нет значения (настоящий NULL)",
            "en": "No value (a real NULL)"
          },
          {
            "he": "הטקסט `NULL`, ארבע אותיות",
            "ru": "Текст NULL, четыре буквы",
            "en": "The text NULL, four letters"
          },
          {
            "he": "שגיאה, השורה לא נוספת",
            "ru": "Ошибка, строка не добавится",
            "en": "An error; the row is not added"
          }
        ],
        "example": {
          "he": "`'1000'` בגרשיים הוא טקסט, ו־`1000` בלי גרשיים הוא מספר.",
          "ru": "'1000' в кавычках это текст, а 1000 без кавычек число.",
          "en": "'1000' in quotes is text, and 1000 without quotes is a number."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "מה עושים הגרשיים לכל ערך?",
            "ru": "Что кавычки делают с любым значением?",
            "en": "What do quotes do to any value?"
          }
        ],
        "solution": [
          {
            "he": "בגרשיים = טקסט",
            "ru": "В кавычках = текст",
            "en": "In quotes = text"
          },
          {
            "he": "`count(shem)` יספור את השורה הזו",
            "ru": "count(shem) посчитает эту строку",
            "en": "count(shem) will count this row"
          },
          {
            "he": "תשובה: הטקסט `NULL`, ארבע אותיות",
            "ru": "Ответ: текст NULL, четыре буквы",
            "en": "Answer: the text NULL, four letters"
          }
        ]
      }
    ]
  }
};
