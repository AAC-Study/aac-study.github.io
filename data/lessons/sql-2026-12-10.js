/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every row count here was checked by running the queries in SQLite on the same data (the doctors table is made up and marked so). */
window.LESSONS = window.LESSONS || {};
window.LESSONS["sql-2026-12-10"] = {
  "id": "sql-2026-12-10",
  "subject": "sql",
  "date": "2026-12-10",
  "title": {
    "he": "חיבור טבלאות: `INNER JOIN` ו־`LEFT JOIN`",
    "ru": "Связь таблиц: INNER JOIN и LEFT JOIN",
    "en": "Joining tables: INNER JOIN and LEFT JOIN"
  },
  "summary": {
    "he": "מטופלים ותרופות: איך מחברים שתי טבלאות לפי עמודה משותפת (`tz`), `INNER JOIN` מול `LEFT JOIN`, שמות קצרים לטבלאות, ושלוש טבלאות: מטופלים, תרופות ורופאים.",
    "ru": "Пациенты и лекарства: как связать две таблицы по общему столбцу (tz), INNER JOIN и LEFT JOIN, короткие имена таблиц и три таблицы: пациенты, лекарства и врачи.",
    "en": "Patients and medicines: how to join two tables by a shared column (tz), INNER JOIN vs LEFT JOIN, short table names, and three tables: patients, medicines and doctors."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "שתי טבלאות עם עמודה משותפת",
        "ru": "Две таблицы с общим столбцом",
        "en": "Two tables with a shared column"
      },
      "text": {
        "he": "בשיעור: טבלת מטופלים `metuplim` (ת\"ז, שם, גיל, מספר רופא) וטבלת תרופות `trufot2` (ת\"ז, שם תרופה, שנת ייצור). העמודה `tz` נמצאת בשתיהן, ודרכה יודעים איזו תרופה של איזה מטופל.\nשימו לב לנתונים: ת\"ז `1002` מופיעה פעמיים במטופלים, ויש ת\"ז שקיימות רק בטבלה אחת (`9006`, `1007` במטופלים, `2004`, `1006`, `1089` בתרופות).",
        "ru": "На уроке: таблица пациентов metuplim (тз, имя, возраст, номер врача) и таблица лекарств trufot2 (тз, название лекарства, год выпуска). Столбец tz есть в обеих, и по нему понятно, чьё лекарство.\nОбрати внимание на данные: тз 1002 встречается у пациентов два раза, и есть тз, которые есть только в одной таблице (9006, 1007 у пациентов, 2004, 1006, 1089 у лекарств).",
        "en": "In class: a patients table metuplim (ID, name, age, doctor number) and a medicines table trufot2 (ID, medicine name, production year). The tz column is in both, and through it we know whose medicine it is.\nNote the data: ID 1002 appears twice among patients, and some IDs exist in only one table (9006, 1007 in patients, 2004, 1006, 1089 in medicines)."
      },
      "math": [
        "create table metuplim (tz int, shem varchar(20), gil int, mispar_rofe int);",
        "create table trufot2 (tz int, shem_trufa varchar(30), shnat_yitzur int);",
        "",
        "insert into metuplim values",
        "(1001, 'Dani', 54, 5001), (1002, 'Yossi', 65, 5002), (1003, 'Maya', 78, 5001),",
        "(1002, 'Noa', 30, 5003), (1005, 'Avi', 89, 5002), (9006, 'Shira', 24, 5004),",
        "(1007, 'Moshe', 19, 5003), (1008, 'Tamar', 35, 5004);",
        "",
        "insert into trufot2 values",
        "(1001, 'Acamol', 2022), (1002, 'Nurofen', 2025), (1003, 'Optalgin', 2023),",
        "(2004, 'Advil', 2024), (1005, 'Acamol', 2021), (1006, 'Aspirin', 2025),",
        "(1089, 'Nurofen', 2020), (1008, 'Optalgin', 2026);"
      ],
      "why": {
        "he": "במקום טבלה אחת ענקית שומרים כל נושא בטבלה משלו, ומחברים כשצריך. העמודה המשותפת היא \"הגשר\" בין הטבלאות.",
        "ru": "Вместо одной огромной таблицы каждую тему хранят в своей таблице и связывают, когда нужно. Общий столбец это «мост» между таблицами.",
        "en": "Instead of one huge table, each topic is kept in its own table and joined when needed. The shared column is the \"bridge\" between them."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`INNER JOIN`: רק מה שמתאים בשתיהן",
        "ru": "INNER JOIN: только то, что совпало в обеих",
        "en": "INNER JOIN: only what matches in both"
      },
      "text": {
        "he": "`from metuplim inner join trufot2 on metuplim.tz = trufot2.tz`\nאחרי `on` כותבים לפי מה מחברים. כשיש אותו שם עמודה בשתי הטבלאות, כותבים שם טבלה ונקודה: `metuplim.tz`.\nהתוצאה: רק שורות שה־`tz` שלהן קיים בשתי הטבלאות. כאן 6 שורות: `1001`, `1002` (פעמיים), `1003`, `1005`, `1008`.",
        "ru": "from metuplim inner join trufot2 on metuplim.tz = trufot2.tz\nПосле on пишем, по чему связываем. Если столбец с одним именем есть в обеих таблицах, пишем имя таблицы и точку: metuplim.tz.\nРезультат: только строки, у которых tz есть в обеих таблицах. Здесь 6 строк: 1001, 1002 (два раза), 1003, 1005, 1008.",
        "en": "from metuplim inner join trufot2 on metuplim.tz = trufot2.tz\nAfter on, write what to join by. When both tables have a column with the same name, write the table name and a dot: metuplim.tz.\nThe result: only rows whose tz exists in both tables. Here 6 rows: 1001, 1002 (twice), 1003, 1005, 1008."
      },
      "math": [
        "select metuplim.tz from metuplim inner join trufot2 on metuplim.tz = trufot2.tz"
      ],
      "why": {
        "he": "`1002` מופיע פעמיים כי יש שני מטופלים עם `1002`, ולכל אחד מהם נמצאה אותה תרופה. בלי שם הטבלה לפני `tz`, `SQL` לא יודע איזה `tz` אתם רוצים ונותן שגיאה.",
        "ru": "1002 два раза, потому что у пациентов два человека с 1002, и каждому нашлось одно и то же лекарство. Без имени таблицы перед tz SQL не знает, какой tz имеется в виду, и даёт ошибку.",
        "en": "1002 appears twice because two patients have 1002, and each one matched the same medicine. Without the table name before tz, SQL does not know which tz you mean and gives an error."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "שמות קצרים לטבלאות",
        "ru": "Короткие имена таблиц",
        "en": "Short table names"
      },
      "text": {
        "he": "אחרי שם הטבלה כותבים אות: `metuplim m`, `trufot2 t`. מעכשיו בכל השאילתה כותבים `m.tz` במקום `metuplim.tz`.",
        "ru": "После имени таблицы пишем букву: metuplim m, trufot2 t. Дальше во всём запросе пишем m.tz вместо metuplim.tz.",
        "en": "After the table name write a letter: metuplim m, trufot2 t. From then on, in the whole query, write m.tz instead of metuplim.tz."
      },
      "math": [
        "select m.shem, t.shem_trufa from metuplim m inner join trufot2 t on m.tz = t.tz"
      ],
      "why": {
        "he": "זה רק קיצור לשאילתה הזאת. הטבלה לא משנה שם. עם שלוש טבלאות זה חוסך הרבה כתיבה וטעויות.",
        "ru": "Это только сокращение на этот запрос. Таблица имя не меняет. С тремя таблицами это экономит много текста и ошибок.",
        "en": "It is only a shortcut for this query. The table does not get renamed. With three tables it saves a lot of typing and mistakes."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`LEFT JOIN`: כל השורות מהטבלה השמאלית",
        "ru": "LEFT JOIN: все строки из левой таблицы",
        "en": "LEFT JOIN: all rows from the left table"
      },
      "text": {
        "he": "`LEFT JOIN` מחזיר את כל השורות של הטבלה הראשונה (השמאלית, זו שאחרי `from`). אם אין לה התאמה בשנייה, בעמודות של השנייה יופיע `NULL`.\nכאן: 8 שורות. ל־`Shira` (`9006`) ול־`Moshe` (`1007`) אין תרופה, ולכן `shem_trufa` הוא `NULL`.",
        "ru": "LEFT JOIN возвращает все строки первой (левой, той, что после from) таблицы. Если ей нет пары во второй, в столбцах второй будет NULL.\nЗдесь 8 строк. У Shira (9006) и Moshe (1007) лекарства нет, поэтому shem_trufa равно NULL.",
        "en": "LEFT JOIN returns all rows of the first (left, the one after from) table. If a row has no match in the second, the second table columns show NULL.\nHere 8 rows. Shira (9006) and Moshe (1007) have no medicine, so shem_trufa is NULL."
      },
      "math": [
        "select m.shem, t.shem_trufa from metuplim m left join trufot2 t on m.tz = t.tz"
      ],
      "why": {
        "he": "`INNER JOIN` עונה \"למי יש תרופה?\". `LEFT JOIN` עונה \"כל המטופלים, ומה התרופה אם יש\". כך רואים גם את מי שחסר לו נתון.",
        "ru": "INNER JOIN отвечает «у кого есть лекарство?». LEFT JOIN отвечает «все пациенты и их лекарство, если есть». Так видно и тех, у кого данных не хватает.",
        "en": "INNER JOIN answers \"who has a medicine?\". LEFT JOIN answers \"all patients, and the medicine if any\". This shows who is missing data too."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "שלוש טבלאות: מטופלים, תרופות ורופאים",
        "ru": "Три таблицы: пациенты, лекарства и врачи",
        "en": "Three tables: patients, medicines and doctors"
      },
      "text": {
        "he": "לכל `JOIN` יש `on` משלו. מטופל מתחבר לתרופה לפי `tz`, ומטופל מתחבר לרופא לפי `mispar_rofe`.\nטבלת הרופאים כאן מומצאת (לא היה לי צילום שלה): `5001 Cohen`, `5002 Levi`, `5003 Mizrahi`, `5005 Peretz`.",
        "ru": "У каждого JOIN свой on. Пациент связывается с лекарством по tz, а с врачом по mispar_rofe.\nТаблица врачей здесь придумана (её снимка у меня не было): 5001 Cohen, 5002 Levi, 5003 Mizrahi, 5005 Peretz.",
        "en": "Each JOIN has its own on. A patient joins a medicine by tz, and a doctor by mispar_rofe.\nThe doctors table here is made up (I had no photo of it): 5001 Cohen, 5002 Levi, 5003 Mizrahi, 5005 Peretz."
      },
      "math": [
        "insert into rofim values",
        "(5001, 'Cohen'), (5002, 'Levi'), (5003, 'Mizrahi'), (5005, 'Peretz');",
        "",
        "select m.shem, t.shem_trufa, r.shem_rofe",
        "from metuplim m",
        "inner join trufot2 t on m.tz = t.tz",
        "inner join rofim r on m.mispar_rofe = r.mispar_rofe"
      ],
      "why": {
        "he": "`inner join trufot2 inner join rofim on ...` עם `on` אחד בסוף נותן שגיאה: חסר תנאי לחיבור הראשון. ו־`on m.tz = t.shem_trufa` לא הגיוני: משווים ת\"ז לשם של תרופה. מחברים תמיד עמודות עם אותה משמעות.",
        "ru": "inner join trufot2 inner join rofim on ... с одним on в конце даёт ошибку: у первого соединения нет условия. А on m.tz = t.shem_trufa бессмысленно: сравнивают тз с названием лекарства. Связывают всегда столбцы с одним смыслом.",
        "en": "inner join trufot2 inner join rofim on ... with a single on at the end is an error: the first join has no condition. And on m.tz = t.shem_trufa makes no sense: it compares an ID with a medicine name. Always join columns with the same meaning."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`INNER JOIN`",
        "ru": "INNER JOIN",
        "en": "INNER JOIN"
      },
      "text": {
        "he": "רק מה שיש בשתי הטבלאות.",
        "ru": "Только то, что есть в обеих таблицах.",
        "en": "Only what is in both tables."
      }
    },
    {
      "title": {
        "he": "`LEFT JOIN`",
        "ru": "LEFT JOIN",
        "en": "LEFT JOIN"
      },
      "text": {
        "he": "כל השמאלית. אין התאמה → `NULL`.",
        "ru": "Вся левая. Нет пары → NULL.",
        "en": "All of the left. No match → NULL."
      }
    },
    {
      "title": {
        "he": "`on`",
        "ru": "on",
        "en": "on"
      },
      "text": {
        "he": "לכל `JOIN` תנאי משלו: `on m.tz = t.tz`.",
        "ru": "У каждого JOIN своё условие: on m.tz = t.tz.",
        "en": "Each JOIN has its own condition: on m.tz = t.tz."
      }
    }
  ],
  "tasks": {
    "groups": {
      "j": {
        "he": "חיבור טבלאות",
        "ru": "Связь таблиц",
        "en": "Joins"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "j",
        "label": {
          "he": "כמה שורות בחיבור פנימי",
          "ru": "Сколько строк в INNER",
          "en": "Rows in an inner join"
        },
        "kind": "number",
        "text": {
          "he": "כמה שורות תחזיר השאילתה?\n```\nselect metuplim.tz from metuplim inner join trufot2 on metuplim.tz = trufot2.tz\n```",
          "ru": "Сколько строк вернёт запрос?\n```\nselect metuplim.tz from metuplim inner join trufot2 on metuplim.tz = trufot2.tz\n```",
          "en": "How many rows does the query return?\n```\nselect metuplim.tz from metuplim inner join trufot2 on metuplim.tz = trufot2.tz\n```"
        },
        "example": {
          "he": "אם היה מטופל `2004`, הוא היה מתחבר לתרופה `Advil` ויוצאות 7 שורות.",
          "ru": "Если бы был пациент 2004, он связался бы с Advil, и было бы 7 строк.",
          "en": "If there were a patient 2004, he would match Advil and there would be 7 rows."
        },
        "answer": {
          "value": "6"
        },
        "hints": [
          {
            "he": "עברו על ה־`tz` של המטופלים ובדקו אם הוא קיים בתרופות.",
            "ru": "Пройди по tz пациентов и проверь, есть ли он в лекарствах.",
            "en": "Go over the patients tz and check whether it is in medicines."
          }
        ],
        "solution": [
          "1001 ✅, 1002 ✅, 1003 ✅, 1002 ✅, 1005 ✅",
          "9006 ❌, 1007 ❌, 1008 ✅",
          {
            "he": "תשובה: 6",
            "ru": "Ответ: 6",
            "en": "Answer: 6"
          }
        ]
      },
      {
        "id": "t2",
        "group": "j",
        "label": {
          "he": "כמה שורות בחיבור שמאלי",
          "ru": "Сколько строк в LEFT",
          "en": "Rows in a left join"
        },
        "kind": "number",
        "text": {
          "he": "כמה שורות תחזיר השאילתה?\n```\nselect m.shem, t.shem_trufa from metuplim m left join trufot2 t on m.tz = t.tz\n```",
          "ru": "Сколько строк вернёт запрос?\n```\nselect m.shem, t.shem_trufa from metuplim m left join trufot2 t on m.tz = t.tz\n```",
          "en": "How many rows does the query return?\n```\nselect m.shem, t.shem_trufa from metuplim m left join trufot2 t on m.tz = t.tz\n```"
        },
        "example": {
          "he": "ב־`INNER JOIN` של אותן טבלאות יש 6.",
          "ru": "В INNER JOIN тех же таблиц их 6.",
          "en": "An INNER JOIN of the same tables has 6."
        },
        "answer": {
          "value": "8"
        },
        "hints": [
          {
            "he": "`LEFT JOIN` לא מוותר על אף שורה של `metuplim`.",
            "ru": "LEFT JOIN не теряет ни одной строки metuplim.",
            "en": "LEFT JOIN keeps every row of metuplim."
          }
        ],
        "solution": [
          {
            "he": "8 מטופלים, ולכל אחד לכל היותר תרופה אחת",
            "ru": "8 пациентов, у каждого максимум одно лекарство",
            "en": "8 patients, each with at most one medicine"
          },
          {
            "he": "תשובה: 8",
            "ru": "Ответ: 8",
            "en": "Answer: 8"
          }
        ]
      },
      {
        "id": "t3",
        "group": "j",
        "label": {
          "he": "תרופה של מי שאין",
          "ru": "Лекарство, которого нет",
          "en": "A missing medicine"
        },
        "kind": "text",
        "text": {
          "he": "באותו `LEFT JOIN`, מה יופיע ב־`shem_trufa` בשורה של `Moshe`?",
          "ru": "В том же LEFT JOIN что будет в shem_trufa у строки Moshe?",
          "en": "In the same LEFT JOIN, what is in shem_trufa on the Moshe row?"
        },
        "example": {
          "he": "ל־`Dani` (`1001`) יופיע `Acamol`.",
          "ru": "У Dani (1001) будет Acamol.",
          "en": "Dani (1001) gets Acamol."
        },
        "answer": {
          "accept": [
            "NULL"
          ]
        },
        "hints": [
          {
            "he": "ל־`1007` יש שורה בתרופות?",
            "ru": "Есть ли у 1007 строка в лекарствах?",
            "en": "Does 1007 have a row in medicines?"
          }
        ],
        "solution": [
          {
            "he": "`1007` לא קיים ב־`trufot2`",
            "ru": "1007 нет в trufot2",
            "en": "1007 is not in trufot2"
          },
          {
            "he": "תשובה: `NULL`",
            "ru": "Ответ: NULL",
            "en": "Answer: NULL"
          }
        ]
      },
      {
        "id": "t4",
        "group": "j",
        "label": {
          "he": "תנאי אחרי חיבור",
          "ru": "Условие после связи",
          "en": "A condition after a join"
        },
        "kind": "number",
        "text": {
          "he": "כמה שמות תחזיר השאילתה?\n```\nselect m.shem from metuplim m inner join trufot2 t on m.tz = t.tz where t.shnat_yitzur >= 2025\n```",
          "ru": "Сколько имён вернёт запрос?\n```\nselect m.shem from metuplim m inner join trufot2 t on m.tz = t.tz where t.shnat_yitzur >= 2025\n```",
          "en": "How many names does the query return?\n```\nselect m.shem from metuplim m inner join trufot2 t on m.tz = t.tz where t.shnat_yitzur >= 2025\n```"
        },
        "example": {
          "he": "עם `>= 2023` יש 4: גם `Maya`.",
          "ru": "С >= 2023 будет 4: ещё Maya.",
          "en": "With >= 2023 there are 4: Maya too."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "קודם החיבור (6 שורות), ואז `where` על שנת הייצור.",
            "ru": "Сначала связь (6 строк), потом where по году выпуска.",
            "en": "First the join (6 rows), then where on the year."
          }
        ],
        "solution": [
          "Yossi 2025 ✅, Noa 2025 ✅, Tamar 2026 ✅",
          "Dani 2022, Maya 2023, Avi 2021 ❌",
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "t5",
        "group": "j",
        "label": {
          "he": "שלוש טבלאות",
          "ru": "Три таблицы",
          "en": "Three tables"
        },
        "kind": "number",
        "text": {
          "he": "כמה שורות תחזיר השאילתה? (טבלת הרופאים מהשלב האחרון, בלי `5004`)\n```\nselect m.shem, t.shem_trufa, r.shem_rofe\nfrom metuplim m\ninner join trufot2 t on m.tz = t.tz\ninner join rofim r on m.mispar_rofe = r.mispar_rofe\n```",
          "ru": "Сколько строк вернёт запрос? (таблица врачей из последнего шага, без 5004)\n```\nselect m.shem, t.shem_trufa, r.shem_rofe\nfrom metuplim m\ninner join trufot2 t on m.tz = t.tz\ninner join rofim r on m.mispar_rofe = r.mispar_rofe\n```",
          "en": "How many rows does the query return? (the doctors table from the last step, without 5004)\n```\nselect m.shem, t.shem_trufa, r.shem_rofe\nfrom metuplim m\ninner join trufot2 t on m.tz = t.tz\ninner join rofim r on m.mispar_rofe = r.mispar_rofe\n```"
        },
        "example": {
          "he": "עם `LEFT JOIN rofim` במקום `INNER`, `Tamar` נשארת עם `NULL` ויש 6.",
          "ru": "С LEFT JOIN rofim вместо INNER Tamar останется с NULL, и строк 6.",
          "en": "With LEFT JOIN rofim instead of INNER, Tamar stays with NULL and there are 6."
        },
        "answer": {
          "value": "5"
        },
        "hints": [
          {
            "he": "מה־6 של החיבור הראשון, למי אין רופא בטבלה?",
            "ru": "Из 6 строк первой связи у кого нет врача в таблице?",
            "en": "Of the 6 rows of the first join, who has no doctor in the table?"
          }
        ],
        "solution": [
          {
            "he": "אחרי החיבור הראשון: 6 שורות",
            "ru": "После первой связи: 6 строк",
            "en": "After the first join: 6 rows"
          },
          {
            "he": "`Tamar` עם רופא `5004`, ואין `5004` ב־`rofim`",
            "ru": "Tamar с врачом 5004, а 5004 в rofim нет",
            "en": "Tamar has doctor 5004, and 5004 is not in rofim"
          },
          {
            "he": "תשובה: 5",
            "ru": "Ответ: 5",
            "en": "Answer: 5"
          }
        ]
      },
      {
        "id": "t6",
        "group": "j",
        "label": {
          "he": "איפה הטעות",
          "ru": "Где ошибка",
          "en": "Where is the mistake"
        },
        "kind": "choice",
        "text": {
          "he": "למה השאילתה הזאת נותנת שגיאה?\n```\nselect metuplim.tz from metuplim inner join trufot2 inner join rofim on metuplim.tz = trufot2.tz\n```",
          "ru": "Почему этот запрос даёт ошибку?\n```\nselect metuplim.tz from metuplim inner join trufot2 inner join rofim on metuplim.tz = trufot2.tz\n```",
          "en": "Why does this query give an error?\n```\nselect metuplim.tz from metuplim inner join trufot2 inner join rofim on metuplim.tz = trufot2.tz\n```"
        },
        "options": [
          {
            "he": "אסור שלוש טבלאות",
            "ru": "нельзя три таблицы",
            "en": "three tables are not allowed"
          },
          {
            "he": "לכל `JOIN` צריך `on` משלו",
            "ru": "каждому JOIN нужен свой on",
            "en": "every JOIN needs its own on"
          },
          {
            "he": "צריך `LEFT JOIN`",
            "ru": "нужен LEFT JOIN",
            "en": "LEFT JOIN is needed"
          }
        ],
        "example": {
          "he": "נכון: `inner join trufot2 t on m.tz = t.tz inner join rofim r on m.mispar_rofe = r.mispar_rofe`",
          "ru": "Правильно: inner join trufot2 t on m.tz = t.tz inner join rofim r on m.mispar_rofe = r.mispar_rofe",
          "en": "Correct: inner join trufot2 t on m.tz = t.tz inner join rofim r on m.mispar_rofe = r.mispar_rofe"
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "כמה `JOIN` יש, וכמה `on`?",
            "ru": "Сколько JOIN и сколько on?",
            "en": "How many JOINs, and how many ons?"
          }
        ],
        "solution": [
          {
            "he": "2 `JOIN` ו־`on` אחד",
            "ru": "2 JOIN и один on",
            "en": "2 JOINs and one on"
          },
          {
            "he": "תשובה: לכל `JOIN` צריך `on` משלו",
            "ru": "Ответ: каждому JOIN нужен свой on",
            "en": "Answer: every JOIN needs its own on"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 2,
        "label": {
          "he": "מטופלים בלי רופא",
          "ru": "Пациенты без врача",
          "en": "Patients without a doctor"
        },
        "kind": "number",
        "text": {
          "he": "כמה שורות עם `shem_rofe = NULL`?\n```\nselect m.shem, r.shem_rofe from metuplim m left join rofim r on m.mispar_rofe = r.mispar_rofe\n```",
          "ru": "Сколько строк с shem_rofe = NULL?\n```\nselect m.shem, r.shem_rofe from metuplim m left join rofim r on m.mispar_rofe = r.mispar_rofe\n```",
          "en": "How many rows have shem_rofe = NULL?\n```\nselect m.shem, r.shem_rofe from metuplim m left join rofim r on m.mispar_rofe = r.mispar_rofe\n```"
        },
        "example": {
          "he": "ב־`INNER JOIN` שתי השורות האלה פשוט נעלמות.",
          "ru": "В INNER JOIN эти две строки просто пропадут.",
          "en": "In an INNER JOIN those two rows just disappear."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "למי מספר רופא `5004`?",
            "ru": "У кого номер врача 5004?",
            "en": "Who has doctor number 5004?"
          }
        ],
        "solution": [
          "Shira 5004, Tamar 5004",
          {
            "he": "`5004` לא ב־`rofim` → `NULL`",
            "ru": "5004 нет в rofim → NULL",
            "en": "5004 is not in rofim → NULL"
          },
          {
            "he": "תשובה: 2",
            "ru": "Ответ: 2",
            "en": "Answer: 2"
          }
        ]
      },
      {
        "id": "a2",
        "level": 1,
        "label": {
          "he": "ספירה עם חיבור",
          "ru": "Подсчёт со связью",
          "en": "Counting with a join"
        },
        "kind": "number",
        "text": {
          "he": "כמה מטופלים של `Levi`?\n```\nselect count(*) from metuplim m inner join rofim r on m.mispar_rofe = r.mispar_rofe where r.shem_rofe = 'Levi'\n```",
          "ru": "Сколько пациентов у Levi?\n```\nselect count(*) from metuplim m inner join rofim r on m.mispar_rofe = r.mispar_rofe where r.shem_rofe = 'Levi'\n```",
          "en": "How many patients does Levi have?\n```\nselect count(*) from metuplim m inner join rofim r on m.mispar_rofe = r.mispar_rofe where r.shem_rofe = 'Levi'\n```"
        },
        "example": {
          "he": "ל־`Cohen` (`5001`): `Dani`, `Maya`, כלומר 2.",
          "ru": "У Cohen (5001): Dani, Maya, то есть 2.",
          "en": "Cohen (5001): Dani, Maya, so 2."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "`Levi` הוא `5002`.",
            "ru": "Levi это 5002.",
            "en": "Levi is 5002."
          }
        ],
        "solution": [
          "Yossi 5002, Avi 5002",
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
