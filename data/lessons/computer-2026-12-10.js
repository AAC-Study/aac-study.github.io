/* Lesson data — format: see the comment at the top of data/lessons/math-2026-11-01.js.
   Every register, memory and flag value here was checked with a small 8086 simulator (Python) and matches the class answer sheet. */
window.LESSONS = window.LESSONS || {};
window.LESSONS["computer-2026-12-10"] = {
  "id": "computer-2026-12-10",
  "subject": "computer",
  "date": "2026-12-10",
  "title": {
    "he": "דגלים, `hex` ובינארי, ופקודות `ADD` `SUB` `INC` `DEC`",
    "ru": "Флаги, hex и двоичный, команды ADD SUB INC DEC",
    "en": "Flags, hex and binary, and the ADD SUB INC DEC commands"
  },
  "summary": {
    "he": "איך פותרים כל שורה בטבלה, רגיסטרים וחצאים, מעבר בין `hex`, עשרוני ובינארי, נשא ולווה, גלישה דרך 256, הדגלים `CF` `ZF` `SF` `PF` `OF`, טבלת 4 הבלוקים מהשיעור, ותרגילי זיכרון מהלוח (`[BX+5]`, טבלת מעקב, החלפה בין תאים). הכנה לבוחן.",
    "ru": "Как решать любую строку таблицы, регистры и половины, перевод между hex, десятичным и двоичным, перенос и заём, прокрутка через 256, флаги CF ZF SF PF OF, таблица из 4 блоков с урока и задания на память с доски ([BX+5], таблица слежения, обмен ячеек). Подготовка к проверке.",
    "en": "How to solve any table row, registers and halves, converting between hex, decimal and binary, carry and borrow, wrapping through 256, the flags CF ZF SF PF OF, the 4-block table from class, and memory exercises from the board ([BX+5], a tracking table, swapping cells). Test preparation."
  },
  "timeline": [
    {
      "kind": "tip",
      "title": {
        "he": "איך פותרים כל שורה",
        "ru": "Как решать любую строку",
        "en": "How to solve any row"
      },
      "text": {
        "he": "1. קוראים את הפקודה: משמאל לאן שמים, מימין מה שמים.\n2. מחשבים את התוצאה ב־`hex`.\n3. הופכים לבינארי: כל ספרת `hex` = 4 ביטים.\n4. מסתכלים על הביטים וכותבים דגלים.\n5. אם הפקודה `MOV`, לא מחשבים דגלים: מעתיקים מהשורה הקודמת.",
        "ru": "1. Прочитай команду: слева куда кладём, справа что кладём.\n2. Посчитай результат в hex.\n3. Переведи в двоичный: каждая hex-цифра = 4 бита.\n4. Посмотри на биты и запиши флаги.\n5. Если команда MOV, флаги не считаем, переписываем со строки выше.",
        "en": "1. Read the command: on the left where it goes, on the right what goes.\n2. Compute the result in hex.\n3. Convert to binary: each hex digit = 4 bits.\n4. Look at the bits and write the flags.\n5. If the command is MOV, do not compute flags: copy them from the row above."
      },
      "why": {
        "he": "`MOV` רק מעתיק ולא מחשב, ולכן הדגלים לא משתנים. `INC` ו־`DEC` משנים את כל הדגלים חוץ מ־`CF`.",
        "ru": "MOV только копирует и ничего не считает, поэтому флаги не меняются. INC и DEC меняют все флаги, кроме CF.",
        "en": "MOV only copies and computes nothing, so the flags do not change. INC and DEC change all flags except CF."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "רגיסטרים וחצאים",
        "ru": "Регистры и половины",
        "en": "Registers and halves"
      },
      "text": {
        "he": "`AX` הוא 16 ביט (4 ספרות `hex`). `AH` הוא החצי השמאלי (8 ביט), `AL` הימני. `X` = כל הרגיסטר, `H` = `High`, `L` = `Low`.\nדוגמה: `AX = 5F30H` → `AH = 5FH`, `AL = 30H`. כך גם `BX`, `CX`, `DX`.\nשני `H` שונים: ב־`AH` זה \"חצי שמאלי\", ב־`30H` זה \"המספר ב־`hex`\".",
        "ru": "AX 16 бит (4 hex-цифры). AH левая половина (8 бит), AL правая. X = весь регистр, H = High, L = Low.\nПример: AX = 5F30H → AH = 5FH, AL = 30H. Так же BX, CX, DX.\nДве разные H: в AH это «левая половина», в 30H это «число в hex».",
        "en": "AX is 16 bits (4 hex digits). AH is the left half (8 bits), AL the right. X = the whole register, H = High, L = Low.\nExample: AX = 5F30H → AH = 5FH, AL = 30H. Same for BX, CX, DX.\nTwo different H: in AH it means \"left half\", in 30H it means \"the number is in hex\"."
      },
      "why": {
        "he": "הגודל משני הצדדים חייב להיות שווה: `MOV AL,BL` (8 ו־8) ✅, `MOV AX,BL` (16 ו־8) ❌.",
        "ru": "Размер слева и справа должен совпадать: MOV AL,BL (8 и 8) ✅, MOV AX,BL (16 и 8) ❌.",
        "en": "The size on both sides must match: MOV AL,BL (8 and 8) ✅, MOV AX,BL (16 and 8) ❌."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "`hex`, עשרוני ובינארי",
        "ru": "hex, десятичный и двоичный",
        "en": "hex, decimal and binary"
      },
      "text": {
        "he": "`hex` לעשרוני: הספרה השמאלית × 16, ועוד הימנית. `7FH = 7 × 16 + 15 = 127` (ולא `7 + 15`).\nעשרוני ל־`hex`: מחלקים ב־16. התוצאה = ספרה שמאלית, השארית = ימנית. `225 ÷ 16 = 14`, שארית `1` → `E1H`.\n`hex` לבינארי: כל ספרה = בדיוק 4 ביטים, עם אפסים משמאל. `30H` = `0011 0000` (ולא `11 0000`).",
        "ru": "Hex в обычное: левая цифра × 16, плюс правая. 7FH = 7 × 16 + 15 = 127 (а не 7 + 15).\nОбычное в hex: делим на 16. Результат = левая цифра, остаток = правая. 225 ÷ 16 = 14, остаток 1 → E1H.\nHex в двоичный: каждая цифра = ровно 4 бита, с нулями слева. 30H = 0011 0000 (а не 11 0000).",
        "en": "Hex to decimal: the left digit × 16, plus the right. 7FH = 7 × 16 + 15 = 127 (not 7 + 15).\nDecimal to hex: divide by 16. The result = the left digit, the remainder = the right. 225 ÷ 16 = 14, remainder 1 → E1H.\nHex to binary: each digit = exactly 4 bits, with zeros on the left. 30H = 0011 0000 (not 11 0000)."
      },
      "math": [
        "A = 10, B = 11, C = 12, D = 13, E = 14, F = 15",
        "7FH = 7 × 16 + 15 = 112 + 15 = 127",
        "225 ÷ 16 = 14 (14 × 16 = 224),  225 − 224 = 1  →  E1H",
        "30H  →  3 = 0011,  0 = 0000  →  0011 0000"
      ],
      "why": {
        "he": "הספרה השמאלית יושבת במקום של \"שש־עשרות\", כמו שבעשרוני הספרה השמאלית במקום של העשרות. ל־`AL` יש תמיד 8 ביטים, ולכן האפסים משמאל חשובים ל־`SF`.",
        "ru": "Левая цифра стоит на месте «шестнадцаток», как в десятичном левая цифра на месте десятков. У AL всегда 8 бит, поэтому нули слева важны для SF.",
        "en": "The left digit sits in the \"sixteens\" place, just as in decimal the left digit is in the tens place. AL always has 8 bits, so the left zeros matter for SF."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "נשא, לווה וגלישה דרך 256",
        "ru": "Перенос, заём и прокрутка через 256",
        "en": "Carry, borrow and wrapping through 256"
      },
      "text": {
        "he": "חיבור: `7FH + 1`. מימין `F + 1 = 16` = שש־עשרה שלמה ו־`0`: כותבים `0`, מעבירים `1` שמאלה. `7 + 1 = 8` → `80H`.\nחיסור: `80H − 5`. מימין `0 − 5` אי אפשר, לווים `1` מהשמאלית, וזה 16. `16 − 5 = 11 = B`. משמאל `8 − 1 = 7` → `7BH`.\nב־`AL` נכנסים רק `0` עד `255` (`FFH`). יצא פחות מ־0: מוסיפים 256, ו־`CF = 1`. יצא יותר מ־255: מחסירים 256, ו־`CF = 1`. ל־`AX` (16 ביט) במקום 256 לוקחים 65536.",
        "ru": "Сложение: 7FH + 1. Справа F + 1 = 16 = одна полная шестнадцать и 0: пишем 0, переносим 1 влево. 7 + 1 = 8 → 80H.\nВычитание: 80H − 5. Справа 0 − 5 нельзя, занимаем 1 у левой цифры, это 16. 16 − 5 = 11 = B. Слева 8 − 1 = 7 → 7BH.\nВ AL помещаются только 0–255 (FFH). Получилось меньше 0: прибавь 256, и CF = 1. Больше 255: отними 256, и CF = 1. Для AX (16 бит) вместо 256 берём 65536.",
        "en": "Addition: 7FH + 1. On the right F + 1 = 16 = one full sixteen and 0: write 0, carry 1 to the left. 7 + 1 = 8 → 80H.\nSubtraction: 80H − 5. On the right 0 − 5 is impossible, borrow 1 from the left digit, which is 16. 16 − 5 = 11 = B. On the left 8 − 1 = 7 → 7BH.\nAL holds only 0 to 255 (FFH). Below 0: add 256, and CF = 1. Above 255: subtract 256, and CF = 1. For AX (16 bits) use 65536 instead of 256."
      },
      "math": [
        "7FH + 1 = 80H",
        "80H − 5 = 7BH",
        "60H − 7FH = 96 − 127 = −31  →  −31 + 256 = 225 = E1H,  CF = 1"
      ],
      "why": {
        "he": "זה כמו בעשרוני, רק שהספרה \"מתמלאת\" ב־16 ולא ב־10. והרגיסטר הוא כמו מונה קילומטרים: אחרי `FF` חוזרים ל־`00`.",
        "ru": "Это как в десятичном, только цифра «заполняется» на 16, а не на 10. А регистр как счётчик километров: после FF снова 00.",
        "en": "It is like decimal, only a digit \"fills up\" at 16, not 10. And a register is like a mileage counter: after FF it goes back to 00."
      }
    },
    {
      "kind": "talk",
      "title": {
        "he": "הדגלים",
        "ru": "Флаги",
        "en": "The flags"
      },
      "text": {
        "he": "דגל = ביט אחד. `1` = כן, `0` = לא.\n`CF` (דגל הנשא): לא נכנס, יש נשא או לווה. התוצאה פחות מ־0 או יותר מ־`FFH`.\n`ZF` (דגל האפס): התוצאה אפס.\n`SF` (דגל הסימן): הביט השמאלי ביותר `1`. מהר: הספרה הראשונה `8` עד `F`.\n`PF` (דגל הזוגיות): סופרים אחדות ב־8 הביטים האחרונים. מספר זוגי (0, 2, 4, 6, 8) → `1`.\n`OF` (דגל הגלישה): הסימן יצא לא נכון. שני מספרים עם ביט שמאלי `0` נתנו תוצאה עם `1` (או להפך).",
        "ru": "Флаг = один бит. 1 = да, 0 = нет.\nCF (флаг переноса): не поместилось, был перенос или заём. Результат меньше 0 или больше FFH.\nZF (флаг нуля): результат ноль.\nSF (флаг знака): самый левый бит 1. Быстро: первая hex-цифра 8–F.\nPF (флаг чётности): считаем единицы в последних 8 битах. Чётное количество (0, 2, 4, 6, 8) → 1.\nOF (флаг переполнения): знак получился неправильный. Два числа с левым битом 0 дали результат с 1 (или наоборот).",
        "en": "A flag = one bit. 1 = yes, 0 = no.\nCF (carry flag): it did not fit, there was a carry or borrow. The result is below 0 or above FFH.\nZF (zero flag): the result is zero.\nSF (sign flag): the leftmost bit is 1. Quick: the first hex digit is 8 to F.\nPF (parity flag): count the ones in the last 8 bits. An even count (0, 2, 4, 6, 8) → 1.\nOF (overflow flag): the sign came out wrong. Two numbers with left bit 0 gave a result with 1 (or the other way)."
      },
      "why": {
        "he": "איפה מתבלבלים ב־`SF`: מסתכלים על המקום השמאלי מתוך 8, לא על \"האחד הראשון\". ל־`0110 0000` הביט השמאלי `0`, ולכן `SF = 0`. `CF` ו־`OF` שונים: `CF` = לא נכנס ב־8 ביט, `OF` = הסימן נשבר.",
        "ru": "Где путаются с SF: смотрим на самое левое место из 8, а не на «первую единицу». У 0110 0000 левый бит 0, поэтому SF = 0. CF и OF разные: CF = не поместилось в 8 бит, OF = сломался знак.",
        "en": "Where SF gets confusing: look at the leftmost of the 8 places, not \"the first one\". 0110 0000 has left bit 0, so SF = 0. CF and OF differ: CF = did not fit in 8 bits, OF = the sign broke."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "טבלת השיעור: בלוקים 1 ו־2",
        "ru": "Таблица с урока: блоки 1 и 2",
        "en": "The class table: blocks 1 and 2"
      },
      "text": {
        "he": "בלוק 1 (בהתחלה `CF = ZF = SF = 0`): `MOV AL,30H`, `ADD AL,30H`, `SUB AL,7FH`.\nבלוק 2 (בהתחלה `SF = ZF = PF = 0`): `MOV AL,7FH`, `INC AL`, `SUB AL,5`.",
        "ru": "Блок 1 (в начале CF = ZF = SF = 0): MOV AL,30H, ADD AL,30H, SUB AL,7FH.\nБлок 2 (в начале SF = ZF = PF = 0): MOV AL,7FH, INC AL, SUB AL,5.",
        "en": "Block 1 (at the start CF = ZF = SF = 0): MOV AL,30H, ADD AL,30H, SUB AL,7FH.\nBlock 2 (at the start SF = ZF = PF = 0): MOV AL,7FH, INC AL, SUB AL,5."
      },
      "math": [
        "MOV AL,30H   AL = 30H   CF 0  ZF 0  SF 0",
        "ADD AL,30H   AL = 60H   CF 0  ZF 0  SF 0   (0110 0000)",
        "SUB AL,7FH   AL = E1H   CF 1  ZF 0  SF 1   (96 − 127 = −31 → 225)",
        "",
        "MOV AL,7FH   AL = 7FH   SF 0  ZF 0  PF 0",
        "INC AL       AL = 80H   SF 1  ZF 0  PF 0   (1000 0000)",
        "SUB AL,5     AL = 7BH   SF 0  ZF 0  PF 1   (0111 1011)"
      ],
      "why": {
        "he": "`80H` = `1000 0000`: אחד אחד, מספר אי־זוגי, ולכן `PF = 0`. `7BH` = `0111 1011`: שש אחדות, זוגי, ולכן `PF = 1`.",
        "ru": "80H = 1000 0000: одна единица, нечётно, поэтому PF = 0. 7BH = 0111 1011: шесть единиц, чётно, поэтому PF = 1.",
        "en": "80H = 1000 0000: one 1, odd, so PF = 0. 7BH = 0111 1011: six ones, even, so PF = 1."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "טבלת השיעור: בלוקים 3 ו־4",
        "ru": "Таблица с урока: блоки 3 и 4",
        "en": "The class table: blocks 3 and 4"
      },
      "text": {
        "he": "בלוק 3 (בהתחלה `CF = OF = SF = 0`): `MOV AH,70H`, `MOV BL,35H`, `ADD BL,AH`.\nבלוק 4 (בהתחלה `PF = ZF = SF = 0`): `MOV AX,5F30H`, `DEC AX`, `SUB AX,327H`.\nב־`SUB AX,327H` משלימים אפס: `327H = 0327H`, ומחסרים ספרה מול ספרה.",
        "ru": "Блок 3 (в начале CF = OF = SF = 0): MOV AH,70H, MOV BL,35H, ADD BL,AH.\nБлок 4 (в начале PF = ZF = SF = 0): MOV AX,5F30H, DEC AX, SUB AX,327H.\nВ SUB AX,327H дописываем ноль: 327H = 0327H и вычитаем цифру под цифрой.",
        "en": "Block 3 (at the start CF = OF = SF = 0): MOV AH,70H, MOV BL,35H, ADD BL,AH.\nBlock 4 (at the start PF = ZF = SF = 0): MOV AX,5F30H, DEC AX, SUB AX,327H.\nIn SUB AX,327H add a zero: 327H = 0327H, and subtract digit under digit."
      },
      "math": [
        "MOV AH,70H     AH = 70H     CF 0  OF 0  SF 0",
        "MOV BL,35H     BL = 35H     CF 0  OF 0  SF 0",
        "ADD BL,AH      BL = A5H     CF 0  OF 1  SF 1   (1010 0101)",
        "",
        "MOV AX,5F30H   AX = 5F30H   PF 0  ZF 0  SF 0",
        "DEC AX         AX = 5F2FH   PF 0  ZF 0  SF 0   (2F = 0010 1111, 5 ones)",
        "SUB AX,327H    AX = 5C08H   PF 0  ZF 0  SF 0   (08 = 0000 1000, 1 one)"
      ],
      "why": {
        "he": "`35H + 70H = A5H` נכנס ב־8 ביט (`165 ≤ 255`), אז `CF = 0`. אבל שני מספרים \"חיוביים\" (ביט שמאלי `0`) נתנו ביט שמאלי `1`, ולכן `OF = 1`. `PF` מסתכל רק על 8 הביטים האחרונים, גם כשמחשבים ב־`AX`.",
        "ru": "35H + 70H = A5H помещается в 8 бит (165 ≤ 255), значит CF = 0. Но два «положительных» числа (левый бит 0) дали левый бит 1, поэтому OF = 1. PF смотрит только на последние 8 бит, даже когда считаем в AX.",
        "en": "35H + 70H = A5H fits in 8 bits (165 ≤ 255), so CF = 0. But two \"positive\" numbers (left bit 0) gave left bit 1, so OF = 1. PF looks only at the last 8 bits, even when computing in AX."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "זיכרון: `[BX+5]` וטבלת מעקב",
        "ru": "Память: [BX+5] и таблица слежения",
        "en": "Memory: [BX+5] and a tracking table"
      },
      "text": {
        "he": "תא אחד = 8 ביט. `AX` תופס שני תאים ברצף: קודם `AL`, אחר כך `AH`.\n`mov ax,[bx+5h]` עם `BX = 70H`: הכתובת `75H` (`5H` הוא היסט, המרחק מהכתובת הבסיסית). `AX` מקבל את התאים `75H` ו־`76H`.\nטבלת מעקב (תרגיל 4). זיכרון בהתחלה: `200H = 90`, `201H = 77`, `202H = 00`, `203H = 6D`, `204H = 5B`, `205H = 86`, `206H = 3A`.",
        "ru": "Одна ячейка = 8 бит. AX занимает две ячейки подряд: сначала AL, потом AH.\nmov ax,[bx+5h] при BX = 70H: адрес 75H (5H это смещение, расстояние от базового адреса). AX получает ячейки 75H и 76H.\nТаблица слежения (упражнение 4). Память в начале: 200H = 90, 201H = 77, 202H = 00, 203H = 6D, 204H = 5B, 205H = 86, 206H = 3A.",
        "en": "One cell = 8 bits. AX takes two cells in a row: first AL, then AH.\nmov ax,[bx+5h] with BX = 70H: the address is 75H (5H is the offset, the distance from the base address). AX gets cells 75H and 76H.\nA tracking table (exercise 4). Memory at the start: 200H = 90, 201H = 77, 202H = 00, 203H = 6D, 204H = 5B, 205H = 86, 206H = 3A."
      },
      "math": [
        "MOV SI,200H     SI = 200H",
        "MOV AX,405H     AH = 04, AL = 05",
        "MOV [SI],AH     [200H] = 04",
        "MOV DH,[SI]     DH = 04",
        "MOV DI,203H     DI = 203H",
        "MOV [DI],AL     [203H] = 05",
        "MOV DL,34H      DX = 0434H",
        "MOV [SI],DX     [200H] = 34, [201H] = 04",
        "MOV AX,[DI+1]   204H → AL = 5B, 205H → AH = 86  →  AX = 865BH"
      ],
      "why": {
        "he": "\"קודם `AL`, אחר כך `AH`\" זה הסדר של `8086`: החצי הקטן בכתובת הנמוכה. לכן `mov [si],dx` עם `DX = 0434H` כותב `34` ל־`200H` ו־`04` ל־`201H`.",
        "ru": "«Сначала AL, потом AH» это порядок 8086: младшая половина по меньшему адресу. Поэтому mov [si],dx при DX = 0434H пишет 34 в 200H и 04 в 201H.",
        "en": "\"First AL, then AH\" is the 8086 order: the low half at the lower address. So mov [si],dx with DX = 0434H writes 34 to 200H and 04 to 201H."
      }
    },
    {
      "kind": "board",
      "title": {
        "he": "תרגילים מהלוח: העתקה, החלפה, מותר או לא",
        "ru": "Задания с доски: копирование, обмен, можно или нет",
        "en": "Board exercises: copying, swapping, allowed or not"
      },
      "text": {
        "he": "להעתיק מתא `1000H` לתא `2000H`: `SI` מצביע מאיפה, `DI` לאן, ועוברים דרך `AX` (אין זיכרון לזיכרון).\nלהחליף בין התאים `700H` ו־`800H`: לוקחים את שניהם לשני רגיסטרים זמניים, ומחזירים הפוך.\nבלוח אחרי `399H` נכתב `[si+1]` ל־`400H`. ב־`hex` זה לא נכון: `9 + 1 = A`, ולכן `399H + 1 = 39AH`. ל־`400H` צריך `mov si,400h` בנפרד.",
        "ru": "Скопировать из ячейки 1000H в 2000H: SI показывает откуда, DI куда, и идём через AX (памяти в память нет).\nПоменять ячейки 700H и 800H: берём обе в два временных регистра и кладём обратно наоборот.\nНа доске после 399H было написано [si+1] для 400H. В hex это неверно: 9 + 1 = A, значит 399H + 1 = 39AH. Для 400H нужно отдельно mov si,400h.",
        "en": "Copy from cell 1000H to 2000H: SI points from, DI points to, and go through AX (no memory to memory).\nSwap cells 700H and 800H: take both into two temporary registers and put them back the other way.\nOn the board, after 399H, [si+1] was written for 400H. In hex that is wrong: 9 + 1 = A, so 399H + 1 = 39AH. For 400H you need mov si,400h separately."
      },
      "math": [
        "mov si,1000h",
        "mov di,2000h",
        "mov ax,[si]",
        "mov [di],ax",
        "",
        "mov si,700h",
        "mov di,800h",
        "mov cl,[si]",
        "mov bl,[di]",
        "mov [di],cl",
        "mov [si],bl"
      ],
      "why": {
        "he": "`MOV AL,123H` לא חוקי: שלוש ספרות `hex` = 12 ביט. `MOV AL,256` לא חוקי: המקסימום 255. `MOV 5,AL` לא חוקי: משמאל צריך מקום, לא מספר. `MOV AL,[CX]` לא חוקי: בסוגריים רק `BX`, `SI`, `DI`.",
        "ru": "MOV AL,123H нельзя: три hex-цифры = 12 бит. MOV AL,256 нельзя: максимум 255. MOV 5,AL нельзя: слева должно быть место, а не число. MOV AL,[CX] нельзя: в скобках только BX, SI, DI.",
        "en": "MOV AL,123H is not allowed: three hex digits = 12 bits. MOV AL,256 is not allowed: the maximum is 255. MOV 5,AL is not allowed: the left side must be a place, not a number. MOV AL,[CX] is not allowed: only BX, SI, DI go in brackets."
      }
    }
  ],
  "review": [
    {
      "title": {
        "he": "`hex` לעשרוני",
        "ru": "hex в десятичное",
        "en": "hex to decimal"
      },
      "text": {
        "he": "שמאלית × 16 + ימנית. `7FH = 127`.",
        "ru": "Левая × 16 + правая. 7FH = 127.",
        "en": "Left × 16 + right. 7FH = 127."
      }
    },
    {
      "title": {
        "he": "`CF`",
        "ru": "CF",
        "en": "CF"
      },
      "text": {
        "he": "פחות מ־0 או יותר מ־`FFH`.",
        "ru": "Меньше 0 или больше FFH.",
        "en": "Below 0 or above FFH."
      }
    },
    {
      "title": {
        "he": "`SF` ו־`PF`",
        "ru": "SF и PF",
        "en": "SF and PF"
      },
      "text": {
        "he": "`SF` = ביט שמאלי מתוך 8. `PF` = מספר זוגי של אחדות.",
        "ru": "SF = левый бит из 8. PF = чётное число единиц.",
        "en": "SF = the left bit of 8. PF = an even number of ones."
      }
    },
    {
      "title": {
        "he": "`MOV`, `INC`, `DEC`",
        "ru": "MOV, INC, DEC",
        "en": "MOV, INC, DEC"
      },
      "text": {
        "he": "`MOV` לא נוגע בדגלים. `INC`/`DEC` לא נוגעים ב־`CF`.",
        "ru": "MOV не трогает флаги. INC/DEC не трогают CF.",
        "en": "MOV does not touch flags. INC/DEC do not touch CF."
      }
    }
  ],
  "tasks": {
    "groups": {
      "hex": {
        "he": "מספרים",
        "ru": "Числа",
        "en": "Numbers"
      },
      "tab": {
        "he": "טבלת הבלוקים",
        "ru": "Таблица блоков",
        "en": "The block table"
      },
      "mem": {
        "he": "זיכרון",
        "ru": "Память",
        "en": "Memory"
      }
    },
    "teacher": [
      {
        "id": "h1",
        "group": "hex",
        "label": {
          "he": "לעשרוני",
          "ru": "В десятичное",
          "en": "To decimal"
        },
        "kind": "number",
        "text": {
          "he": "כמה זה `7FH` בעשרוני?",
          "ru": "Сколько будет 7FH в десятичной?",
          "en": "What is 7FH in decimal?"
        },
        "example": {
          "he": "`3AH = 3 × 16 + 10 = 58`",
          "ru": "3AH = 3 × 16 + 10 = 58",
          "en": "3AH = 3 × 16 + 10 = 58"
        },
        "answer": {
          "value": "127"
        },
        "hints": [
          {
            "he": "הספרה השמאלית במקום של 16.",
            "ru": "Левая цифра стоит на месте 16.",
            "en": "The left digit is in the 16s place."
          }
        ],
        "solution": [
          "F = 15",
          "7 × 16 = 112",
          "112 + 15 = 127",
          {
            "he": "תשובה: 127",
            "ru": "Ответ: 127",
            "en": "Answer: 127"
          }
        ]
      },
      {
        "id": "h2",
        "group": "hex",
        "label": {
          "he": "לבינארי",
          "ru": "В двоичный",
          "en": "To binary"
        },
        "kind": "text",
        "text": {
          "he": "כתבו את `30H` ב־8 ביטים.",
          "ru": "Запиши 30H в 8 битах.",
          "en": "Write 30H in 8 bits."
        },
        "example": {
          "he": "`A5H` = `1010 0101`",
          "ru": "A5H = 1010 0101",
          "en": "A5H = 1010 0101"
        },
        "answer": {
          "accept": [
            "0011 0000",
            "00110000"
          ]
        },
        "hints": [
          {
            "he": "כל ספרת `hex` = 4 ביטים, עם אפסים משמאל.",
            "ru": "Каждая hex-цифра = 4 бита, с нулями слева.",
            "en": "Each hex digit = 4 bits, with zeros on the left."
          }
        ],
        "solution": [
          "3 = 0011",
          "0 = 0000",
          {
            "he": "תשובה: `0011 0000`",
            "ru": "Ответ: 0011 0000",
            "en": "Answer: 0011 0000"
          }
        ]
      },
      {
        "id": "h3",
        "group": "hex",
        "label": {
          "he": "לשש־עשרוני",
          "ru": "В hex",
          "en": "To hex"
        },
        "kind": "text",
        "text": {
          "he": "כתבו `225` ב־`hex`.",
          "ru": "Запиши 225 в hex.",
          "en": "Write 225 in hex."
        },
        "example": {
          "he": "`200 ÷ 16 = 12`, שארית `8` → `C8H`.",
          "ru": "200 ÷ 16 = 12, остаток 8 → C8H.",
          "en": "200 ÷ 16 = 12, remainder 8 → C8H."
        },
        "answer": {
          "accept": [
            "E1",
            "E1H"
          ]
        },
        "hints": [
          {
            "he": "`225 ÷ 16`: התוצאה = ספרה שמאלית, השארית = ימנית.",
            "ru": "225 ÷ 16: результат = левая цифра, остаток = правая.",
            "en": "225 ÷ 16: the result = left digit, the remainder = right."
          }
        ],
        "solution": [
          "225 ÷ 16 = 14,  14 × 16 = 224",
          "225 − 224 = 1",
          "14 = E",
          {
            "he": "תשובה: `E1H`",
            "ru": "Ответ: E1H",
            "en": "Answer: E1H"
          }
        ]
      },
      {
        "id": "b1",
        "group": "tab",
        "label": {
          "he": "שורה 3",
          "ru": "Строка 3",
          "en": "Row 3"
        },
        "kind": "text",
        "text": {
          "he": "`AL = 60H`, ואז `SUB AL,7FH`. מה יהיה ב־`AL`?",
          "ru": "AL = 60H, потом SUB AL,7FH. Что будет в AL?",
          "en": "AL = 60H, then SUB AL,7FH. What is in AL?"
        },
        "example": {
          "he": "`10H − 20H = 16 − 32 = −16`, ועוד 256 = `240 = F0H`.",
          "ru": "10H − 20H = 16 − 32 = −16, плюс 256 = 240 = F0H.",
          "en": "10H − 20H = 16 − 32 = −16, plus 256 = 240 = F0H."
        },
        "answer": {
          "accept": [
            "E1",
            "E1H"
          ]
        },
        "hints": [
          {
            "he": "`96 − 127` שלילי: מוסיפים 256.",
            "ru": "96 − 127 отрицательное: прибавь 256.",
            "en": "96 − 127 is negative: add 256."
          }
        ],
        "solution": [
          "60H = 96,  7FH = 127",
          "96 − 127 = −31",
          "−31 + 256 = 225 = E1H  (CF = 1)",
          {
            "he": "תשובה: `E1H`",
            "ru": "Ответ: E1H",
            "en": "Answer: E1H"
          }
        ]
      },
      {
        "id": "b2",
        "group": "tab",
        "label": {
          "he": "דגל זוגיות",
          "ru": "Флаг чётности",
          "en": "Parity flag"
        },
        "kind": "number",
        "text": {
          "he": "אחרי `SUB AL,5` התוצאה `7BH`. מה `PF`?",
          "ru": "После SUB AL,5 результат 7BH. Чему равен PF?",
          "en": "After SUB AL,5 the result is 7BH. What is PF?"
        },
        "example": {
          "he": "`80H` = `1000 0000`: אחד אחד → `PF = 0`.",
          "ru": "80H = 1000 0000: одна единица → PF = 0.",
          "en": "80H = 1000 0000: one 1 → PF = 0."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "`7BH` בבינארי, וסופרים אחדות.",
            "ru": "7BH в двоичный и считаем единицы.",
            "en": "7BH in binary, then count the ones."
          }
        ],
        "solution": [
          "7 = 0111,  B = 1011",
          "3 + 3 = 6",
          {
            "he": "6 זוגי → `PF = 1`",
            "ru": "6 чётное → PF = 1",
            "en": "6 is even → PF = 1"
          },
          {
            "he": "תשובה: 1",
            "ru": "Ответ: 1",
            "en": "Answer: 1"
          }
        ]
      },
      {
        "id": "b3",
        "group": "tab",
        "label": {
          "he": "דגל גלישה",
          "ru": "Флаг переполнения",
          "en": "Overflow flag"
        },
        "kind": "number",
        "text": {
          "he": "`BL = 35H`, `AH = 70H`, ואז `ADD BL,AH`. מה `OF`?",
          "ru": "BL = 35H, AH = 70H, потом ADD BL,AH. Чему равен OF?",
          "en": "BL = 35H, AH = 70H, then ADD BL,AH. What is OF?"
        },
        "example": {
          "he": "`10H + 20H = 30H`: הביט השמאלי נשאר `0`, `OF = 0`.",
          "ru": "10H + 20H = 30H: левый бит остался 0, OF = 0.",
          "en": "10H + 20H = 30H: the left bit stays 0, OF = 0."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "הסתכלו על הביט השמאלי של שני המספרים ושל התוצאה.",
            "ru": "Посмотри на левый бит обоих чисел и результата.",
            "en": "Look at the left bit of both numbers and of the result."
          }
        ],
        "solution": [
          "35H = 0011 0101,  70H = 0111 0000  →  0, 0",
          "A5H = 1010 0101  →  1",
          {
            "he": "0 ו־0 נתנו 1 → `OF = 1`",
            "ru": "0 и 0 дали 1 → OF = 1",
            "en": "0 and 0 gave 1 → OF = 1"
          },
          {
            "he": "תשובה: 1",
            "ru": "Ответ: 1",
            "en": "Answer: 1"
          }
        ]
      },
      {
        "id": "b4",
        "group": "tab",
        "label": {
          "he": "שורה 12",
          "ru": "Строка 12",
          "en": "Row 12"
        },
        "kind": "text",
        "text": {
          "he": "`AX = 5F2FH`, ואז `SUB AX,327H`. מה יהיה ב־`AX`?",
          "ru": "AX = 5F2FH, потом SUB AX,327H. Что будет в AX?",
          "en": "AX = 5F2FH, then SUB AX,327H. What is in AX?"
        },
        "example": {
          "he": "`4A3CH − 0212H = 482AH`",
          "ru": "4A3CH − 0212H = 482AH",
          "en": "4A3CH − 0212H = 482AH"
        },
        "answer": {
          "accept": [
            "5C08",
            "5C08H"
          ]
        },
        "hints": [
          {
            "he": "משלימים: `327H = 0327H`, ומחסרים מימין לשמאל.",
            "ru": "Дописываем: 327H = 0327H и вычитаем справа налево.",
            "en": "Pad: 327H = 0327H, and subtract right to left."
          }
        ],
        "solution": [
          "F − 7 = 8",
          "2 − 2 = 0",
          "F − 3 = C",
          "5 − 0 = 5",
          {
            "he": "תשובה: `5C08H`",
            "ru": "Ответ: 5C08H",
            "en": "Answer: 5C08H"
          }
        ]
      },
      {
        "id": "m1",
        "group": "mem",
        "label": {
          "he": "טבלת מעקב",
          "ru": "Таблица слежения",
          "en": "Tracking table"
        },
        "kind": "text",
        "text": {
          "he": "בטבלת המעקב מהשיעור, מה יש ב־`AX` בסוף (`MOV AX,[DI+1]` כש־`DI = 203H`, `204H = 5B`, `205H = 86`)?",
          "ru": "В таблице слежения с урока что в AX в конце (MOV AX,[DI+1] при DI = 203H, 204H = 5B, 205H = 86)?",
          "en": "In the tracking table from class, what is in AX at the end (MOV AX,[DI+1] with DI = 203H, 204H = 5B, 205H = 86)?"
        },
        "example": {
          "he": "אם `[300H] = 11` ו־`[301H] = 22`, אז `mov ax,[300h]` נותן `2211H`.",
          "ru": "Если [300H] = 11 и [301H] = 22, то mov ax,[300h] даёт 2211H.",
          "en": "If [300H] = 11 and [301H] = 22, then mov ax,[300h] gives 2211H."
        },
        "answer": {
          "accept": [
            "865B",
            "865BH"
          ]
        },
        "hints": [
          {
            "he": "`AL` מהתא הראשון, `AH` מהשני.",
            "ru": "AL из первой ячейки, AH из второй.",
            "en": "AL from the first cell, AH from the second."
          }
        ],
        "solution": [
          "203H + 1 = 204H",
          "AL = [204H] = 5B",
          "AH = [205H] = 86",
          {
            "he": "תשובה: `865BH`",
            "ru": "Ответ: 865BH",
            "en": "Answer: 865BH"
          }
        ]
      },
      {
        "id": "m2",
        "group": "mem",
        "label": {
          "he": "אחרי 399",
          "ru": "После 399",
          "en": "After 399"
        },
        "kind": "text",
        "text": {
          "he": "`SI = 399H`. מה הכתובת של `[SI+1]`?",
          "ru": "SI = 399H. Какой адрес у [SI+1]?",
          "en": "SI = 399H. What is the address of [SI+1]?"
        },
        "example": {
          "he": "`3FFH + 1 = 400H`",
          "ru": "3FFH + 1 = 400H",
          "en": "3FFH + 1 = 400H"
        },
        "answer": {
          "accept": [
            "39A",
            "39AH"
          ]
        },
        "hints": [
          {
            "he": "ב־`hex` אחרי `9` בא `A`.",
            "ru": "В hex после 9 идёт A.",
            "en": "In hex, A comes after 9."
          }
        ],
        "solution": [
          "9 + 1 = A",
          "399H + 1 = 39AH",
          {
            "he": "תשובה: `39AH` (לא `400H`)",
            "ru": "Ответ: 39AH (не 400H)",
            "en": "Answer: 39AH (not 400H)"
          }
        ]
      },
      {
        "id": "m3",
        "group": "mem",
        "label": {
          "he": "חוקי או לא",
          "ru": "Можно или нет",
          "en": "Allowed or not"
        },
        "kind": "choice",
        "text": {
          "he": "איזו פקודה חוקית?",
          "ru": "Какая команда разрешена?",
          "en": "Which command is allowed?"
        },
        "options": [
          "MOV AX,BL",
          "MOV AL,[BX]",
          "MOV AL,256"
        ],
        "example": {
          "he": "`MOV AL,50H` חוקי: שתי ספרות `hex` = 8 ביט.",
          "ru": "MOV AL,50H разрешена: две hex-цифры = 8 бит.",
          "en": "MOV AL,50H is allowed: two hex digits = 8 bits."
        },
        "answer": {
          "index": 1
        },
        "hints": [
          {
            "he": "בדקו גודל, מקסימום 255, וסוגריים.",
            "ru": "Проверь размер, максимум 255 и скобки.",
            "en": "Check size, the 255 maximum and brackets."
          }
        ],
        "solution": [
          {
            "he": "`MOV AX,BL`: 16 מול 8 ❌",
            "ru": "MOV AX,BL: 16 против 8 ❌",
            "en": "MOV AX,BL: 16 vs 8 ❌"
          },
          {
            "he": "`MOV AL,[BX]`: `BX` מותר בסוגריים ✅",
            "ru": "MOV AL,[BX]: BX можно в скобках ✅",
            "en": "MOV AL,[BX]: BX is allowed in brackets ✅"
          },
          {
            "he": "`MOV AL,256`: יותר מ־255 ❌",
            "ru": "MOV AL,256: больше 255 ❌",
            "en": "MOV AL,256: above 255 ❌"
          }
        ]
      }
    ],
    "ai": [
      {
        "id": "a1",
        "level": 2,
        "label": {
          "he": "נשא בחיבור",
          "ru": "Перенос при сложении",
          "en": "Carry on addition"
        },
        "kind": "number",
        "text": {
          "he": "`MOV AL,0F0H` ואז `ADD AL,20H`. מה `CF`?",
          "ru": "MOV AL,0F0H, потом ADD AL,20H. Чему равен CF?",
          "en": "MOV AL,0F0H then ADD AL,20H. What is CF?"
        },
        "example": {
          "he": "`10H + 20H = 30H` נכנס, `CF = 0`.",
          "ru": "10H + 20H = 30H помещается, CF = 0.",
          "en": "10H + 20H = 30H fits, CF = 0."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "`F0H = 240`, `20H = 32`. זה נכנס ב־255?",
            "ru": "F0H = 240, 20H = 32. Помещается в 255?",
            "en": "F0H = 240, 20H = 32. Does it fit in 255?"
          }
        ],
        "solution": [
          "240 + 32 = 272 > 255",
          "272 − 256 = 16 = 10H",
          {
            "he": "לא נכנס → `CF = 1`",
            "ru": "Не поместилось → CF = 1",
            "en": "Did not fit → CF = 1"
          },
          {
            "he": "תשובה: 1",
            "ru": "Ответ: 1",
            "en": "Answer: 1"
          }
        ]
      },
      {
        "id": "a2",
        "level": 1,
        "label": {
          "he": "דגל האפס",
          "ru": "Флаг нуля",
          "en": "Zero flag"
        },
        "kind": "number",
        "text": {
          "he": "`MOV AL,1` ואז `DEC AL`. מה `ZF`?",
          "ru": "MOV AL,1, потом DEC AL. Чему равен ZF?",
          "en": "MOV AL,1 then DEC AL. What is ZF?"
        },
        "example": {
          "he": "`MOV AL,2` ואז `DEC AL`: `AL = 1`, `ZF = 0`.",
          "ru": "MOV AL,2, потом DEC AL: AL = 1, ZF = 0.",
          "en": "MOV AL,2 then DEC AL: AL = 1, ZF = 0."
        },
        "answer": {
          "value": "1"
        },
        "hints": [
          {
            "he": "`1 − 1`",
            "ru": "1 − 1",
            "en": "1 − 1"
          }
        ],
        "solution": [
          "AL = 0",
          {
            "he": "התוצאה אפס → `ZF = 1`",
            "ru": "Результат ноль → ZF = 1",
            "en": "The result is zero → ZF = 1"
          },
          {
            "he": "תשובה: 1",
            "ru": "Ответ: 1",
            "en": "Answer: 1"
          }
        ]
      }
    ]
  }
};
