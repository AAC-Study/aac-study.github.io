/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Possible solution to TARGILIM 3 task 3; counts checked in SQLite on the teacher haovdim data (T-SQL constraint syntax). */
window.LESSONS = window.LESSONS || {};
window.LESSONS["sql-2026-11-26"] = {
  "id": "sql-2026-11-26",
  "subject": "sql",
  "date": "2026-11-26",
  "title": {
    "he": "בקרות: `identity`, `check` ו־`unique`",
    "ru": "Ограничения: identity, check и unique",
    "en": "Constraints: identity, check and unique"
  },
  "summary": {
    "he": "משימה 3 מתרגילים 3 על טבלת העובדים: מספר סידורי רץ, בקרה שאין משכורת מתחת ל־8000, בלי כפילויות בתיק אישי, ועמודת בונוסים עד 5. פתרון אפשרי, נבדק על הנתונים.",
    "ru": "Задание 3 из TARGILIM 3 на таблице сотрудников: бегущий порядковый номер, ограничение «зарплата не меньше 8000», без повторов в номере личного дела и столбец бонусов до 5. Возможное решение, проверено на данных.",
    "en": "Task 3 of TARGILIM 3 on the employees table: a running serial number, a check that no salary is under 8000, no duplicate file numbers, and a bonus column up to 5. A possible solution, checked on the data."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "המשימה והטבלה",
        "ru": "Задание и таблица",
        "en": "The task and the table"
      },
      "text": {
        "he": "טבלת העובדים `haovdim` מהשיעור: 200 עובדים, עמודות `prati`, `mishpacha`, `tikishi` (תיק אישי), `doal`, `leda`, `machlaka`, `maskoret`.\nבקרה (`constraint`) היא חוק שהטבלה שומרת בעצמה: כל `insert` או `update` שעובר על החוק נכשל.\nזה פתרון אפשרי שלי למשימה, כל מספר נבדק על הנתונים האמיתיים.",
        "ru": "Таблица сотрудников haovdim с урока: 200 сотрудников, столбцы prati, mishpacha, tikishi (личное дело), doal, leda, machlaka, maskoret.\nОграничение (constraint) это правило, которое таблица сама соблюдает: любой insert или update, нарушающий правило, падает с ошибкой.\nЭто моё возможное решение задания, каждое число проверено на настоящих данных.",
        "en": "The employees table haovdim from class: 200 employees, columns prati, mishpacha, tikishi (personal file), doal, leda, machlaka, maskoret.\nA constraint is a rule the table keeps by itself: any insert or update that breaks it fails.\nThis is my possible solution to the task, every number checked on the real data."
      },
      "why": {
        "he": "בלי בקרות כל טעות הקלדה נכנסת לטבלה. עם בקרה, `SQL` עוצר את הטעות לפני שהיא נשמרת.",
        "ru": "Без ограничений любая опечатка попадает в таблицу. С ограничением SQL останавливает ошибку до того, как она сохранится.",
        "en": "Without constraints every typo goes into the table. With a constraint, SQL stops the mistake before it is saved."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מספר סידורי רץ: `identity`",
        "ru": "Бегущий номер: identity",
        "en": "A running number: identity"
      },
      "text": {
        "he": "`identity(1,1)`: מתחיל מ־1 ועולה ב־1. כשמוסיפים את העמודה לטבלה קיימת, כל 200 השורות מקבלות מספר מיד, וכל `insert` חדש מקבל את המספר הבא לבד.\nהשאלה במשימה \"האם זה משנה שהוא רשום בסוף?\": לא. העמודה החדשה מופיעה אחרונה ב־`select *`, אבל לסדר העמודות אין משמעות. אפשר לבחור סדר אחר ב־`select`.",
        "ru": "identity(1,1): начинает с 1 и прибавляет по 1. Когда столбец добавляют в готовую таблицу, все 200 строк сразу получают номер, а каждый новый insert получает следующий номер сам.\nВопрос в задании «важно ли, что он записан в конце?»: нет. Новый столбец стоит последним в select *, но порядок столбцов ничего не значит. В select можно написать любой порядок.",
        "en": "identity(1,1): starts at 1 and goes up by 1. When the column is added to an existing table, all 200 rows get a number at once, and every new insert gets the next number by itself.\nThe task question \"does it matter that it is last?\": no. The new column shows last in select *, but column order means nothing. You can pick any order in select."
      },
      "math": [
        "alter table haovdim add siduri int identity(1,1)",
        "",
        "select * from haovdim"
      ],
      "why": {
        "he": "בעמודת `identity` לא כותבים ערך ב־`insert`. `SQL` ממלא אותה.",
        "ru": "В столбец identity значение в insert не пишут. SQL заполняет его сам.",
        "en": "You do not write a value into an identity column in insert. SQL fills it."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "בקרה על משכורת: `check`",
        "ru": "Ограничение на зарплату: check",
        "en": "A salary rule: check"
      },
      "text": {
        "he": "קודם בודקים: 20 עובדים מרוויחים פחות מ־8000 (הכי נמוך 6490).\nאם מוסיפים `check` לפני התיקון, הפקודה נכשלת: יש כבר שורות שעוברות על החוק.\nלכן קודם `update` ל־8000, ואז `add constraint`. בדיקה: `update` ל־7000 חייב להיכשל.",
        "ru": "Сначала проверяем: 20 сотрудников получают меньше 8000 (самая низкая 6490).\nЕсли добавить check до исправления, команда упадёт: в таблице уже есть строки, нарушающие правило.\nПоэтому сначала update до 8000, потом add constraint. Проверка: update на 7000 обязан упасть.",
        "en": "First check: 20 employees earn under 8000 (lowest 6490).\nIf you add the check before fixing, the command fails: rows that break the rule already exist.\nSo first update to 8000, then add constraint. Test: an update to 7000 must fail."
      },
      "math": [
        "select count(*) from haovdim where maskoret < 8000",
        "",
        "update haovdim set maskoret = 8000 where maskoret < 8000",
        "",
        "alter table haovdim add constraint chk_maskoret check (maskoret >= 8000)",
        "",
        "-- בדיקה: חייבת להיכשל",
        "update haovdim set maskoret = 7000 where tikishi = 81"
      ],
      "why": {
        "he": "שם לבקרה (`chk_maskoret`) נותנים כדי שאפשר יהיה למחוק אותה אחר כך: `alter table haovdim drop constraint chk_maskoret`.",
        "ru": "Имя ограничению (chk_maskoret) дают, чтобы потом его можно было удалить: alter table haovdim drop constraint chk_maskoret.",
        "en": "A name (chk_maskoret) is given so the constraint can be dropped later: alter table haovdim drop constraint chk_maskoret."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "בלי כפילויות: `unique`",
        "ru": "Без повторов: unique",
        "en": "No duplicates: unique"
      },
      "text": {
        "he": "מחפשים כפילויות עם `group by` ו־`having count(*) > 1`. יש 3: התיקים 21, 181 ו־287 מופיעים פעמיים כל אחד.\n`unique` לא ייכנס כל עוד יש כפילות. לכן מתקנים כל כפילות בנפרד (זה \"יותר מפעם אחת\" שבמשימה): נותנים לעובד השני מספר פנוי. המספר הכי גבוה בטבלה 399, אז 401, 402, 403 פנויים.\nבדיקה: לשנות תיק 93 ל־81 (שכבר קיים) חייב להיכשל.",
        "ru": "Ищем повторы через group by и having count(*) > 1. Их 3: дела 21, 181 и 287 встречаются по два раза.\nunique не добавится, пока есть повтор. Поэтому исправляем каждый повтор отдельно (это и есть «больше одного раза» из задания): второму сотруднику даём свободный номер. Самый большой номер в таблице 399, значит 401, 402, 403 свободны.\nПроверка: поменять дело 93 на 81 (такое уже есть) обязано упасть.",
        "en": "Find duplicates with group by and having count(*) > 1. There are 3: files 21, 181 and 287 appear twice each.\nunique will not go in while a duplicate exists. So fix each one separately (the \"more than once\" in the task): give the second employee a free number. The highest number is 399, so 401, 402, 403 are free.\nTest: changing file 93 to 81 (already taken) must fail."
      },
      "math": [
        "select tikishi, count(*) from haovdim",
        "group by tikishi",
        "having count(*) > 1",
        "",
        "update haovdim set tikishi = 401 where prati = 'Shuki' and tikishi = 181",
        "update haovdim set tikishi = 402 where prati = 'Sonia' and tikishi = 287",
        "update haovdim set tikishi = 403 where prati = 'Eii' and tikishi = 21",
        "",
        "alter table haovdim add constraint uq_tikishi unique (tikishi)",
        "",
        "-- בדיקה: חייבת להיכשל",
        "update haovdim set tikishi = 81 where tikishi = 93"
      ],
      "why": {
        "he": "ב־`where` כותבים גם שם וגם תיק, כדי לשנות רק את העובד השני ולא את שניהם.",
        "ru": "В where пишем и имя, и номер дела, чтобы поменять только второго сотрудника, а не обоих.",
        "en": "In where write both the name and the file number, so only the second employee changes, not both."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "עמודת בונוסים עד 5",
        "ru": "Столбец бонусов до 5",
        "en": "A bonus column up to 5"
      },
      "text": {
        "he": "אם עמודת `bonusim` נשארה מתרגיל קודם, מוחקים אותה עם `drop column`. אחר כך מוסיפים אותה מחדש עם בקרה `bonusim <= 5`.\nבדיקה: `update` ל־6 לעובדים עם תיק בין 40 ל־60 (10 עובדים) נכשל, ואף שורה לא משתנה: הפקודה נכשלת כולה, לא חלק ממנה.",
        "ru": "Если столбец bonusim остался с прошлого задания, удаляем его через drop column. Потом добавляем заново с ограничением bonusim <= 5.\nПроверка: update на 6 для сотрудников с делом от 40 до 60 (10 человек) падает, и не меняется ни одна строка: команда падает целиком, а не частично.",
        "en": "If the bonusim column is left from an earlier task, drop it with drop column. Then add it again with the rule bonusim <= 5.\nTest: an update to 6 for employees with file 40 to 60 (10 people) fails, and no row changes: the whole command fails, not part of it."
      },
      "math": [
        "alter table haovdim drop column bonusim",
        "",
        "alter table haovdim add bonusim int constraint chk_bonusim check (bonusim <= 5)",
        "",
        "-- בדיקה: חייבת להיכשל",
        "update haovdim set bonusim = 6 where tikishi between 40 and 60"
      ],
      "why": {
        "he": "אם על העמודה כבר יש בקרה, `drop column` ייכשל. קודם `drop constraint`, אחר כך `drop column`.",
        "ru": "Если на столбце уже есть ограничение, drop column упадёт. Сначала drop constraint, потом drop column.",
        "en": "If the column already has a constraint, drop column fails. First drop constraint, then drop column."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "הסדר הנכון",
        "ru": "Правильный порядок",
        "en": "The right order"
      },
      "text": {
        "he": "1. בודקים את הנתונים (`select`).\n2. מתקנים (`update`).\n3. מוסיפים בקרה (`add constraint`).\n4. בודקים שפקודה אסורה באמת נכשלת.",
        "ru": "1. Проверяем данные (select).\n2. Исправляем (update).\n3. Добавляем ограничение (add constraint).\n4. Проверяем, что запрещённая команда правда падает.",
        "en": "1. Check the data (select).\n2. Fix it (update).\n3. Add the constraint (add constraint).\n4. Test that a forbidden command really fails."
      },
      "why": {
        "he": "הודעת שגיאה בשלב 4 היא הצלחה: היא מוכיחה שהבקרה עובדת.",
        "ru": "Сообщение об ошибке на шаге 4 это успех: оно доказывает, что ограничение работает.",
        "en": "An error message in step 4 is a success: it proves the constraint works."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`identity(1,1)`",
        "ru": "identity(1,1)",
        "en": "identity(1,1)"
      },
      "text": {
        "he": "מספר רץ שממלאים לבד.",
        "ru": "Бегущий номер, заполняется сам.",
        "en": "A running number filled automatically."
      }
    },
    {
      "title": {
        "he": "`check`",
        "ru": "check",
        "en": "check"
      },
      "text": {
        "he": "חוק על ערך. קודם לתקן, אחר כך להוסיף.",
        "ru": "Правило на значение. Сначала исправить, потом добавить.",
        "en": "A rule on a value. Fix first, then add."
      }
    },
    {
      "title": {
        "he": "`unique`",
        "ru": "unique",
        "en": "unique"
      },
      "text": {
        "he": "בלי כפילויות. מוצאים עם `having count(*) > 1`.",
        "ru": "Без повторов. Ищем через having count(*) > 1.",
        "en": "No duplicates. Find them with having count(*) > 1."
      }
    }
  ],
  "tasks": {
    "groups": {
      "c": {
        "he": "בקרות",
        "ru": "Ограничения",
        "en": "Constraints"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "c",
        "label": {
          "he": "כמה משכורות נמוכות",
          "ru": "Сколько низких зарплат",
          "en": "How many low salaries"
        },
        "kind": "number",
        "text": {
          "he": "בטבלת העובדים מהשיעור, כמה תחזיר השאילתה?\n```\nselect count(*) from haovdim where maskoret < 8000\n```",
          "ru": "Сколько вернёт запрос на таблице сотрудников с урока?\n```\nselect count(*) from haovdim where maskoret < 8000\n```",
          "en": "On the class employees table, what does the query return?\n```\nselect count(*) from haovdim where maskoret < 8000\n```"
        },
        "example": {
          "he": "עם `maskoret < 7000` התשובה קטנה יותר, כי זה תנאי חזק יותר.",
          "ru": "С maskoret < 7000 ответ меньше, потому что условие строже.",
          "en": "With maskoret < 7000 the answer is smaller, the condition is stricter."
        },
        "answer": {
          "value": "20"
        },
        "hints": [
          {
            "he": "הריצו את השאילתה על הטבלה מהשיעור.",
            "ru": "Запусти запрос на таблице с урока.",
            "en": "Run the query on the class table."
          }
        ],
        "solution": [
          {
            "he": "20 עובדים מתחת ל־8000",
            "ru": "20 сотрудников ниже 8000",
            "en": "20 employees under 8000"
          },
          {
            "he": "תשובה: 20",
            "ru": "Ответ: 20",
            "en": "Answer: 20"
          }
        ]
      },
      {
        "id": "t2",
        "group": "c",
        "label": {
          "he": "בקרה לפני תיקון",
          "ru": "Ограничение до исправления",
          "en": "A rule before the fix"
        },
        "kind": "choice",
        "text": {
          "he": "עוד לא תיקנו את המשכורות. מה יקרה?\n```\nalter table haovdim add constraint chk_maskoret check (maskoret >= 8000)\n```",
          "ru": "Зарплаты ещё не исправлены. Что будет?\n```\nalter table haovdim add constraint chk_maskoret check (maskoret >= 8000)\n```",
          "en": "The salaries are not fixed yet. What happens?\n```\nalter table haovdim add constraint chk_maskoret check (maskoret >= 8000)\n```"
        },
        "options": [
          {
            "he": "המשכורות הנמוכות יעלו ל־8000 לבד",
            "ru": "низкие зарплаты сами станут 8000",
            "en": "low salaries become 8000 by themselves"
          },
          {
            "he": "השורות הנמוכות יימחקו",
            "ru": "низкие строки удалятся",
            "en": "the low rows are deleted"
          },
          {
            "he": "שגיאה, הבקרה לא נוספת",
            "ru": "ошибка, ограничение не добавится",
            "en": "an error, the constraint is not added"
          }
        ],
        "example": {
          "he": "אחרי `update ... set maskoret = 8000 where maskoret < 8000` אותה פקודה עוברת.",
          "ru": "После update ... set maskoret = 8000 where maskoret < 8000 та же команда проходит.",
          "en": "After update ... set maskoret = 8000 where maskoret < 8000 the same command works."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "יש בטבלה שורות שעוברות על החוק?",
            "ru": "Есть ли в таблице строки, нарушающие правило?",
            "en": "Are there rows that break the rule?"
          }
        ],
        "solution": [
          {
            "he": "יש 20 שורות מתחת ל־8000",
            "ru": "Есть 20 строк ниже 8000",
            "en": "There are 20 rows under 8000"
          },
          {
            "he": "תשובה: שגיאה, הבקרה לא נוספת",
            "ru": "Ответ: ошибка, ограничение не добавится",
            "en": "Answer: an error, the constraint is not added"
          }
        ]
      },
      {
        "id": "t3",
        "group": "c",
        "label": {
          "he": "כמה כפילויות",
          "ru": "Сколько повторов",
          "en": "How many duplicates"
        },
        "kind": "number",
        "text": {
          "he": "כמה שורות תחזיר השאילתה?\n```\nselect tikishi, count(*) from haovdim\ngroup by tikishi\nhaving count(*) > 1\n```",
          "ru": "Сколько строк вернёт запрос?\n```\nselect tikishi, count(*) from haovdim\ngroup by tikishi\nhaving count(*) > 1\n```",
          "en": "How many rows does the query return?\n```\nselect tikishi, count(*) from haovdim\ngroup by tikishi\nhaving count(*) > 1\n```"
        },
        "example": {
          "he": "בלי `having` היו חוזרות שורה לכל מספר תיק שונה, כולל אלה שמופיעים פעם אחת.",
          "ru": "Без having вернулась бы строка для каждого разного номера, в том числе встречающегося один раз.",
          "en": "Without having there would be a row for every distinct file number, including single ones."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "כל שורה בתוצאה היא מספר תיק שמופיע יותר מפעם אחת.",
            "ru": "Каждая строка результата это номер дела, который встречается больше одного раза.",
            "en": "Each result row is a file number that appears more than once."
          }
        ],
        "solution": [
          "21 → 2, 181 → 2, 287 → 2",
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "t4",
        "group": "c",
        "label": {
          "he": "עדכון לתיק תפוס",
          "ru": "Update на занятый номер",
          "en": "An update to a taken number"
        },
        "kind": "choice",
        "text": {
          "he": "יש כבר `unique` על `tikishi`, ותיק 81 קיים. מה יקרה?\n```\nupdate haovdim set tikishi = 81 where tikishi = 93\n```",
          "ru": "На tikishi уже есть unique, и дело 81 существует. Что будет?\n```\nupdate haovdim set tikishi = 81 where tikishi = 93\n```",
          "en": "tikishi already has unique, and file 81 exists. What happens?\n```\nupdate haovdim set tikishi = 81 where tikishi = 93\n```"
        },
        "options": [
          {
            "he": "שגיאה, שום דבר לא משתנה",
            "ru": "ошибка, ничего не меняется",
            "en": "an error, nothing changes"
          },
          {
            "he": "שני העובדים יקבלו 81",
            "ru": "у обоих будет 81",
            "en": "both get 81"
          },
          {
            "he": "העובד הישן עם 81 יימחק",
            "ru": "старый сотрудник с 81 удалится",
            "en": "the old employee with 81 is deleted"
          }
        ],
        "example": {
          "he": "`update haovdim set tikishi = 500 where tikishi = 93` עובר, כי 500 פנוי.",
          "ru": "update haovdim set tikishi = 500 where tikishi = 93 проходит, потому что 500 свободен.",
          "en": "update haovdim set tikishi = 500 where tikishi = 93 works, 500 is free."
        },
        "answer": {
          "index": 0
        },
        "hints": [
          {
            "he": "אחרי העדכון היו שני עובדים עם 81.",
            "ru": "После update было бы два сотрудника с 81.",
            "en": "After the update two employees would have 81."
          }
        ],
        "solution": [
          {
            "he": "81 כבר קיים → כפילות",
            "ru": "81 уже есть → повтор",
            "en": "81 exists → duplicate"
          },
          {
            "he": "תשובה: שגיאה, שום דבר לא משתנה",
            "ru": "Ответ: ошибка, ничего не меняется",
            "en": "Answer: an error, nothing changes"
          }
        ]
      },
      {
        "id": "t5",
        "group": "c",
        "label": {
          "he": "כמה שורות השתנו",
          "ru": "Сколько строк изменилось",
          "en": "How many rows changed"
        },
        "kind": "number",
        "text": {
          "he": "יש בקרה `bonusim <= 5`. ל־10 עובדים יש תיק בין 40 ל־60. כמה שורות ישתנו?\n```\nupdate haovdim set bonusim = 6 where tikishi between 40 and 60\n```",
          "ru": "Есть ограничение bonusim <= 5. У 10 сотрудников дело от 40 до 60. Сколько строк изменится?\n```\nupdate haovdim set bonusim = 6 where tikishi between 40 and 60\n```",
          "en": "There is a rule bonusim <= 5. 10 employees have file 40 to 60. How many rows change?\n```\nupdate haovdim set bonusim = 6 where tikishi between 40 and 60\n```"
        },
        "example": {
          "he": "עם `set bonusim = 5` הפקודה עוברת ו־10 שורות משתנות.",
          "ru": "С set bonusim = 5 команда проходит, и меняется 10 строк.",
          "en": "With set bonusim = 5 the command works and 10 rows change."
        },
        "answer": {
          "value": "0"
        },
        "hints": [
          {
            "he": "פקודה שנכשלת, נכשלת כולה.",
            "ru": "Команда, которая падает, падает целиком.",
            "en": "A failing command fails as a whole."
          }
        ],
        "solution": [
          {
            "he": "6 > 5 → שגיאה",
            "ru": "6 > 5 → ошибка",
            "en": "6 > 5 → error"
          },
          {
            "he": "תשובה: 0",
            "ru": "Ответ: 0",
            "en": "Answer: 0"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "המשכורת הכי נמוכה",
          "ru": "Самая низкая зарплата",
          "en": "The lowest salary"
        },
        "kind": "number",
        "text": {
          "he": "אחרי התיקון, מה תחזיר השאילתה?\n```\nupdate haovdim set maskoret = 8000 where maskoret < 8000\n\nselect min(maskoret) from haovdim\n```",
          "ru": "Что вернёт запрос после исправления?\n```\nupdate haovdim set maskoret = 8000 where maskoret < 8000\n\nselect min(maskoret) from haovdim\n```",
          "en": "After the fix, what does the query return?\n```\nupdate haovdim set maskoret = 8000 where maskoret < 8000\n\nselect min(maskoret) from haovdim\n```"
        },
        "example": {
          "he": "`select count(*) from haovdim where maskoret = 8000` מחזיר 20 אם לאף אחד לא היה בדיוק 8000 קודם.",
          "ru": "select count(*) from haovdim where maskoret = 8000 вернёт 20, если ровно 8000 до этого ни у кого не было.",
          "en": "select count(*) from haovdim where maskoret = 8000 returns 20 if nobody had exactly 8000 before."
        },
        "answer": {
          "value": "8000"
        },
        "hints": [
          {
            "he": "מה קרה לכל מי שהיה מתחת ל־8000?",
            "ru": "Что стало со всеми, кто был ниже 8000?",
            "en": "What happened to everyone under 8000?"
          }
        ],
        "solution": [
          {
            "he": "לפני: 6490",
            "ru": "До: 6490",
            "en": "Before: 6490"
          },
          {
            "he": "אחרי: אף אחד לא מתחת ל־8000",
            "ru": "После: никого ниже 8000",
            "en": "After: nobody under 8000"
          },
          {
            "he": "תשובה: 8000",
            "ru": "Ответ: 8000",
            "en": "Answer: 8000"
          }
        ]
      },
      {
        "id": "a2",
        "level": 1,
        "label": {
          "he": "עמודה בסוף",
          "ru": "Столбец в конце",
          "en": "A column at the end"
        },
        "kind": "choice",
        "text": {
          "he": "`siduri` נוסף אחרון בטבלה. זה משנה משהו?",
          "ru": "siduri добавился последним столбцом. Это что-то меняет?",
          "en": "siduri was added as the last column. Does it matter?"
        },
        "options": [
          {
            "he": "כן, המספרים יהיו לא נכונים",
            "ru": "да, номера будут неправильные",
            "en": "yes, the numbers will be wrong"
          },
          {
            "he": "לא, סדר העמודות לא חשוב",
            "ru": "нет, порядок столбцов не важен",
            "en": "no, column order does not matter"
          },
          {
            "he": "כן, אי אפשר לחפש לפיה",
            "ru": "да, по нему нельзя искать",
            "en": "yes, you cannot search by it"
          }
        ],
        "example": {
          "he": "`select * from haovdim where siduri = 5` עובד רגיל.",
          "ru": "select * from haovdim where siduri = 5 работает как обычно.",
          "en": "select * from haovdim where siduri = 5 works as usual."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "אפשר לכתוב ב־`select` כל סדר עמודות.",
            "ru": "В select можно написать любой порядок столбцов.",
            "en": "You can write any column order in select."
          }
        ],
        "solution": [
          {
            "he": "`select siduri, prati from haovdim` מראה אותו ראשון",
            "ru": "select siduri, prati from haovdim покажет его первым",
            "en": "select siduri, prati from haovdim shows it first"
          },
          {
            "he": "תשובה: לא משנה",
            "ru": "Ответ: не важно",
            "en": "Answer: it does not matter"
          }
        ]
      }
    ]
  }
};
