/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every register value in this file was checked with a small 8086 MOV/ADD/SUB simulator (Python). */
window.LESSONS = window.LESSONS || {};
window.LESSONS["computer-2026-11-26"] = {
  "id": "computer-2026-11-26",
  "subject": "computer",
  "date": "2026-11-26",
  "title": {
    "he": "`emu8086`: רגיסטרים, כתובות בזיכרון ו־`MOV`",
    "ru": "emu8086: регистры, адреса в памяти и MOV",
    "en": "emu8086: registers, memory addresses and MOV"
  },
  "summary": {
    "he": "פתיחת `emu8086` עם תבנית `COM`, כתובות בזיכרון ו־`[SI]` מול `SI`, חמשת סוגי ההעברה של `MOV`, תרגיל הטבלה (`mov ax, 1234h` ...), והחלפת ערכים בעזרת משתנה עזר וגם בין שני רגיסטרים.",
    "ru": "Запуск emu8086 с шаблоном COM, адреса в памяти и [SI] против SI, пять видов пересылки MOV, упражнение-таблица (mov ax, 1234h ...) и обмен значениями через вспомогательную переменную и между двумя регистрами.",
    "en": "Opening emu8086 with the COM template, memory addresses and [SI] vs SI, the five kinds of MOV transfer, the table exercise (mov ax, 1234h ...), and swapping values with a helper variable and between two registers."
  },
  "timeline": [
    {
      "kind": "talk",
      "title": {
        "he": "פותחים את `emu8086`",
        "ru": "Открываем emu8086",
        "en": "Opening emu8086"
      },
      "text": {
        "he": "`emu8086` הוא אמולטור: תוכנה שמדמה את המעבד `8086` על המחשב שלנו. בחלון הפתיחה לוחצים `new`, ובוחרים `COM template` (הקובץ הפשוט), ואז `OK`.\nבאמולטור רואים את הרגיסטרים משתנים אחרי כל פקודה.",
        "ru": "emu8086 это эмулятор: программа, которая изображает процессор 8086 на нашем компьютере. В окне приветствия нажимаем new, выбираем COM template (простой файл) и OK.\nВ эмуляторе видно, как меняются регистры после каждой команды.",
        "en": "emu8086 is an emulator: a program that imitates the 8086 processor on our computer. In the welcome window click new, choose COM template (the simple file) and OK.\nIn the emulator you see the registers change after every command."
      },
      "why": {
        "he": "כך בודקים תשובה של טבלה בלי לנחש: מריצים צעד אחרי צעד (`single step`) ומשווים את הרגיסטרים.",
        "ru": "Так можно проверить ответ таблицы, не угадывая: запускаем по шагу (single step) и сравниваем регистры.",
        "en": "This way you check a table answer without guessing: run step by step (single step) and compare the registers."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "כתובות בזיכרון",
        "ru": "Адреса в памяти",
        "en": "Memory addresses"
      },
      "text": {
        "he": "לכל משתנה יש כתובת בזיכרון, כמו מספר של תא. בלוח: `a = 5` בכתובת אחת, `b = 131` בכתובת אחרת.\nההבדל החשוב: `SI` בלי סוגריים זה המספר שבתוך הרגיסטר, כלומר הכתובת. `[SI]` בסוגריים זה התוכן של התא שהרגיסטר מצביע עליו.",
        "ru": "У каждой переменной есть адрес в памяти, как номер ячейки. На доске: a = 5 по одному адресу, b = 131 по другому.\nГлавное отличие: SI без скобок это число внутри регистра, то есть адрес. [SI] в скобках это содержимое ячейки, на которую регистр указывает.",
        "en": "Every variable has an address in memory, like a cell number. On the board: a = 5 at one address, b = 131 at another.\nThe key difference: SI without brackets is the number inside the register, that is the address. [SI] in brackets is the content of the cell the register points to."
      },
      "math": [
        "mov si, 300h      ; SI = 300h (an address)",
        "mov al, 5h",
        "mov [si], al      ; cell 300h = 05",
        "mov bl, [si]      ; BL = content of cell 300h = 05"
      ],
      "why": {
        "he": "הסוגריים אומרים \"לך לכתובת הזאת וקח מה שיש שם\". בתוך סוגריים מותר רק `BX`, `SI`, `DI` (בשיעור 10.12 חזרנו על זה).",
        "ru": "Скобки говорят «иди по этому адресу и возьми то, что там лежит». В скобках можно только BX, SI, DI (на уроке 10.12 повторили это).",
        "en": "Brackets say \"go to this address and take what is there\". Only BX, SI, DI are allowed in brackets (repeated on 10.12)."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "סוגי ההעברה של `MOV`",
        "ru": "Виды пересылки MOV",
        "en": "The kinds of MOV transfer"
      },
      "text": {
        "he": "מהשקף \"סיכום סוגי ההעברות האפשריות\":\n`mov register, register`\n`mov register, constant`\n`mov register, memory`\n`mov memory, register`\n`mov memory, constant`\nאין `mov memory, memory`.",
        "ru": "Со слайда «Сводка возможных видов пересылки»:\nmov register, register\nmov register, constant\nmov register, memory\nmov memory, register\nmov memory, constant\nmov memory, memory нет.",
        "en": "From the slide \"summary of the possible transfers\":\nmov register, register\nmov register, constant\nmov register, memory\nmov memory, register\nmov memory, constant\nThere is no mov memory, memory."
      },
      "math": [
        "mov ax, bx        ; register, register",
        "mov al, 5h        ; register, constant",
        "mov al, [si]      ; register, memory",
        "mov [si], al      ; memory, register",
        "mov [si], 8Fh     ; memory, constant",
        "mov [si], [di]    ; ❌ memory, memory"
      ],
      "why": {
        "he": "המעבד לא מעתיק מתא לתא ישירות. רוצים מזיכרון לזיכרון? עוברים דרך רגיסטר: קודם לרגיסטר, ואז ממנו לתא. וגם הגודל משני הצדדים חייב להיות שווה (8 עם 8, 16 עם 16).",
        "ru": "Процессор не копирует из ячейки в ячейку напрямую. Нужно из памяти в память? Через регистр: сначала в регистр, потом из него в ячейку. И размер слева и справа должен совпадать (8 с 8, 16 с 16).",
        "en": "The processor does not copy cell to cell directly. Need memory to memory? Go through a register: first into a register, then from it into the cell. And the size on both sides must match (8 with 8, 16 with 16)."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגיל: השלימו את הטבלה",
        "ru": "Упражнение: заполни таблицу",
        "en": "Exercise: complete the table"
      },
      "text": {
        "he": "לכל שורת קוד כותבים מה יש בכל רגיסטר. כלל: כתיבה ל־`AL` משנה רק את החצי הימני של `AX`, ו־`AH` נשאר.\nאחרי `mov ax, 1234h`: `AH = 12`, `AL = 34`. אחרי `mov al, 0ABh`: `AX = 12ABh`.\nמספר שמתחיל באות (`ABh`) כותבים עם `0` לפניו: `0ABh`, אחרת האסמבלר חושב שזה שם.",
        "ru": "Для каждой строки кода пишем, что лежит в каждом регистре. Правило: запись в AL меняет только правую половину AX, а AH остаётся.\nПосле mov ax, 1234h: AH = 12, AL = 34. После mov al, 0ABh: AX = 12ABh.\nЧисло, которое начинается с буквы (ABh), пишут с 0 впереди: 0ABh, иначе ассемблер думает, что это имя.",
        "en": "For each code line write what is in each register. Rule: writing AL changes only the right half of AX, and AH stays.\nAfter mov ax, 1234h: AH = 12, AL = 34. After mov al, 0ABh: AX = 12ABh.\nA number that starts with a letter (ABh) is written with a 0 in front: 0ABh, otherwise the assembler thinks it is a name."
      },
      "math": [
        "mov ax, 1234h    ; AX = 1234h",
        "mov al, 0ABh     ; AX = 12ABh",
        "mov bx, 0ABCDh   ; BX = ABCDh",
        "mov ch, 0EEh     ; CH = EEh",
        "mov dl, 0BBh     ; DL = BBh",
        "mov dh, ch       ; DX = EEBBh",
        "mov ah, dl       ; AX = BBABh",
        "mov cx, bx       ; CX = ABCDh"
      ],
      "why": {
        "he": "`AX` הוא שני חצאים: `AH` משמאל ו־`AL` מימין. כל פקודה נוגעת רק במה שכתוב בה, ולכן מה שלא נכתב נשאר מהשורה הקודמת.",
        "ru": "AX это две половины: AH слева и AL справа. Каждая команда трогает только то, что в ней написано, поэтому остальное остаётся со строки выше.",
        "en": "AX is two halves: AH on the left and AL on the right. Each command touches only what it names, so the rest stays from the line above."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "החלפת ערכים עם משתנה עזר",
        "ru": "Обмен значений через вспомогательную переменную",
        "en": "Swapping values with a helper variable"
      },
      "text": {
        "he": "רוצים להחליף בין `A = 10` ל־`B = 5`. אם כותבים `A = B` מיד, ה־`10` נמחק. לכן קודם שומרים אותו במשתנה עזר `C` (`temp`):\n`C = A`, אחר כך `A = B`, ואז `B = C`.",
        "ru": "Хотим поменять A = 10 и B = 5. Если сразу написать A = B, число 10 сотрётся. Поэтому сначала сохраняем его во вспомогательную переменную C (temp):\nC = A, потом A = B, потом B = C.",
        "en": "We want to swap A = 10 and B = 5. If you write A = B at once, the 10 is erased. So first save it in a helper variable C (temp):\nC = A, then A = B, then B = C."
      },
      "math": [
        "C = A     ; C = 10",
        "A = B     ; A = 5",
        "B = C     ; B = 10"
      ],
      "why": {
        "he": "זה כמו להחליף תוכן של שתי כוסות: צריך כוס שלישית ריקה. אותו רעיון בדיוק משמש גם ב־`Java`.",
        "ru": "Как поменять содержимое двух стаканов: нужен третий пустой. Ровно та же идея работает и в Java.",
        "en": "Like swapping the contents of two cups: you need a third empty cup. The exact same idea works in Java."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "החלפה בין שני רגיסטרים",
        "ru": "Обмен между двумя регистрами",
        "en": "Swapping between two registers"
      },
      "text": {
        "he": "בלוח: להחלפה בין 2 רגיסטרים בוחרים רגיסטר עזר באותו גודל (8 ביטים עם 8, 16 עם 16).\nהתרגיל מהמחברת: `AH = 12h`, `AL = 30h`, ומחליפים ביניהם דרך `BH`.\nבלוח נכתב גם `switch`: ב־`8086` יש לזה פקודה מוכנה, `XCHG` (ההערה שלי).",
        "ru": "На доске: для обмена между 2 регистрами берём вспомогательный регистр того же размера (8 бит с 8, 16 с 16).\nУпражнение из тетради: AH = 12h, AL = 30h, меняем их через BH.\nНа доске было написано и switch: в 8086 для этого есть готовая команда XCHG (это моё примечание).",
        "en": "On the board: to swap 2 registers, pick a helper register of the same size (8 bits with 8, 16 with 16).\nThe exercise from the notebook: AH = 12h, AL = 30h, swapped through BH.\nThe board also said switch: the 8086 has a ready command for it, XCHG (my note)."
      },
      "math": [
        "mov ah, 12h      ; AH = 12",
        "mov al, 30h      ; AL = 30",
        "mov bh, ah      ; BH = 12 (saved)",
        "mov ah, al      ; AH = 30",
        "mov al, bh      ; AL = 12  →  AX = 3012h"
      ],
      "why": {
        "he": "`BH` הוא 8 ביט כמו `AH` ו־`AL`, ולכן מותר. `mov bx, ah` היה שגיאה: 16 מול 8.",
        "ru": "BH 8 бит, как AH и AL, поэтому можно. mov bx, ah была бы ошибкой: 16 против 8.",
        "en": "BH is 8 bits like AH and AL, so it is allowed. mov bx, ah would be an error: 16 vs 8."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`SI` מול `[SI]`",
        "ru": "SI и [SI]",
        "en": "SI vs [SI]"
      },
      "text": {
        "he": "בלי סוגריים: כתובת. עם סוגריים: מה שיש בכתובת.",
        "ru": "Без скобок: адрес. Со скобками: то, что лежит по адресу.",
        "en": "Without brackets: the address. With brackets: what is at the address."
      }
    },
    {
      "title": {
        "he": "`MOV`",
        "ru": "MOV",
        "en": "MOV"
      },
      "text": {
        "he": "אין זיכרון לזיכרון. גודל שווה משני הצדדים.",
        "ru": "Нет памяти в память. Размер одинаковый с обеих сторон.",
        "en": "No memory to memory. Equal size on both sides."
      }
    },
    {
      "title": {
        "he": "חצאים",
        "ru": "Половины",
        "en": "Halves"
      },
      "text": {
        "he": "`AX = AH | AL`. כתיבה ל־`AL` לא נוגעת ב־`AH`.",
        "ru": "AX = AH | AL. Запись в AL не трогает AH.",
        "en": "AX = AH | AL. Writing AL does not touch AH."
      }
    },
    {
      "title": {
        "he": "החלפה",
        "ru": "Обмен",
        "en": "Swap"
      },
      "text": {
        "he": "דרך עזר: `C = A`, `A = B`, `B = C`.",
        "ru": "Через помощника: C = A, A = B, B = C.",
        "en": "Through a helper: C = A, A = B, B = C."
      }
    }
  ],
  "tasks": {
    "groups": {
      "tab": {
        "he": "הטבלה מהשיעור",
        "ru": "Таблица с урока",
        "en": "The table from class"
      }
    },
    "teacher": [
      {
        "id": "t1",
        "group": "tab",
        "label": {
          "he": "שורה 2",
          "ru": "Строка 2",
          "en": "Row 2"
        },
        "kind": "text",
        "text": {
          "he": "אחרי `mov ax, 1234h` ו־`mov al, 0ABh`, מה יש ב־`AX`? (כתבו בלי `h`)",
          "ru": "После mov ax, 1234h и mov al, 0ABh что в AX? (пиши без h)",
          "en": "After mov ax, 1234h and mov al, 0ABh, what is in AX? (write without h)"
        },
        "example": {
          "he": "`mov ax, 5678h` ואז `mov ah, 0Ch`: `AX = 0C78h`.",
          "ru": "mov ax, 5678h, потом mov ah, 0Ch: AX = 0C78h.",
          "en": "mov ax, 5678h then mov ah, 0Ch: AX = 0C78h."
        },
        "answer": {
          "accept": [
            "12AB",
            "12ABh"
          ]
        },
        "hints": [
          {
            "he": "`mov al` משנה רק את החצי הימני.",
            "ru": "mov al меняет только правую половину.",
            "en": "mov al changes only the right half."
          }
        ],
        "solution": [
          "AX = 1234h  →  AH = 12, AL = 34",
          "AL = AB",
          {
            "he": "תשובה: `12AB`",
            "ru": "Ответ: 12AB",
            "en": "Answer: 12AB"
          }
        ]
      },
      {
        "id": "t2",
        "group": "tab",
        "label": {
          "he": "הרגיסטר הרביעי",
          "ru": "Регистр DX",
          "en": "Register DX"
        },
        "kind": "text",
        "text": {
          "he": "בסוף הטבלה, מה יש ב־`DX`?\n```\nmov ax, 1234h\nmov al, 0ABh\nmov bx, 0ABCDh\nmov ch, 0EEh\nmov dl, 0BBh\nmov dh, ch\nmov ah, dl\nmov cx, bx\n```",
          "ru": "В конце таблицы что в DX?\n```\nmov ax, 1234h\nmov al, 0ABh\nmov bx, 0ABCDh\nmov ch, 0EEh\nmov dl, 0BBh\nmov dh, ch\nmov ah, dl\nmov cx, bx\n```",
          "en": "At the end of the table, what is in DX?\n```\nmov ax, 1234h\nmov al, 0ABh\nmov bx, 0ABCDh\nmov ch, 0EEh\nmov dl, 0BBh\nmov dh, ch\nmov ah, dl\nmov cx, bx\n```"
        },
        "example": {
          "he": "אם `CH = 11` ו־`DL = 22`, אחרי `mov dh, ch`: `DX = 1122h`.",
          "ru": "Если CH = 11 и DL = 22, после mov dh, ch: DX = 1122h.",
          "en": "If CH = 11 and DL = 22, after mov dh, ch: DX = 1122h."
        },
        "answer": {
          "accept": [
            "EEBB",
            "EEBBh"
          ]
        },
        "hints": [
          {
            "he": "`DL` קיבל `BB`, ו־`DH` קיבל את מה שיש ב־`CH`.",
            "ru": "DL получил BB, а DH то, что в CH.",
            "en": "DL got BB, and DH got what is in CH."
          }
        ],
        "solution": [
          "DL = BB",
          "CH = EE  →  DH = EE",
          {
            "he": "תשובה: `EEBB`",
            "ru": "Ответ: EEBB",
            "en": "Answer: EEBB"
          }
        ]
      },
      {
        "id": "t3",
        "group": "tab",
        "label": {
          "he": "הרגיסטר הראשון בסוף",
          "ru": "AX в конце",
          "en": "AX at the end"
        },
        "kind": "text",
        "text": {
          "he": "בסוף אותה טבלה, מה יש ב־`AX`?",
          "ru": "В конце той же таблицы что в AX?",
          "en": "At the end of the same table, what is in AX?"
        },
        "example": {
          "he": "אם `AL = 34` ו־`DL = 77`, אחרי `mov ah, dl`: `AX = 7734h`.",
          "ru": "Если AL = 34 и DL = 77, после mov ah, dl: AX = 7734h.",
          "en": "If AL = 34 and DL = 77, after mov ah, dl: AX = 7734h."
        },
        "answer": {
          "accept": [
            "BBAB",
            "BBABh"
          ]
        },
        "hints": [
          {
            "he": "`mov ah, dl` משנה רק את `AH`. מה נשאר ב־`AL` משורה 2?",
            "ru": "mov ah, dl меняет только AH. Что осталось в AL со строки 2?",
            "en": "mov ah, dl changes only AH. What stayed in AL from row 2?"
          }
        ],
        "solution": [
          "AL = AB (row 2)",
          "AH = DL = BB",
          {
            "he": "תשובה: `BBAB`",
            "ru": "Ответ: BBAB",
            "en": "Answer: BBAB"
          }
        ]
      },
      {
        "id": "t4",
        "group": "tab",
        "label": {
          "he": "אחרי ההחלפה",
          "ru": "После обмена",
          "en": "After the swap"
        },
        "kind": "text",
        "text": {
          "he": "מה יש ב־`AX` בסוף?\n```\nmov ah, 12h\nmov al, 30h\nmov bh, ah\nmov ah, al\nmov al, bh\n```",
          "ru": "Что в AX в конце?\n```\nmov ah, 12h\nmov al, 30h\nmov bh, ah\nmov ah, al\nmov al, bh\n```",
          "en": "What is in AX at the end?\n```\nmov ah, 12h\nmov al, 30h\nmov bh, ah\nmov ah, al\nmov al, bh\n```"
        },
        "example": {
          "he": "עם `AH = 05`, `AL = 0A`: בסוף `AX = 0A05h`.",
          "ru": "С AH = 05, AL = 0A: в конце AX = 0A05h.",
          "en": "With AH = 05, AL = 0A: at the end AX = 0A05h."
        },
        "answer": {
          "accept": [
            "3012",
            "3012h"
          ]
        },
        "hints": [
          {
            "he": "`BH` שומר את ה־`12` הישן של `AH`.",
            "ru": "BH хранит старое 12 из AH.",
            "en": "BH keeps the old 12 of AH."
          }
        ],
        "solution": [
          "AH = 12, AL = 30",
          "BH = 12",
          "AH = 30",
          "AL = BH = 12",
          {
            "he": "תשובה: `3012`",
            "ru": "Ответ: 3012",
            "en": "Answer: 3012"
          }
        ]
      },
      {
        "id": "t5",
        "label": {
          "he": "מותר או לא",
          "ru": "Можно или нет",
          "en": "Allowed or not"
        },
        "kind": "choice",
        "text": {
          "he": "איזו פקודה לא חוקית?",
          "ru": "Какая команда не разрешена?",
          "en": "Which command is not allowed?"
        },
        "options": [
          "mov al, [si]",
          "mov [si], 8Fh",
          "mov [si], [di]"
        ],
        "example": {
          "he": "נכון: `mov al, [si]` ואז `mov [di], al`.",
          "ru": "Правильно: mov al, [si], потом mov [di], al.",
          "en": "Correct: mov al, [si] then mov [di], al."
        },
        "answer": {
          "index": 2
        },
        "hints": [
          {
            "he": "חפשו זיכרון בשני הצדדים.",
            "ru": "Ищи память с обеих сторон.",
            "en": "Look for memory on both sides."
          }
        ],
        "solution": [
          {
            "he": "`[si]` ו־`[di]` שניהם זיכרון",
            "ru": "[si] и [di] оба память",
            "en": "[si] and [di] are both memory"
          },
          {
            "he": "תשובה: `mov [si], [di]`",
            "ru": "Ответ: mov [si], [di]",
            "en": "Answer: mov [si], [di]"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 1,
        "label": {
          "he": "תוכן התא",
          "ru": "Содержимое ячейки",
          "en": "Cell content"
        },
        "kind": "text",
        "text": {
          "he": "מה יהיה ב־`BL`?\n```\nmov si, 300h\nmov al, 5h\nmov [si], al\nmov bl, [si]\n```",
          "ru": "Что будет в BL?\n```\nmov si, 300h\nmov al, 5h\nmov [si], al\nmov bl, [si]\n```",
          "en": "What is in BL?\n```\nmov si, 300h\nmov al, 5h\nmov [si], al\nmov bl, [si]\n```"
        },
        "example": {
          "he": "`mov bl, si` היה שגיאה: 8 מול 16.",
          "ru": "mov bl, si была бы ошибкой: 8 против 16.",
          "en": "mov bl, si would be an error: 8 vs 16."
        },
        "answer": {
          "accept": [
            "05",
            "5",
            "05h",
            "5h"
          ]
        },
        "hints": [
          {
            "he": "`[si]` זה התא `300h`, לא המספר `300h`.",
            "ru": "[si] это ячейка 300h, а не число 300h.",
            "en": "[si] is the cell 300h, not the number 300h."
          }
        ],
        "solution": [
          {
            "he": "תא `300h` = `05`",
            "ru": "ячейка 300h = 05",
            "en": "cell 300h = 05"
          },
          {
            "he": "תשובה: `05`",
            "ru": "Ответ: 05",
            "en": "Answer: 05"
          }
        ]
      },
      {
        "id": "a2",
        "level": 2,
        "label": {
          "he": "חצי שמשתנה",
          "ru": "Меняется половина",
          "en": "A half changes"
        },
        "kind": "text",
        "text": {
          "he": "מה יהיה ב־`BX`?\n```\nmov ax, 0A1Bh\nmov bx, ax\nmov bl, 0FFh\n```",
          "ru": "Что будет в BX?\n```\nmov ax, 0A1Bh\nmov bx, ax\nmov bl, 0FFh\n```",
          "en": "What is in BX?\n```\nmov ax, 0A1Bh\nmov bx, ax\nmov bl, 0FFh\n```"
        },
        "example": {
          "he": "`mov bx, 1234h` ואז `mov bh, 0` נותן `0034h`.",
          "ru": "mov bx, 1234h, потом mov bh, 0 даёт 0034h.",
          "en": "mov bx, 1234h then mov bh, 0 gives 0034h."
        },
        "answer": {
          "accept": [
            "0AFF",
            "AFF",
            "0AFFh",
            "AFFh"
          ]
        },
        "hints": [
          {
            "he": "`BH` נשאר מ־`AX`.",
            "ru": "BH остаётся от AX.",
            "en": "BH stays from AX."
          }
        ],
        "solution": [
          "BX = 0A1Bh",
          "BL = FF",
          {
            "he": "תשובה: `0AFF`",
            "ru": "Ответ: 0AFF",
            "en": "Answer: 0AFF"
          }
        ]
      }
    ]
  }
};
