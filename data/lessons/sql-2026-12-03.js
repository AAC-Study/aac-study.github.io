/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every number here was checked by running the queries in SQLite on the same data (AVG of an int column is truncated as SQL Server does). */
window.LESSONS = window.LESSONS || {};
window.LESSONS["sql-2026-12-03"] = {
  "id": "sql-2026-12-03",
  "subject": "sql",
  "date": "2026-12-03",
  "title": {
    "he": "פונקציות צבירה: `sum`, `avg`, `max`, `min`, `count`, `group by` ו־`having`",
    "ru": "Агрегатные функции: sum, avg, max, min, count, group by и having",
    "en": "Aggregate functions: sum, avg, max, min, count, group by and having"
  },
  "summary": {
    "he": "טבלת המכירות `mechirot`: סכום, ממוצע, מקסימום ומינימום על כל הטבלה, על חלק מהשורות עם `where`, לפי קבוצות עם `group by`, תנאי על תוצאה עם `having`, וספירה עם `count`. ותרגיל הסיכום.",
    "ru": "Таблица продаж mechirot: сумма, среднее, максимум и минимум по всей таблице, по части строк через where, по группам через group by, условие на результат через having и подсчёт через count. И итоговое упражнение.",
    "en": "The sales table mechirot: sum, average, maximum and minimum over the whole table, over some rows with where, by groups with group by, a condition on the result with having, and counting with count. And the summary exercise."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "טבלת המכירות",
        "ru": "Таблица продаж",
        "en": "The sales table"
      },
      "text": {
        "he": "שלוש מוכרות (`malka`, `liat`, `eden`), שני אזורים (`zafon`, `merkaz`), חמישה ימים, ומכירה יומית `mechiraYomit`. `siduri` הוא מספר סידורי שנוצר לבד (`identity`).",
        "ru": "Три продавщицы (malka, liat, eden), два района (zafon, merkaz), пять дней и дневная продажа mechiraYomit. siduri это порядковый номер, который создаётся сам (identity).",
        "en": "Three sellers (malka, liat, eden), two areas (zafon, merkaz), five days, and a daily sale mechiraYomit. siduri is a serial number created automatically (identity)."
      },
      "math": [
        "create table mechirot",
        "(",
        "siduri int primary key identity(1,1),",
        "shem nvarchar(50),",
        "ezor nvarchar(50),",
        "yom nvarchar(50),",
        "mechiraYomit int",
        ")",
        "insert into mechirot values",
        "('malka', 'zafon', '1', 2000), ('malka', 'zafon', '2', 1000), ('malka', 'zafon', '3', 1000),",
        "('malka', 'zafon', '4', 2000), ('malka', 'zafon', '5', 1000),",
        "('liat', 'zafon', '1', 4000), ('liat', 'zafon', '2', 2000), ('liat', 'zafon', '3', 2000),",
        "('liat', 'zafon', '4', 3000), ('liat', 'zafon', '5', 2000),",
        "('eden', 'merkaz', '1', 600), ('eden', 'merkaz', '2', 300), ('eden', 'merkaz', '3', 0),",
        "('eden', 'merkaz', '4', 300), ('eden', 'merkaz', '5', 300)"
      ],
      "why": {
        "he": "פונקציות צבירה עובדות על הרבה שורות ומחזירות מספר אחד. `sum` ו־`avg` רק על עמודות של מספרים (`int`).",
        "ru": "Агрегатные функции работают со многими строками и возвращают одно число. sum и avg только на числовых столбцах (int).",
        "en": "Aggregate functions work on many rows and return one number. sum and avg only on number columns (int)."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "חלק 1: על כל הטבלה",
        "ru": "Часть 1: по всей таблице",
        "en": "Part 1: over the whole table"
      },
      "text": {
        "he": "`sum` סכום, `avg` ממוצע, `max` הכי גדול, `min` הכי קטן. `as \"...\"` נותן שם לעמודה של התוצאה.\nסכום כל המכירות: `21500`. מקסימום: `4000`. מינימום: `0`.",
        "ru": "sum сумма, avg среднее, max самое большое, min самое маленькое. as \"...\" даёт имя столбцу результата.\nСумма всех продаж: 21500. Максимум: 4000. Минимум: 0.",
        "en": "sum is the total, avg the average, max the largest, min the smallest. as \"...\" names the result column.\nThe sum of all sales: 21500. Maximum: 4000. Minimum: 0."
      },
      "math": [
        "select sum(mechiraYomit) as \"Sikum Asakim\" from mechirot     -- 21500",
        "select avg(mechiraYomit) as \"Memutsa Yomi\" from mechirot     -- 1433",
        "select max(mechiraYomit) as \"Maximum BeYom\" from mechirot    -- 4000",
        "select min(mechiraYomit) as \"Minimum BeYom\" from mechirot    -- 0"
      ],
      "why": {
        "he": "`avg` על עמודה `int` ב־`SQL Server` מחזיר מספר שלם: `21500 / 15` נותן `1433` (בלי `.33`). בלי `as` העמודה בתוצאה בלי שם.",
        "ru": "avg на столбце int в SQL Server возвращает целое: 21500 / 15 даёт 1433 (без .33). Без as у столбца в результате нет имени.",
        "en": "avg on an int column in SQL Server returns a whole number: 21500 / 15 gives 1433 (no .33). Without as the result column has no name."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "חלק 2: על חלק מהשורות עם `where`",
        "ru": "Часть 2: по части строк через where",
        "en": "Part 2: over some rows with where"
      },
      "text": {
        "he": "`where` בוחר שורות לפני החישוב. ממוצע של `eden`: `300`. מקסימום של `eden`: `600`. סכום של יום `3`: `3000`.",
        "ru": "where выбирает строки до подсчёта. Среднее у eden: 300. Максимум у eden: 600. Сумма за день 3: 3000.",
        "en": "where picks rows before the calculation. The average of eden: 300. The max of eden: 600. The sum of day 3: 3000."
      },
      "math": [
        "select avg(mechiraYomit) as MechirotEdenAvg from mechirot",
        "where shem = 'eden'                 -- 300",
        "",
        "select sum(mechiraYomit) as MichirotShlishiSum from mechirot",
        "where yom = '3'                     -- 1000 + 2000 + 0 = 3000"
      ],
      "why": {
        "he": "קודם `where` משאיר רק את השורות שמתאימות, ורק עליהן `avg` או `sum` עובדים.",
        "ru": "Сначала where оставляет только подходящие строки, и только по ним работают avg или sum.",
        "en": "First where keeps only the matching rows, and avg or sum work only on them."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "חלק 3: `group by`, חישוב לכל קבוצה",
        "ru": "Часть 3: group by, подсчёт для каждой группы",
        "en": "Part 3: group by, a result for each group"
      },
      "text": {
        "he": "`group by yom` מחלק את השורות לקבוצות לפי יום, ומחשב לכל קבוצה בנפרד. כדי לראות לאיזה יום כל סכום, כותבים גם `yom` ב־`select`.\nסכומים: יום 1 `6600`, יום 2 `3300`, יום 3 `3000`, יום 4 `5300`, יום 5 `3300`.",
        "ru": "group by yom делит строки на группы по дню и считает для каждой группы отдельно. Чтобы видеть, какому дню какая сумма, пишем yom и в select.\nСуммы: день 1 6600, день 2 3300, день 3 3000, день 4 5300, день 5 3300.",
        "en": "group by yom splits rows into groups by day and computes each group separately. To see which day each sum belongs to, also write yom in the select.\nSums: day 1 6600, day 2 3300, day 3 3000, day 4 5300, day 5 3300."
      },
      "math": [
        "select yom, sum(mechiraYomit) as SumMechirotByDay from mechirot",
        "group by yom",
        "",
        "select ezor, avg(mechiraYomit) as AvgMechirotByEzor from mechirot",
        "group by ezor               -- zafon 2000, merkaz 300"
      ],
      "why": {
        "he": "ב־`select` עם `group by` מותר רק את העמודה של הקבוצה ופונקציות צבירה. `select yom, ezor, sum(...) ... group by yom` נותן שגיאה: לאותו יום יש כמה אזורים, ו־`SQL` לא יודע איזה להראות.",
        "ru": "В select с group by можно только столбец группы и агрегатные функции. select yom, ezor, sum(...) ... group by yom даёт ошибку: у одного дня несколько районов, и SQL не знает, какой показать.",
        "en": "With group by, the select may hold only the group column and aggregate functions. select yom, ezor, sum(...) ... group by yom is an error: one day has several areas, and SQL does not know which to show."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "חלק 4–5: `where` לפני, `having` אחרי",
        "ru": "Части 4–5: where до, having после",
        "en": "Parts 4–5: where before, having after"
      },
      "text": {
        "he": "`where` בא לפני `group by` ובוחר שורות. `having` בא אחרי `group by` ובודק את התוצאה של הקבוצה.\n`where sum(...) < 3500` נותן שגיאה: בזמן ה־`where` עוד אין סכום. לכן: `having sum(mechiraYomit) < 3500` → ימים `2`, `3`, `5`.",
        "ru": "where стоит до group by и выбирает строки. having стоит после group by и проверяет результат группы.\nwhere sum(...) < 3500 даёт ошибку: во время where суммы ещё нет. Поэтому: having sum(mechiraYomit) < 3500 → дни 2, 3, 5.",
        "en": "where comes before group by and picks rows. having comes after group by and checks the group result.\nwhere sum(...) < 3500 is an error: at where time there is no sum yet. So: having sum(mechiraYomit) < 3500 → days 2, 3, 5."
      },
      "math": [
        "select yom, sum(mechiraYomit) as sikumyomi from mechirot",
        "where ezor = 'zafon'",
        "group by yom",
        "",
        "select yom, sum(mechiraYomit) as SikumYomiNamuch from mechirot",
        "group by yom",
        "having sum(mechiraYomit) < 3500     -- 2, 3, 5"
      ],
      "why": {
        "he": "הסדר בשאילתה: `select` → `from` → `where` → `group by` → `having` → `order by`. כך גם הסדר שבו `SQL` חושב (חוץ מ־`select`).",
        "ru": "Порядок в запросе: select → from → where → group by → having → order by. И SQL считает в этом же порядке (кроме select).",
        "en": "The order in a query: select → from → where → group by → having → order by. SQL also computes in this order (except select)."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "חלק 6: `count`",
        "ru": "Часть 6: count",
        "en": "Part 6: count"
      },
      "text": {
        "he": "`count(*)` סופר את כל השורות, גם עם `NULL`. `count(עמודה)` סופר רק שורות שבהן העמודה לא `NULL`. `count(distinct shem)` סופר שמות שונים.\nשורות עם מכירה מעל `1000`: `7`. מוכרות שונות ביניהן: `2`.",
        "ru": "count(*) считает все строки, и с NULL. count(столбец) считает только строки, где столбец не NULL. count(distinct shem) считает разные имена.\nСтрок с продажей больше 1000: 7. Разных продавщиц среди них: 2.",
        "en": "count(*) counts all rows, including NULL. count(column) counts only rows where the column is not NULL. count(distinct shem) counts different names.\nRows with a sale above 1000: 7. Different sellers among them: 2."
      },
      "math": [
        "select count(*) as NumberOfReshumot from mechirot          -- 15",
        "select count(*) from mechirot where ezor = 'zafon'          -- 10",
        "select count(*) as Alufim from mechirot where mechiraYomit > 1000    -- 7",
        "select count(distinct shem) from mechirot where mechiraYomit > 1000  -- 2"
      ],
      "why": {
        "he": "`count` עובד על כל עמודה, גם טקסט. ההבדל בין `count(*)` ל־`count(mechiraYomit)` מראה כמה ערכים חסרים.",
        "ru": "count работает с любым столбцом, и с текстом. Разница между count(*) и count(mechiraYomit) показывает, сколько значений не хватает.",
        "en": "count works on any column, text too. The difference between count(*) and count(mechiraYomit) shows how many values are missing."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "תרגיל הסיכום",
        "ru": "Итоговое упражнение",
        "en": "The summary exercise"
      },
      "text": {
        "he": "חלק א: 1) להוסיף שורה `noa`, `merkaz`, יום `1`, מכירה `NULL`. 2) בשאילתה אחת: סכום, מקסימום ומינימום, עם שמות. 3) ממוצע רק של `zafon`. 4) לכל מוכרת סכום שבועי, מהגדול לקטן. 5) `count(*)` מול `count(mechiraYomit)`.\nחלק ב: 1) לכל יום סכום רק של `zafon`, ורק ימים מעל `3000`. 2) מוכרות עם ממוצע מעל `500`, בלי ימים של `0`. 3) לכל אזור `count(*)` ו־`count(distinct shem)`. 4) למצוא שתי טעויות בשאילתה של סטודנט.",
        "ru": "Часть א: 1) добавить строку noa, merkaz, день 1, продажа NULL. 2) одним запросом: сумма, максимум и минимум с именами. 3) среднее только по zafon. 4) у каждой продавщицы сумма за неделю, от большей к меньшей. 5) count(*) против count(mechiraYomit).\nЧасть ב: 1) для каждого дня сумма только по zafon и только дни больше 3000. 2) продавщицы со средним больше 500 без дней с 0. 3) для каждого района count(*) и count(distinct shem). 4) найти две ошибки в запросе студента.",
        "en": "Part א: 1) add a row noa, merkaz, day 1, sale NULL. 2) in one query: sum, max and min, with names. 3) the average for zafon only. 4) each seller weekly sum, largest first. 5) count(*) vs count(mechiraYomit).\nPart ב: 1) for each day the zafon sum only, and only days above 3000. 2) sellers with an average above 500, without days of 0. 3) for each area count(*) and count(distinct shem). 4) find two mistakes in a student query."
      },
      "math": [
        "select yom, sum(mechiraYomit) as Sikum",
        "from mechirot",
        "group by yom",
        "having sum(mechiraYomit) < 4000"
      ],
      "why": {
        "he": "השאילתה של הסטודנט: `select yom, shem, sum(...) ... where sum(...) < 4000 group by yom`. טעות 1: `shem` ב־`select` בלי `group by` עליו. טעות 2: `sum` בתוך `where` במקום `having`.",
        "ru": "Запрос студента: select yom, shem, sum(...) ... where sum(...) < 4000 group by yom. Ошибка 1: shem в select без group by по нему. Ошибка 2: sum внутри where вместо having.",
        "en": "The student query: select yom, shem, sum(...) ... where sum(...) < 4000 group by yom. Mistake 1: shem in the select without a group by on it. Mistake 2: sum inside where instead of having."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "צבירה",
        "ru": "Агрегация",
        "en": "Aggregation"
      },
      "text": {
        "he": "`sum`, `avg`, `max`, `min`, `count`: הרבה שורות → מספר אחד.",
        "ru": "sum, avg, max, min, count: много строк → одно число.",
        "en": "sum, avg, max, min, count: many rows → one number."
      }
    },
    {
      "title": {
        "he": "`group by`",
        "ru": "group by",
        "en": "group by"
      },
      "text": {
        "he": "מספר אחד לכל קבוצה. ב־`select` רק עמודת הקבוצה.",
        "ru": "Одно число на группу. В select только столбец группы.",
        "en": "One number per group. Only the group column in the select."
      }
    },
    {
      "title": {
        "he": "`where` / `having`",
        "ru": "where / having",
        "en": "where / having"
      },
      "text": {
        "he": "`where` על שורות לפני. `having` על תוצאה אחרי.",
        "ru": "where по строкам до. having по результату после.",
        "en": "where on rows before. having on results after."
      }
    },
    {
      "title": {
        "he": "`count`",
        "ru": "count",
        "en": "count"
      },
      "text": {
        "he": "`count(*)` כולל `NULL`. `count(col)` בלי.",
        "ru": "count(*) с NULL. count(col) без.",
        "en": "count(*) includes NULL. count(col) does not."
      }
    }
  ],
  "tasks": {
    "groups": {
      "les": {
        "he": "מהשיעור",
        "ru": "С урока",
        "en": "From class"
      },
      "hw": {
        "he": "תרגיל הסיכום",
        "ru": "Итоговое упражнение",
        "en": "Summary exercise"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "les",
        "label": {
          "he": "סכום הכול",
          "ru": "Сумма всего",
          "en": "Total sum"
        },
        "kind": "number",
        "text": {
          "he": "מה מחזיר `select sum(mechiraYomit) from mechirot`?",
          "ru": "Что вернёт select sum(mechiraYomit) from mechirot?",
          "en": "What does select sum(mechiraYomit) from mechirot return?"
        },
        "example": {
          "he": "רק `zafon`: `7000 + 13000 = 20000`.",
          "ru": "Только zafon: 7000 + 13000 = 20000.",
          "en": "zafon only: 7000 + 13000 = 20000."
        },
        "answer": {
          "value": "21500"
        },
        "hints": [
          {
            "he": "חברו לכל מוכרת לבד, ואז ביחד.",
            "ru": "Сложи у каждой продавщицы отдельно, потом вместе.",
            "en": "Add each seller separately, then together."
          }
        ],
        "solution": [
          "malka: 2000 + 1000 + 1000 + 2000 + 1000 = 7000",
          "liat: 4000 + 2000 + 2000 + 3000 + 2000 = 13000",
          "eden: 600 + 300 + 0 + 300 + 300 = 1500",
          "7000 + 13000 + 1500 = 21500",
          {
            "he": "תשובה: 21500",
            "ru": "Ответ: 21500",
            "en": "Answer: 21500"
          }
        ]
      },
      {
        "id": "t2",
        "group": "les",
        "label": {
          "he": "יום 3",
          "ru": "День 3",
          "en": "Day 3"
        },
        "kind": "number",
        "text": {
          "he": "מה מחזיר `select sum(mechiraYomit) from mechirot where yom = '3'`?",
          "ru": "Что вернёт select sum(mechiraYomit) from mechirot where yom = '3'?",
          "en": "What does select sum(mechiraYomit) from mechirot where yom = '3' return?"
        },
        "example": {
          "he": "יום 1: `2000 + 4000 + 600 = 6600`.",
          "ru": "День 1: 2000 + 4000 + 600 = 6600.",
          "en": "Day 1: 2000 + 4000 + 600 = 6600."
        },
        "answer": {
          "value": "3000"
        },
        "hints": [
          {
            "he": "שלוש שורות של יום 3.",
            "ru": "Три строки за день 3.",
            "en": "Three rows for day 3."
          }
        ],
        "solution": [
          "malka 1000, liat 2000, eden 0",
          "1000 + 2000 + 0 = 3000",
          {
            "he": "תשובה: 3000",
            "ru": "Ответ: 3000",
            "en": "Answer: 3000"
          }
        ]
      },
      {
        "id": "t3",
        "group": "les",
        "label": {
          "he": "ממוצע לפי אזור",
          "ru": "Среднее по району",
          "en": "Average by area"
        },
        "kind": "number",
        "text": {
          "he": "ב־`select ezor, avg(mechiraYomit) from mechirot group by ezor`, מה הממוצע של `zafon`?",
          "ru": "В select ezor, avg(mechiraYomit) from mechirot group by ezor какое среднее у zafon?",
          "en": "In select ezor, avg(mechiraYomit) from mechirot group by ezor, what is the average for zafon?"
        },
        "example": {
          "he": "`merkaz`: `1500 / 5 = 300`.",
          "ru": "merkaz: 1500 / 5 = 300.",
          "en": "merkaz: 1500 / 5 = 300."
        },
        "answer": {
          "value": "2000"
        },
        "hints": [
          {
            "he": "ב־`zafon` יש 10 שורות (`malka` ו־`liat`).",
            "ru": "В zafon 10 строк (malka и liat).",
            "en": "zafon has 10 rows (malka and liat)."
          }
        ],
        "solution": [
          "7000 + 13000 = 20000",
          "20000 / 10 = 2000",
          {
            "he": "תשובה: 2000",
            "ru": "Ответ: 2000",
            "en": "Answer: 2000"
          }
        ]
      },
      {
        "id": "t4",
        "group": "les",
        "label": {
          "he": "תנאי על קבוצה",
          "ru": "Условие на группу",
          "en": "A group condition"
        },
        "kind": "number",
        "text": {
          "he": "כמה ימים תחזיר השאילתה?\n```\nselect yom, sum(mechiraYomit) from mechirot\ngroup by yom\nhaving sum(mechiraYomit) < 3500\n```",
          "ru": "Сколько дней вернёт запрос?\n```\nselect yom, sum(mechiraYomit) from mechirot\ngroup by yom\nhaving sum(mechiraYomit) < 3500\n```",
          "en": "How many days does the query return?\n```\nselect yom, sum(mechiraYomit) from mechirot\ngroup by yom\nhaving sum(mechiraYomit) < 3500\n```"
        },
        "example": {
          "he": "עם `> 5000`: ימים 1 ו־4, כלומר 2.",
          "ru": "С > 5000: дни 1 и 4, то есть 2.",
          "en": "With > 5000: days 1 and 4, so 2."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "סכומי הימים: `6600`, `3300`, `3000`, `5300`, `3300`.",
            "ru": "Суммы дней: 6600, 3300, 3000, 5300, 3300.",
            "en": "Day sums: 6600, 3300, 3000, 5300, 3300."
          }
        ],
        "solution": [
          "3300 ✅, 3000 ✅, 3300 ✅",
          "6600 ❌, 5300 ❌",
          {
            "he": "תשובה: 3 (ימים 2, 3, 5)",
            "ru": "Ответ: 3 (дни 2, 3, 5)",
            "en": "Answer: 3 (days 2, 3, 5)"
          }
        ]
      },
      {
        "id": "t5",
        "group": "les",
        "label": {
          "he": "ספירה עם תנאי",
          "ru": "Подсчёт с условием",
          "en": "Counting with a condition"
        },
        "kind": "number",
        "text": {
          "he": "מה מחזיר `select count(*) from mechirot where mechiraYomit > 1000`?",
          "ru": "Что вернёт select count(*) from mechirot where mechiraYomit > 1000?",
          "en": "What does select count(*) from mechirot where mechiraYomit > 1000 return?"
        },
        "example": {
          "he": "`>= 1000` נותן `10`: נוספים שלושת ה־`1000` של `malka`.",
          "ru": ">= 1000 даёт 10: добавляются три 1000 у malka.",
          "en": ">= 1000 gives 10: malka three 1000s are added."
        },
        "answer": {
          "value": "7"
        },
        "hints": [
          {
            "he": "`1000` עצמו לא גדול מ־`1000`.",
            "ru": "Само 1000 не больше 1000.",
            "en": "1000 itself is not greater than 1000."
          }
        ],
        "solution": [
          "malka: 2000, 2000  →  2",
          "liat: 4000, 2000, 2000, 3000, 2000  →  5",
          "eden: 0",
          "2 + 5 = 7",
          {
            "he": "תשובה: 7",
            "ru": "Ответ: 7",
            "en": "Answer: 7"
          }
        ]
      },
      {
        "id": "h1",
        "group": "hw",
        "label": {
          "he": "א5: שתי ספירות",
          "ru": "א5: два подсчёта",
          "en": "א5: two counts"
        },
        "kind": "text",
        "text": {
          "he": "אחרי שהוסיפו את השורה של `noa` עם `NULL`, מה מחזיר `select count(*), count(mechiraYomit) from mechirot`? כתבו שני מספרים.",
          "ru": "После добавления строки noa с NULL что вернёт select count(*), count(mechiraYomit) from mechirot? Напиши два числа.",
          "en": "After adding the noa row with NULL, what does select count(*), count(mechiraYomit) from mechirot return? Write two numbers."
        },
        "example": {
          "he": "עם שתי שורות `NULL`: `17 15`.",
          "ru": "С двумя строками NULL: 17 15.",
          "en": "With two NULL rows: 17 15."
        },
        "answer": {
          "accept": [
            "16 15",
            "16, 15",
            "16,15"
          ]
        },
        "hints": [
          {
            "he": "`count(עמודה)` לא סופר `NULL`.",
            "ru": "count(столбец) не считает NULL.",
            "en": "count(column) does not count NULL."
          }
        ],
        "solution": [
          "count(*) = 15 + 1 = 16",
          {
            "he": "`count(mechiraYomit)`: השורה של `noa` היא `NULL` → `15`",
            "ru": "count(mechiraYomit): у noa NULL → 15",
            "en": "count(mechiraYomit): noa row is NULL → 15"
          },
          {
            "he": "תשובה: `16 15`",
            "ru": "Ответ: 16 15",
            "en": "Answer: 16 15"
          }
        ]
      },
      {
        "id": "h2",
        "group": "hw",
        "label": {
          "he": "ב1: ימי הצפון",
          "ru": "ב1: дни севера",
          "en": "ב1: zafon days"
        },
        "kind": "text",
        "text": {
          "he": "כתבו את הימים שתחזיר השאילתה, מופרדים ברווח:\n```\nselect yom, sum(mechiraYomit) from mechirot\nwhere ezor = 'zafon'\ngroup by yom\nhaving sum(mechiraYomit) > 3000\n```",
          "ru": "Напиши дни, которые вернёт запрос, через пробел:\n```\nselect yom, sum(mechiraYomit) from mechirot\nwhere ezor = 'zafon'\ngroup by yom\nhaving sum(mechiraYomit) > 3000\n```",
          "en": "Write the days the query returns, separated by spaces:\n```\nselect yom, sum(mechiraYomit) from mechirot\nwhere ezor = 'zafon'\ngroup by yom\nhaving sum(mechiraYomit) > 3000\n```"
        },
        "example": {
          "he": "עם `>= 3000` כל חמשת הימים עוברים.",
          "ru": "С >= 3000 проходят все пять дней.",
          "en": "With >= 3000 all five days pass."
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
            "he": "`where` מוריד את `eden`. אחר כך סכום לכל יום של `malka` ו־`liat`.",
            "ru": "where убирает eden. Потом сумма за каждый день у malka и liat.",
            "en": "where removes eden. Then the sum per day of malka and liat."
          }
        ],
        "solution": [
          "1: 2000 + 4000 = 6000 ✅",
          "2: 1000 + 2000 = 3000 ❌",
          "3: 1000 + 2000 = 3000 ❌",
          "4: 2000 + 3000 = 5000 ✅",
          "5: 1000 + 2000 = 3000 ❌",
          {
            "he": "תשובה: `1 4`",
            "ru": "Ответ: 1 4",
            "en": "Answer: 1 4"
          }
        ]
      },
      {
        "id": "h3",
        "group": "hw",
        "label": {
          "he": "ב2: ממוצע בלי אפסים",
          "ru": "ב2: среднее без нулей",
          "en": "ב2: average without zeros"
        },
        "kind": "number",
        "text": {
          "he": "ל־`eden`, מה הממוצע אם קודם מורידים את הימים עם `0`? (`where mechiraYomit <> 0`)",
          "ru": "Какое среднее у eden, если сначала убрать дни с 0? (where mechiraYomit <> 0)",
          "en": "For eden, what is the average if days with 0 are removed first? (where mechiraYomit <> 0)"
        },
        "example": {
          "he": "עם ה־`0`: `1500 / 5 = 300`.",
          "ru": "С нулём: 1500 / 5 = 300.",
          "en": "With the 0: 1500 / 5 = 300."
        },
        "answer": {
          "value": "375"
        },
        "hints": [
          {
            "he": "נשארים 4 ימים.",
            "ru": "Остаётся 4 дня.",
            "en": "4 days remain."
          }
        ],
        "solution": [
          "600 + 300 + 300 + 300 = 1500",
          "1500 / 4 = 375",
          {
            "he": "תשובה: 375 (עדיין לא מעל 500)",
            "ru": "Ответ: 375 (всё равно не больше 500)",
            "en": "Answer: 375 (still not above 500)"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "מי ראשונה",
          "ru": "Кто первая",
          "en": "Who is first"
        },
        "kind": "text",
        "text": {
          "he": "`select shem, sum(mechiraYomit) as s from mechirot group by shem order by s desc`. מי בשורה הראשונה?",
          "ru": "select shem, sum(mechiraYomit) as s from mechirot group by shem order by s desc. Кто в первой строке?",
          "en": "select shem, sum(mechiraYomit) as s from mechirot group by shem order by s desc. Who is on the first row?"
        },
        "example": {
          "he": "עם `asc` הראשונה `eden`.",
          "ru": "С asc первая eden.",
          "en": "With asc the first is eden."
        },
        "answer": {
          "accept": [
            "liat"
          ]
        },
        "hints": [
          {
            "he": "`desc` = מהגדול לקטן.",
            "ru": "desc = от большего к меньшему.",
            "en": "desc = largest first."
          }
        ],
        "solution": [
          "liat 13000, malka 7000, eden 1500",
          {
            "he": "תשובה: `liat`",
            "ru": "Ответ: liat",
            "en": "Answer: liat"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "מוכרות שונות",
          "ru": "Разные продавщицы",
          "en": "Different sellers"
        },
        "kind": "number",
        "text": {
          "he": "מה מחזיר `select count(distinct shem) from mechirot where mechiraYomit > 1000`?",
          "ru": "Что вернёт select count(distinct shem) from mechirot where mechiraYomit > 1000?",
          "en": "What does select count(distinct shem) from mechirot where mechiraYomit > 1000 return?"
        },
        "example": {
          "he": "בלי `distinct`: `7`.",
          "ru": "Без distinct: 7.",
          "en": "Without distinct: 7."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "אילו שמות מופיעים ב־7 השורות?",
            "ru": "Какие имена есть в этих 7 строках?",
            "en": "Which names appear in those 7 rows?"
          }
        ],
        "solution": [
          "malka, liat",
          {
            "he": "תשובה: 2",
            "ru": "Ответ: 2",
            "en": "Answer: 2"
          }
        ]
      }
    ]
  }
};
