/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Built from photos and the class SQL file. Every result here was checked by running the queries in SQLite (foreign_keys on) on the same data; T-SQL error texts are noted in the steps. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["sql-2026-12-24"] = {
  "id": "sql-2026-12-24",
  "subject": "sql",
  "date": "2026-12-24",
  "title": {
    "he": "מפתח זר (`foreign key`): לקוחות והזמנות",
    "ru": "Внешний ключ (foreign key): клиенты и заказы",
    "en": "Foreign key: customers and orders"
  },
  "summary": {
    "he": "טבלת אב `lekochot` וטבלת בן `hazmanot`, מפתח זר שמצביע על המפתח הראשי, מה קורה כשמוסיפים הזמנה ללקוח שלא קיים או מוחקים לקוח שיש לו הזמנות, ושאילתות עם `inner join`, `count` ו־`group by`. בקרוב יתווסף עוד.",
    "ru": "Таблица-родитель lekochot и таблица-ребёнок hazmanot, внешний ключ, который указывает на первичный ключ, что будет, если добавить заказ несуществующему клиенту или удалить клиента с заказами, и запросы с inner join, count и group by. Скоро ещё дополнится.",
    "en": "A parent table lekochot and a child table hazmanot, a foreign key that points to the primary key, what happens when you add an order for a customer who does not exist or delete a customer who has orders, and queries with inner join, count and group by. More coming soon."
  },
  "timeline": [
    {
      "kind": "board",
      "title": {
        "he": "שתי טבלאות: לקוחות והזמנות",
        "ru": "Две таблицы: клиенты и заказы",
        "en": "Two tables: customers and orders"
      },
      "text": {
        "he": "`lekochot` (לקוחות): מספר סידורי, שם, דוא\"ל ושנת הצטרפות למועדון.\n`hazmanot` (הזמנות): מספר סידורי, מק\"ט, כמות, ו־`lekoach` = מספר הלקוח שהזמין.\n`identity(1,1)` = המספר הסידורי נספר לבד: מתחיל ב־1 ועולה ב־1. לכן ב־`insert` לא כותבים אותו: `benni` מקבל 1, `adi` 2, `zachi` 3, `oren` 4, `maya` 5.",
        "ru": "lekochot (клиенты): порядковый номер, имя, почта и год вступления в клуб.\nhazmanot (заказы): порядковый номер, артикул (makat), количество и lekoach = номер клиента, который заказал.\nidentity(1,1) = номер считается сам: начинается с 1 и растёт на 1. Поэтому в insert его не пишем: benni получает 1, adi 2, zachi 3, oren 4, maya 5.",
        "en": "lekochot (customers): serial number, name, email and the year they joined the club.\nhazmanot (orders): serial number, item code (makat), quantity, and lekoach = the number of the customer who ordered.\nidentity(1,1) = the serial number counts by itself: starts at 1 and goes up by 1. So insert does not write it: benni gets 1, adi 2, zachi 3, oren 4, maya 5."
      },
      "math": [
        "create table lekochot",
        "(siduri int identity(1,1) primary key,",
        "shem nvarchar(50),",
        "doal nvarchar(50),",
        "shanamoadon int",
        ");",
        "insert into lekochot values",
        "('benni', 'benni@gmail.com', 2011),",
        "('adi', 'adi@gmail.com', 2008),",
        "('zachi', 'zachi@gmail.com', 0),",
        "('oren', 'oren@gmail.com', 2013),",
        "('maya', 'maya@gmail.com', 2011);",
        "",
        "create table hazmanot",
        "(siduri int identity(1,1) primary key,",
        "makat int,",
        "kamut int,",
        "lekoach int foreign key references lekochot(siduri)",
        ");",
        "insert into hazmanot values",
        "(1245, 8, 1),",
        "(127, 2, 1),",
        "(1202, 15, 2),",
        "(296, 11, 1),",
        "(1245, 100, 2),",
        "(1245, 93, 3),",
        "(1277, 4, 3),",
        "(296, 97, 1),",
        "(1220, 601, 3);"
      ],
      "why": {
        "he": "`lekochot` היא טבלת האב: היא קיימת קודם. `hazmanot` היא טבלת הבן: כל הזמנה \"שייכת\" ללקוח. בהזמנה שומרים רק את מספר הלקוח, לא את כל הפרטים שלו, כדי לא לכתוב אותם שוב בכל הזמנה.",
        "ru": "lekochot таблица-родитель: она есть раньше. hazmanot таблица-ребёнок: каждый заказ «принадлежит» клиенту. В заказе храним только номер клиента, а не все его данные, чтобы не писать их заново в каждом заказе.",
        "en": "lekochot is the parent table: it exists first. hazmanot is the child table: every order \"belongs\" to a customer. An order keeps only the customer number, not all their details, so they are not written again in every order."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מפתח זר: `foreign key references`",
        "ru": "Внешний ключ: foreign key references",
        "en": "Foreign key: foreign key references"
      },
      "text": {
        "he": "`lekoach int foreign key references lekochot(siduri)`\nבטבלת ההזמנות העמודה `lekoach` היא מפתח זר שמצביע על `lekochot(siduri)`.\nכל ערך שנכנס ל־`lekoach` חייב להיות קיים ב־`siduri` של הלקוחות.\nחשוב: המפתח הזר מתחבר למפתח הראשי של טבלת האב, ולא לשום עמודה אחרת שם.",
        "ru": "lekoach int foreign key references lekochot(siduri)\nВ таблице заказов столбец lekoach это внешний ключ, который указывает на lekochot(siduri).\nКаждое значение в lekoach должно уже быть в siduri у клиентов.\nВажно: внешний ключ связан с первичным ключом таблицы-родителя, а не с другим её столбцом.",
        "en": "lekoach int foreign key references lekochot(siduri)\nIn the orders table, the lekoach column is a foreign key that points to lekochot(siduri).\nEvery value put into lekoach must exist in the customers siduri.\nImportant: the foreign key connects to the primary key of the parent table, not to any other column there."
      },
      "why": {
        "he": "המפתח הראשי הוא ייחודי: לכל לקוח מספר משלו. לכן מספר בהזמנה מצביע בדיוק על לקוח אחד. השמות לא חייבים להיות זהים: `lekoach` בבן מצביע על `siduri` באב.",
        "ru": "Первичный ключ уникален: у каждого клиента свой номер. Поэтому номер в заказе указывает ровно на одного клиента. Имена столбцов не обязаны совпадать: lekoach у ребёнка указывает на siduri у родителя.",
        "en": "The primary key is unique: every customer has their own number. So a number in an order points to exactly one customer. The names do not have to match: lekoach in the child points to siduri in the parent."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "שמירה ברמת בסיס הנתונים מול רמת השאילתה",
        "ru": "Правило базы данных и правило запроса",
        "en": "Database level vs query level"
      },
      "text": {
        "he": "המפתח הזר נאכף ברמת בסיס הנתונים: השרת בודק אותו בכל `insert` ובכל `delete`, תמיד.\n`join` (גם `left` או `right`) עובד רק ברמת השאילתה: הוא מחבר טבלאות לקריאה בשאילתה אחת, אבל לא מונע להכניס נתונים לא נכונים.",
        "ru": "Внешний ключ проверяется на уровне базы данных: сервер проверяет его при каждом insert и каждом delete, всегда.\njoin (и left, и right) работает только на уровне запроса: он соединяет таблицы для чтения в одном запросе, но не мешает вставить неверные данные.",
        "en": "The foreign key is enforced at the database level: the server checks it on every insert and every delete, always.\njoin (left or right too) works only at the query level: it connects tables to read them in one query, but does not stop wrong data going in."
      },
      "why": {
        "he": "בלי מפתח זר אפשר להכניס הזמנה ללקוח 7 שלא קיים, ו־`inner join` פשוט לא יראה אותה: הזמנה \"יתומה\". עם מפתח זר זה בכלל לא ייכנס.",
        "ru": "Без внешнего ключа можно вставить заказ клиенту 7, которого нет, и inner join его просто не покажет: «сиротский» заказ. С внешним ключом он вообще не попадёт в таблицу.",
        "en": "Without a foreign key you can insert an order for customer 7 who does not exist, and inner join simply will not show it: an \"orphan\" order. With a foreign key it never gets in."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "שאילתה א: כל ההזמנות של `benni`",
        "ru": "Запрос א: все заказы benni",
        "en": "Query א: all orders of benni"
      },
      "text": {
        "he": "מחברים הזמנות ללקוחות לפי `hazmanot.lekoach = lekochot.siduri`, ומסננים לפי השם.\n`hazmanot.*` = כל העמודות רק של טבלת ההזמנות.\nהתוצאה: 4 הזמנות (מק\"ט `1245`, `127`, `296`, `296`), כולן עם `lekoach = 1`.",
        "ru": "Соединяем заказы с клиентами по hazmanot.lekoach = lekochot.siduri и фильтруем по имени.\nhazmanot.* = все столбцы только таблицы заказов.\nРезультат: 4 заказа (артикулы 1245, 127, 296, 296), все с lekoach = 1.",
        "en": "Join orders to customers by hazmanot.lekoach = lekochot.siduri, and filter by name.\nhazmanot.* = all columns of the orders table only.\nThe result: 4 orders (item codes 1245, 127, 296, 296), all with lekoach = 1."
      },
      "math": [
        "select hazmanot.*",
        "from hazmanot",
        "inner join lekochot",
        "on hazmanot.lekoach = lekochot.siduri",
        "where lekochot.shem = 'benni';"
      ],
      "why": {
        "he": "בטבלת ההזמנות אין שמות, רק מספרים. את השם `benni` יש רק ב־`lekochot`, ולכן צריך `join`. אפשר גם `where lekoach = 1`, אבל אז צריך לדעת מראש את המספר של `benni`.",
        "ru": "В таблице заказов нет имён, только номера. Имя benni есть только в lekochot, поэтому нужен join. Можно и where lekoach = 1, но тогда надо заранее знать номер benni.",
        "en": "The orders table has no names, only numbers. The name benni is only in lekochot, so a join is needed. where lekoach = 1 also works, but then you must know benni's number in advance."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "הזמנה ללקוח 7: שגיאה",
        "ru": "Заказ для клиента 7: ошибка",
        "en": "An order for customer 7: an error"
      },
      "text": {
        "he": "מנסים להוסיף הזמנה (מק\"ט וכמות) ללקוח מספר 7. אבל יש רק לקוחות 1 עד 5.\nתהיה שגיאה, והשורה לא תיכנס. ב־`SQL Server` זו שגיאה 547: `The INSERT statement conflicted with the FOREIGN KEY constraint`.",
        "ru": "Пробуем добавить заказ (артикул и количество) клиенту номер 7. Но клиентов только с 1 по 5.\nБудет ошибка, и строка не вставится. В SQL Server это ошибка 547: The INSERT statement conflicted with the FOREIGN KEY constraint.",
        "en": "We try to add an order (item code and quantity) for customer number 7. But there are only customers 1 to 5.\nThere will be an error, and the row will not go in. In SQL Server it is error 547: The INSERT statement conflicted with the FOREIGN KEY constraint."
      },
      "math": [
        "insert into hazmanot values",
        "(1245, 5, 7);"
      ],
      "why": {
        "he": "זה בדיוק התפקיד של המפתח הזר: לא לתת להזמנה להצביע על לקוח שלא קיים.",
        "ru": "В этом и есть работа внешнего ключа: не дать заказу указывать на несуществующего клиента.",
        "en": "That is exactly the job of the foreign key: not letting an order point to a customer who does not exist."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "שם לקוח וכמה הזמנות יש לו",
        "ru": "Имя клиента и сколько у него заказов",
        "en": "Customer name and how many orders"
      },
      "text": {
        "he": "`count(*)` סופר שורות, ו־`group by lekochot.shem` סופר לכל שם בנפרד.\nהתוצאה: `adi 2`, `benni 4`, `zachi 3`.\n`oren` ו־`maya` לא מופיעים: אין להם הזמנות, ו־`inner join` מחזיר רק מה שמתאים בשתי הטבלאות.",
        "ru": "count(*) считает строки, а group by lekochot.shem считает отдельно для каждого имени.\nРезультат: adi 2, benni 4, zachi 3.\noren и maya не появляются: у них нет заказов, а inner join возвращает только то, что совпало в обеих таблицах.",
        "en": "count(*) counts rows, and group by lekochot.shem counts per name separately.\nThe result: adi 2, benni 4, zachi 3.\noren and maya do not appear: they have no orders, and inner join returns only what matches in both tables."
      },
      "math": [
        "select lekochot.shem, count(*)",
        "from lekochot",
        "inner join hazmanot",
        "on hazmanot.lekoach = lekochot.siduri",
        "group by lekochot.shem;"
      ],
      "why": {
        "he": "קודם ה־`join` בונה שורה לכל הזמנה עם שם הלקוח שלה (9 שורות). ואז `group by` מחלק אותן לפי שם וסופר כל קבוצה. כל עמודה ב־`select` שאינה בתוך `count` חייבת להופיע ב־`group by`.",
        "ru": "Сначала join строит строку на каждый заказ с именем его клиента (9 строк). Потом group by делит их по имени и считает каждую группу. Каждый столбец в select, который не внутри count, должен быть в group by.",
        "en": "First the join builds a row per order with its customer name (9 rows). Then group by splits them by name and counts each group. Every column in select that is not inside count must be in group by."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "מחיקת לקוח שיש לו הזמנות: שגיאה",
        "ru": "Удалить клиента с заказами: ошибка",
        "en": "Deleting a customer with orders: an error"
      },
      "text": {
        "he": "מנסים למחוק את `benni`, שיש לו 4 הזמנות.\nתהיה שגיאה: אי אפשר למחוק לקוח שיש לו הזמנות, בגלל המפתח הזר. ב־`SQL Server`: `The DELETE statement conflicted with the REFERENCE constraint`.\nלקוח בלי הזמנות (`oren`, `maya`) אפשר למחוק בלי בעיה.",
        "ru": "Пробуем удалить benni, у которого 4 заказа.\nБудет ошибка: нельзя удалить клиента, у которого есть заказы, из-за внешнего ключа. В SQL Server: The DELETE statement conflicted with the REFERENCE constraint.\nКлиента без заказов (oren, maya) удалить можно без проблем.",
        "en": "We try to delete benni, who has 4 orders.\nThere will be an error: you cannot delete a customer who has orders, because of the foreign key. In SQL Server: The DELETE statement conflicted with the REFERENCE constraint.\nA customer without orders (oren, maya) can be deleted with no problem."
      },
      "math": [
        "delete from lekochot",
        "where shem = 'benni';"
      ],
      "why": {
        "he": "אם `benni` יימחק, 4 הזמנות יצביעו על לקוח 1 שכבר לא קיים. המפתח הזר שומר על זה גם מהצד של האב. כדי למחוק אותו, קודם מוחקים את ההזמנות שלו, ואז אותו.",
        "ru": "Если удалить benni, 4 заказа будут указывать на клиента 1, которого уже нет. Внешний ключ защищает и со стороны родителя. Чтобы удалить его, сначала удаляют его заказы, а потом его.",
        "en": "If benni were deleted, 4 orders would point to customer 1 who no longer exists. The foreign key guards this from the parent side too. To delete him, first delete his orders, then him."
      }
    },
    {
      "kind": "tip",
      "title": {
        "he": "סדר יצירה ומחיקה של טבלאות",
        "ru": "Порядок создания и удаления таблиц",
        "en": "The order of creating and dropping tables"
      },
      "text": {
        "he": "יוצרים קודם את טבלת האב (`lekochot`), ואז את הבן (`hazmanot`): אי אפשר להצביע על טבלה שעוד לא קיימת.\nמוחקים (`drop table`) בסדר הפוך: קודם `hazmanot`, ואז `lekochot`.",
        "ru": "Сначала создаём таблицу-родителя (lekochot), потом ребёнка (hazmanot): нельзя указывать на таблицу, которой ещё нет.\nУдаляем (drop table) в обратном порядке: сначала hazmanot, потом lekochot.",
        "en": "Create the parent table (lekochot) first, then the child (hazmanot): you cannot point to a table that does not exist yet.\nDrop (drop table) in the reverse order: first hazmanot, then lekochot."
      },
      "math": [
        "drop table if exists hazmanot;",
        "drop table if exists lekochot;"
      ],
      "why": {
        "he": "`drop table lekochot` כשעדיין יש `hazmanot` שמצביעה עליה נותן שגיאה ב־`SQL Server`, מאותה סיבה כמו מחיקת לקוח עם הזמנות.",
        "ru": "drop table lekochot, пока есть hazmanot, которая на неё указывает, в SQL Server даёт ошибку по той же причине, что и удаление клиента с заказами.",
        "en": "drop table lekochot while hazmanot still points to it gives an error in SQL Server, for the same reason as deleting a customer with orders."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "מפתח זר",
        "ru": "Внешний ключ",
        "en": "Foreign key"
      },
      "text": {
        "he": "עמודה בבן שמצביעה על המפתח הראשי של האב.",
        "ru": "Столбец ребёнка, который указывает на первичный ключ родителя.",
        "en": "A child column that points to the parent primary key."
      }
    },
    {
      "title": {
        "he": "`insert` לא קיים",
        "ru": "insert несуществующего",
        "en": "insert a missing one"
      },
      "text": {
        "he": "הזמנה ללקוח שלא קיים → שגיאה.",
        "ru": "Заказ несуществующему клиенту → ошибка.",
        "en": "An order for a missing customer → error."
      }
    },
    {
      "title": {
        "he": "`delete` אב",
        "ru": "delete родителя",
        "en": "delete a parent"
      },
      "text": {
        "he": "לקוח עם הזמנות → שגיאה. קודם מוחקים את ההזמנות.",
        "ru": "Клиент с заказами → ошибка. Сначала удаляют заказы.",
        "en": "A customer with orders → error. Delete the orders first."
      }
    },
    {
      "title": {
        "he": "`count` + `group by`",
        "ru": "count + group by",
        "en": "count + group by"
      },
      "text": {
        "he": "ספירה לכל לקוח בנפרד.",
        "ru": "Подсчёт для каждого клиента отдельно.",
        "en": "A count for each customer separately."
      }
    }
  ],
  "tasks": {
    "groups": {
      "q": {
        "he": "השאלות מהלוח",
        "ru": "Вопросы с доски",
        "en": "Board questions"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "q",
        "label": {
          "he": "ההזמנות של בני",
          "ru": "Заказы benni",
          "en": "Benni's orders"
        },
        "kind": "number",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nכמה שורות תחזיר השאילתה?\n```\nselect hazmanot.*\nfrom hazmanot\ninner join lekochot\non hazmanot.lekoach = lekochot.siduri\nwhere lekochot.shem = 'benni';\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nСколько строк вернёт запрос?\n```\nselect hazmanot.*\nfrom hazmanot\ninner join lekochot\non hazmanot.lekoach = lekochot.siduri\nwhere lekochot.shem = 'benni';\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nHow many rows does the query return?\n```\nselect hazmanot.*\nfrom hazmanot\ninner join lekochot\non hazmanot.lekoach = lekochot.siduri\nwhere lekochot.shem = 'benni';\n```"
        },
        "example": {
          "he": "עם `where lekochot.shem = 'adi'` (מספר 2) יש 2 שורות.",
          "ru": "С where lekochot.shem = 'adi' (номер 2) будет 2 строки.",
          "en": "With where lekochot.shem = 'adi' (number 2) there are 2 rows."
        },
        "answer": {
          "value": "4"
        },
        "hints": [
          {
            "he": "מה המספר של `benni` ב־`lekochot`?",
            "ru": "Какой номер у benni в lekochot?",
            "en": "What is benni's number in lekochot?"
          },
          {
            "he": "ספרו הזמנות עם `lekoach = 1`.",
            "ru": "Посчитай заказы с lekoach = 1.",
            "en": "Count orders with lekoach = 1."
          }
        ],
        "solution": [
          {
            "he": "`benni` ראשון ב־`insert` → `siduri = 1`",
            "ru": "benni первый в insert → siduri = 1",
            "en": "benni is first in the insert → siduri = 1"
          },
          "(1245, 8, 1), (127, 2, 1), (296, 11, 1), (296, 97, 1)",
          {
            "he": "תשובה: 4",
            "ru": "Ответ: 4",
            "en": "Answer: 4"
          }
        ]
      },
      {
        "id": "t2",
        "group": "q",
        "label": {
          "he": "הזמנה ללקוח שבע",
          "ru": "Заказ клиенту 7",
          "en": "Order for customer 7"
        },
        "kind": "choice",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nמה יקרה כשמריצים את זה?\n```\ninsert into hazmanot values\n(1245, 5, 7);\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nЧто будет, если это выполнить?\n```\ninsert into hazmanot values\n(1245, 5, 7);\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nWhat happens when you run this?\n```\ninsert into hazmanot values\n(1245, 5, 7);\n```"
        },
        "options": [
          {
            "he": "נוספת הזמנה עשירית",
            "ru": "добавится десятый заказ",
            "en": "a tenth order is added"
          },
          {
            "he": "שגיאה, השורה לא נכנסת",
            "ru": "ошибка, строка не вставится",
            "en": "an error, the row does not go in"
          },
          {
            "he": "נוסף גם לקוח 7",
            "ru": "добавится и клиент 7",
            "en": "customer 7 is added too"
          }
        ],
        "example": {
          "he": "`insert into hazmanot values (1245, 5, 4);` עובר: לקוח 4 (`oren`) קיים.",
          "ru": "insert into hazmanot values (1245, 5, 4); пройдёт: клиент 4 (oren) есть.",
          "en": "insert into hazmanot values (1245, 5, 4); works: customer 4 (oren) exists."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "יש לקוח שה־`siduri` שלו 7?",
            "ru": "Есть клиент с siduri 7?",
            "en": "Is there a customer with siduri 7?"
          },
          {
            "he": "מה המפתח הזר בודק ב־`insert`?",
            "ru": "Что проверяет внешний ключ при insert?",
            "en": "What does the foreign key check on insert?"
          }
        ],
        "solution": [
          {
            "he": "ב־`lekochot` יש רק 1 עד 5",
            "ru": "В lekochot только 1–5",
            "en": "lekochot has only 1 to 5"
          },
          {
            "he": "`lekoach` הוא מפתח זר → 7 חייב להיות קיים",
            "ru": "lekoach внешний ключ → 7 должен существовать",
            "en": "lekoach is a foreign key → 7 must exist"
          },
          {
            "he": "תשובה: שגיאה, השורה לא נכנסת",
            "ru": "Ответ: ошибка, строка не вставится",
            "en": "Answer: an error, the row does not go in"
          }
        ]
      },
      {
        "id": "t3",
        "group": "q",
        "label": {
          "he": "כמה הזמנות לכל לקוח",
          "ru": "Сколько заказов у каждого",
          "en": "Orders per customer"
        },
        "kind": "number",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nמה יודפס ליד `zachi`?\n```\nselect lekochot.shem, count(*)\nfrom lekochot\ninner join hazmanot\non hazmanot.lekoach = lekochot.siduri\ngroup by lekochot.shem;\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nЧто будет рядом с zachi?\n```\nselect lekochot.shem, count(*)\nfrom lekochot\ninner join hazmanot\non hazmanot.lekoach = lekochot.siduri\ngroup by lekochot.shem;\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nWhat is printed next to zachi?\n```\nselect lekochot.shem, count(*)\nfrom lekochot\ninner join hazmanot\non hazmanot.lekoach = lekochot.siduri\ngroup by lekochot.shem;\n```"
        },
        "example": {
          "he": "ליד `adi` (מספר 2) יודפס 2: `(1202, 15, 2)`, `(1245, 100, 2)`.",
          "ru": "Рядом с adi (номер 2) будет 2: (1202, 15, 2), (1245, 100, 2).",
          "en": "Next to adi (number 2) it prints 2: (1202, 15, 2), (1245, 100, 2)."
        },
        "answer": {
          "value": "3"
        },
        "hints": [
          {
            "he": "המספר של `zachi` הוא 3. ספרו הזמנות עם `lekoach = 3`.",
            "ru": "Номер zachi 3. Посчитай заказы с lekoach = 3.",
            "en": "zachi's number is 3. Count orders with lekoach = 3."
          }
        ],
        "solution": [
          "(1245, 93, 3), (1277, 4, 3), (1220, 601, 3)",
          {
            "he": "תשובה: 3",
            "ru": "Ответ: 3",
            "en": "Answer: 3"
          }
        ]
      },
      {
        "id": "t4",
        "group": "q",
        "label": {
          "he": "מחיקת לקוח",
          "ru": "Удаление клиента",
          "en": "Deleting a customer"
        },
        "kind": "choice",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nמה יקרה כשמריצים את זה?\n```\ndelete from lekochot\nwhere shem = 'benni';\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nЧто будет, если это выполнить?\n```\ndelete from lekochot\nwhere shem = 'benni';\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nWhat happens when you run this?\n```\ndelete from lekochot\nwhere shem = 'benni';\n```"
        },
        "options": [
          {
            "he": "`benni` נמחק, ההזמנות נשארות",
            "ru": "benni удалится, заказы останутся",
            "en": "benni is deleted, the orders stay"
          },
          {
            "he": "`benni` וההזמנות שלו נמחקים",
            "ru": "удалятся benni и его заказы",
            "en": "benni and his orders are deleted"
          },
          {
            "he": "שגיאה, שום דבר לא נמחק",
            "ru": "ошибка, ничего не удалится",
            "en": "an error, nothing is deleted"
          }
        ],
        "example": {
          "he": "`delete from lekochot where shem = 'maya';` עובר: ל־`maya` אין הזמנות.",
          "ru": "delete from lekochot where shem = 'maya'; пройдёт: у maya нет заказов.",
          "en": "delete from lekochot where shem = 'maya'; works: maya has no orders."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "יש הזמנות שמצביעות על `benni`?",
            "ru": "Есть заказы, которые указывают на benni?",
            "en": "Are there orders that point to benni?"
          }
        ],
        "solution": [
          {
            "he": "ל־`benni` (1) יש 4 הזמנות",
            "ru": "У benni (1) 4 заказа",
            "en": "benni (1) has 4 orders"
          },
          {
            "he": "מחיקה תשאיר אותן בלי לקוח → המפתח הזר עוצר",
            "ru": "Удаление оставит их без клиента → внешний ключ не даст",
            "en": "Deleting would leave them without a customer → the foreign key stops it"
          },
          {
            "he": "תשובה: שגיאה, שום דבר לא נמחק",
            "ru": "Ответ: ошибка, ничего не удалится",
            "en": "Answer: an error, nothing is deleted"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "ספירה אחרי שגיאה",
          "ru": "Подсчёт после ошибки",
          "en": "Counting after an error"
        },
        "kind": "number",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nמה יודפס?\n```\ninsert into hazmanot values\n(1245, 5, 7);\nselect count(*) from hazmanot;\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nЧто выведется?\n```\ninsert into hazmanot values\n(1245, 5, 7);\nselect count(*) from hazmanot;\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nWhat is printed?\n```\ninsert into hazmanot values\n(1245, 5, 7);\nselect count(*) from hazmanot;\n```"
        },
        "example": {
          "he": "עם `(1245, 5, 2)` במקום: `adi` קיים, ה־`insert` עובר, ויודפס 10.",
          "ru": "С (1245, 5, 2) вместо этого: adi есть, insert проходит, выведется 10.",
          "en": "With (1245, 5, 2) instead: adi exists, the insert works, and it prints 10."
        },
        "answer": {
          "value": "9"
        },
        "hints": [
          {
            "he": "ה־`insert` הצליח?",
            "ru": "insert прошёл?",
            "en": "Did the insert succeed?"
          }
        ],
        "solution": [
          {
            "he": "לקוח 7 לא קיים → `insert` נכשל",
            "ru": "Клиента 7 нет → insert не прошёл",
            "en": "Customer 7 does not exist → the insert fails"
          },
          {
            "he": "נשארו 9 ההזמנות",
            "ru": "Остались 9 заказов",
            "en": "The 9 orders remain"
          },
          {
            "he": "תשובה: 9",
            "ru": "Ответ: 9",
            "en": "Answer: 9"
          }
        ]
      },
      {
        "id": "a2",
        "level": 1,
        "label": {
          "he": "איזו הוספה נכשלת",
          "ru": "Какая вставка не пройдёт",
          "en": "Which insert fails"
        },
        "kind": "choice",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nאיזו פקודה תיתן שגיאה?",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nКакая команда даст ошибку?",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nWhich command gives an error?"
        },
        "options": [
          "insert into hazmanot values (1245, 5, 3);",
          "insert into hazmanot values (1245, 5, 5);",
          "insert into hazmanot values (1245, 5, 6);"
        ],
        "example": {
          "he": "`(296, 1, 1)` עובר, `(296, 1, 0)` נכשל: אין לקוח 0.",
          "ru": "(296, 1, 1) пройдёт, (296, 1, 0) нет: клиента 0 нет.",
          "en": "(296, 1, 1) works, (296, 1, 0) fails: there is no customer 0."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "אילו מספרי לקוחות קיימים?",
            "ru": "Какие номера клиентов есть?",
            "en": "Which customer numbers exist?"
          }
        ],
        "solution": [
          {
            "he": "לקוחות 1 עד 5 קיימים",
            "ru": "Клиенты 1–5 есть",
            "en": "Customers 1 to 5 exist"
          },
          {
            "he": "3 ✅, 5 ✅, 6 ❌",
            "ru": "3 ✅, 5 ✅, 6 ❌",
            "en": "3 ✅, 5 ✅, 6 ❌"
          },
          {
            "he": "תשובה: ההזמנה ללקוח 6",
            "ru": "Ответ: заказ клиенту 6",
            "en": "Answer: the order for customer 6"
          }
        ]
      },
      {
        "id": "a3",
        "level": 2,
        "label": {
          "he": "מחיקת לקוח בלי הזמנות",
          "ru": "Удаление клиента без заказов",
          "en": "Deleting a customer with no orders"
        },
        "kind": "number",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nמה יודפס?\n```\ndelete from lekochot\nwhere shem = 'oren';\nselect count(*) from lekochot;\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nЧто выведется?\n```\ndelete from lekochot\nwhere shem = 'oren';\nselect count(*) from lekochot;\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nWhat is printed?\n```\ndelete from lekochot\nwhere shem = 'oren';\nselect count(*) from lekochot;\n```"
        },
        "example": {
          "he": "עם `zachi` במקום: יש לו הזמנות, שגיאה, ויודפס 5.",
          "ru": "С zachi вместо: у него есть заказы, ошибка, выведется 5.",
          "en": "With zachi instead: he has orders, error, and it prints 5."
        },
        "answer": {
          "value": "4"
        },
        "hints": [
          {
            "he": "יש הזמנה עם `lekoach = 4`?",
            "ru": "Есть заказ с lekoach = 4?",
            "en": "Is there an order with lekoach = 4?"
          }
        ],
        "solution": [
          {
            "he": "`oren` = 4, אין לו הזמנות",
            "ru": "oren = 4, заказов нет",
            "en": "oren = 4, no orders"
          },
          {
            "he": "המחיקה עוברת: 5 − 1",
            "ru": "Удаление проходит: 5 − 1",
            "en": "The delete works: 5 − 1"
          },
          {
            "he": "תשובה: 4",
            "ru": "Ответ: 4",
            "en": "Answer: 4"
          }
        ]
      },
      {
        "id": "a4",
        "level": 2,
        "label": {
          "he": "סכום הכמויות של בני",
          "ru": "Сумма количеств benni",
          "en": "Benni's total quantity"
        },
        "kind": "number",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nמה יודפס?\n```\nselect sum(hazmanot.kamut)\nfrom hazmanot\ninner join lekochot\non hazmanot.lekoach = lekochot.siduri\nwhere lekochot.shem = 'benni';\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nЧто выведется?\n```\nselect sum(hazmanot.kamut)\nfrom hazmanot\ninner join lekochot\non hazmanot.lekoach = lekochot.siduri\nwhere lekochot.shem = 'benni';\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nWhat is printed?\n```\nselect sum(hazmanot.kamut)\nfrom hazmanot\ninner join lekochot\non hazmanot.lekoach = lekochot.siduri\nwhere lekochot.shem = 'benni';\n```"
        },
        "example": {
          "he": "ל־`adi`: `15 + 100 = 115`.",
          "ru": "У adi: 15 + 100 = 115.",
          "en": "For adi: 15 + 100 = 115."
        },
        "answer": {
          "value": "118"
        },
        "hints": [
          {
            "he": "אילו הזמנות של לקוח 1? מה ה־`kamut` בכל אחת?",
            "ru": "Какие заказы у клиента 1? Какой kamut в каждом?",
            "en": "Which orders are customer 1's? What is kamut in each?"
          }
        ],
        "solution": [
          "kamut: 8, 2, 11, 97",
          "8 + 2 + 11 + 97 = 118",
          {
            "he": "תשובה: 118",
            "ru": "Ответ: 118",
            "en": "Answer: 118"
          }
        ]
      },
      {
        "id": "a5",
        "level": 2,
        "label": {
          "he": "לקוחות בלי הזמנות",
          "ru": "Клиенты без заказов",
          "en": "Customers with no orders"
        },
        "kind": "number",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nכמה שמות תחזיר השאילתה?\n```\nselect lekochot.shem\nfrom lekochot\nleft join hazmanot\non hazmanot.lekoach = lekochot.siduri\nwhere hazmanot.siduri is null;\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nСколько имён вернёт запрос?\n```\nselect lekochot.shem\nfrom lekochot\nleft join hazmanot\non hazmanot.lekoach = lekochot.siduri\nwhere hazmanot.siduri is null;\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nHow many names does the query return?\n```\nselect lekochot.shem\nfrom lekochot\nleft join hazmanot\non hazmanot.lekoach = lekochot.siduri\nwhere hazmanot.siduri is null;\n```"
        },
        "example": {
          "he": "עם `inner join` במקום `left join`, השאילתה הזאת תחזיר 0 שורות.",
          "ru": "С inner join вместо left join этот запрос вернёт 0 строк.",
          "en": "With inner join instead of left join this query returns 0 rows."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "`left join` משאיר את כל הלקוחות. למי אין התאמה?",
            "ru": "left join оставляет всех клиентов. У кого нет пары?",
            "en": "left join keeps all customers. Who has no match?"
          }
        ],
        "solution": [
          {
            "he": "ל־`oren` ול־`maya` אין הזמנות → `hazmanot.siduri` הוא `NULL`",
            "ru": "У oren и maya нет заказов → hazmanot.siduri = NULL",
            "en": "oren and maya have no orders → hazmanot.siduri is NULL"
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
        "level": 3,
        "label": {
          "he": "למחוק את בני נכון",
          "ru": "Удалить benni правильно",
          "en": "Delete benni the right way"
        },
        "kind": "number",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nמה יודפס?\n```\ndelete from hazmanot\nwhere lekoach = 1;\ndelete from lekochot\nwhere shem = 'benni';\nselect count(*) from hazmanot;\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nЧто выведется?\n```\ndelete from hazmanot\nwhere lekoach = 1;\ndelete from lekochot\nwhere shem = 'benni';\nselect count(*) from hazmanot;\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nWhat is printed?\n```\ndelete from hazmanot\nwhere lekoach = 1;\ndelete from lekochot\nwhere shem = 'benni';\nselect count(*) from hazmanot;\n```"
        },
        "example": {
          "he": "ל־`adi` (2 הזמנות): קודם `delete from hazmanot where lekoach = 2`, יישארו 7, ואז מוחקים את `adi`.",
          "ru": "Для adi (2 заказа): сначала delete from hazmanot where lekoach = 2, останется 7, потом удаляем adi.",
          "en": "For adi (2 orders): first delete from hazmanot where lekoach = 2, 7 remain, then delete adi."
        },
        "answer": {
          "value": "5"
        },
        "hints": [
          {
            "he": "אחרי המחיקה הראשונה, יש עוד הזמנות של `benni`?",
            "ru": "После первого удаления остались заказы benni?",
            "en": "After the first delete, are any of benni's orders left?"
          },
          {
            "he": "אז המחיקה השנייה עוברת?",
            "ru": "Тогда второе удаление пройдёт?",
            "en": "So does the second delete work?"
          }
        ],
        "solution": [
          {
            "he": "מוחקים 4 הזמנות של לקוח 1: `9 − 4 = 5`",
            "ru": "Удаляем 4 заказа клиента 1: 9 − 4 = 5",
            "en": "Delete customer 1's 4 orders: 9 − 4 = 5"
          },
          {
            "he": "עכשיו אין הזמנות שמצביעות על `benni` → נמחק",
            "ru": "Теперь на benni ничего не указывает → удаляется",
            "en": "Now nothing points to benni → deleted"
          },
          {
            "he": "תשובה: 5",
            "ru": "Ответ: 5",
            "en": "Answer: 5"
          }
        ]
      },
      {
        "id": "a7",
        "level": 2,
        "label": {
          "he": "לקוחות עם הרבה הזמנות",
          "ru": "Клиенты с многими заказами",
          "en": "Customers with many orders"
        },
        "kind": "number",
        "text": {
          "he": "הנתונים: הטבלאות `lekochot` ו־`hazmanot` מהשיעור (בשלב הראשון).\nכמה שורות תחזיר השאילתה?\n```\nselect lekochot.shem, count(*)\nfrom lekochot\ninner join hazmanot\non hazmanot.lekoach = lekochot.siduri\ngroup by lekochot.shem\nhaving count(*) >= 3;\n```",
          "ru": "Данные: таблицы lekochot и hazmanot с урока (в первом шаге).\nСколько строк вернёт запрос?\n```\nselect lekochot.shem, count(*)\nfrom lekochot\ninner join hazmanot\non hazmanot.lekoach = lekochot.siduri\ngroup by lekochot.shem\nhaving count(*) >= 3;\n```",
          "en": "Data: the lekochot and hazmanot tables from class (in the first step).\nHow many rows does the query return?\n```\nselect lekochot.shem, count(*)\nfrom lekochot\ninner join hazmanot\non hazmanot.lekoach = lekochot.siduri\ngroup by lekochot.shem\nhaving count(*) >= 3;\n```"
        },
        "example": {
          "he": "עם `having count(*) > 3` נשאר רק `benni`: שורה אחת.",
          "ru": "С having count(*) > 3 останется только benni: одна строка.",
          "en": "With having count(*) > 3 only benni is left: one row."
        },
        "answer": {
          "value": "2"
        },
        "hints": [
          {
            "he": "קודם הספירה לכל לקוח (כמו בשיעור), ואז `having` מסנן קבוצות.",
            "ru": "Сначала подсчёт по клиентам (как на уроке), потом having фильтрует группы.",
            "en": "First the count per customer (as in class), then having filters the groups."
          }
        ],
        "solution": [
          "adi 2 ❌, benni 4 ✅, zachi 3 ✅",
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
