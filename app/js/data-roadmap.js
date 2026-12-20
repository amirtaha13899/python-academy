/* PYTHON ACADEMY — نقشه راه ۲۶ مرحله‌ای، مسیرهای تخصصی و واژه‌نامه */
(function () {
  const R = [
    { n: 1, title: "آشنایی با برنامه‌نویسی و Python", desc: "برنامه‌نویسی چیست، زبان چیست، Python چه ویژگی‌هایی دارد و کجا به کار می‌آید.", lessons: ["c1l1","c1l2","c1l3","c1l4","c1l5"], prereq: [], hours: 2, skills: ["درک برنامه‌نویسی", "شناخت Python", "تفکر الگوریتمی"], project: "یک گزارش کوتاه بنویس که Python در سه کار روزمره چطور کمک می‌کند." },
    { n: 2, title: "نصب و راه‌اندازی محیط توسعه", desc: "نصب Python، محیط کدنویسی، اجرای اولین برنامه، مفهوم Interpreter و خطاهای ابتدایی.", lessons: ["c1l6","c1l7","c1l8","c1l9","c1l10","c1l11","c1l12","c1l13","c1l14"], prereq: [1], hours: 3, skills: ["نصب Python", "اجرای فایل py", "خواندن خطا"], project: "برنامه‌ای بنویس که نام و سن را چاپ کند و با کامنت توضیح بده هر خط چه می‌کند." },
    { n: 3, title: "متغیرها و انواع داده", desc: "متغیر، int، float، str، bool و تبدیل نوع.", lessons: ["c2l1","c2l2","c2l3"], prereq: [2], hours: 2, skills: ["تعریف متغیر", "تشخیص نوع داده", "تبدیل نوع"], project: "اطلاعات یک دانشجو (نام، سن، معدل، وضعیت ثبت‌نام) را در متغیر بریز و چاپ کن." },
    { n: 4, title: "عملگرها و محاسبات", desc: "عملیات ریاضی، مقایسه، عملگرهای منطقی و اولویت آن‌ها.", lessons: ["c2l5","c2l6"], prereq: [3], hours: 2, skills: ["محاسبات", "مقایسه", "منطق بولین"], project: "محاسبه‌گر سود و تخفیف بنویس که درصد و مبلغ را بگیرد." },
    { n: 5, title: "ورودی و خروجی", desc: "input، print و مدیریت ورودی کاربر.", lessons: ["c2l4"], prereq: [3], hours: 2, skills: ["گرفتن ورودی", "قالب‌بندی خروجی"], project: "برنامه‌ای بنویس که نام کاربر را بگیرد و پیام خوش‌آمد شخصی چاپ کند." },
    { n: 6, title: "رشته‌ها و متدهای آن", desc: "رشته، اندیس، برش، f-string و متدهای پرکاربرد.", lessons: ["c2l7"], prereq: [5], hours: 2, skills: ["کار با str", "f-string", "متدهای رشته"], project: "پاک‌سازی نام کاربر: حذف فاصله اضافه، بزرگ کردن حرف اول و ساخت ایمیل." },
    { n: 7, title: "شرط‌ها و منطق برنامه", desc: "if، elif، else، شرط تو در تو و Truthy/Falsy.", lessons: ["c3l1","c3l2","c3l3","c3l4","c3l6"], prereq: [4], hours: 3, skills: ["تصمیم‌گیری", "اعتبارسنجی ورودی"], project: "سیستم نمره: عدد بگیرد و با اعتبارسنجی محدوده، وضعیت قبولی را بگوید." },
    { n: 8, title: "حلقه‌های تکرار", desc: "for، while، break، continue و حلقه تو در تو.", lessons: ["c4l1","c4l2","c4l3","c4l4","c4l5"], prereq: [7], hours: 3, skills: ["تکرار", "شمارنده", "حلقه تو در تو"], project: "جدول ضرب ۱۰×۱۰ را با حلقه تو در تو چاپ کن." },
    { n: 9, title: "لیست، تاپل و مجموعه", desc: "ساختار داده، اندیس، افزودن و حذف، تفاوت tuple و set.", lessons: ["c5l1","c5l2"], prereq: [8], hours: 2, skills: ["کار با list", "درک تغییرناپذیری", "حذف تکراری"], project: "فهرست نمرات یک کلاس را بگیر، بیشترین و کمترین را پیدا کن." },
    { n: 10, title: "دیکشنری‌ها", desc: "کلید-مقدار، پیمایش، متدها و List Comprehension.", lessons: ["c5l3","c5l4"], prereq: [9], hours: 2, skills: ["dict", "جستجوی سریع", "comprehension"], project: "دفترچه تلفن کوچک با افزودن، جستجو و حذف مخاطب." },
    { n: 11, title: "توابع و محدوده متغیرها", desc: "تعریف تابع، پارامتر، return، *args، **kwargs، lambda و scope.", lessons: ["c6l1","c6l2","c6l3"], prereq: [10], hours: 3, skills: ["طراحی تابع", "return", "scope"], project: "مجموعه‌ای از توابع ماشین‌حساب با اعتبارسنجی و خروجی واحد." },
    { n: 12, title: "ماژول‌ها و پکیج‌ها", desc: "import، ساخت ماژول، pip و محیط مجازی.", lessons: ["c10l1","c10l2"], prereq: [11], hours: 2, skills: ["import", "ساخت پکیج", "virtualenv"], project: "دو فایل بساز: ابزار محاسبات و برنامه اصلی که از آن import می‌کند." },
    { n: 13, title: "مدیریت خطاها", desc: "try، except، else، finally و raise.", lessons: ["c8l1","c8l2"], prereq: [12], hours: 2, skills: ["گرفتن خطا", "پیام خطای روشن", "raise"], project: "برنامه تقسیم که خطای تقسیم بر صفر و ورودی غیرعدد را با پیام فارسی مدیریت کند." },
    { n: 14, title: "کار با فایل‌ها", desc: "خواندن و نوشتن فایل متنی، JSON و CSV.", lessons: ["c7l1","c7l2"], prereq: [13], hours: 3, skills: ["open/with", "JSON", "CSV"], project: "فهرست خرید را در فایل JSON ذخیره کن و بعد از اجرای دوباره بخوان." },
    { n: 15, title: "برنامه‌نویسی شی‌گرا (OOP)", desc: "class، object، وراثت، پلی‌مورفیسم، متدهای جادویی.", lessons: ["c9l1","c9l2","c9l3"], prereq: [14], hours: 4, skills: ["class", "وراثت", "__init__"], project: "مدل ساده کتابخانه با کلاس Book و Member." },
    { n: 16, title: "کتابخانه‌های استاندارد Python", desc: "generator، context manager و ابزارهایی که در Python آماده است.", lessons: ["c11l1","c11l3"], prereq: [15], hours: 3, skills: ["yield", "with", "std-lib"], project: "یک generator برای خواندن مرحله‌ای داده و یک context manager برای اندازه‌گیری زمان." },
    { n: 17, title: "الگوریتم و حل مسئله", desc: "پیچیدگی Big O، جستجو و مرتب‌سازی.", lessons: ["c12l1","c12l2"], prereq: [16], hours: 3, skills: ["تحلیل پیچیدگی", "جستجوی دودویی", "مرتب‌سازی"], project: "پیاده‌سازی جستجوی دودویی روی لیست مرتب و شمارش مقایسه‌ها." },
    { n: 18, title: "ساختمان داده‌ها", desc: "Stack، Queue و کاربردهای واقعی.", lessons: ["c12l3"], prereq: [17], hours: 2, skills: ["stack", "queue", "طراحی داده"], project: "بررسی توازن پرانتزها با Stack." },
    { n: 19, title: "Debugging و تست نرم‌افزار", desc: "unit test، logging و روش پیدا کردن خطا.", lessons: ["c15l1","c15l2"], prereq: [18], hours: 3, skills: ["assert", "unittest", "logging"], project: "برای توابع مرحله ۱۱ تست بنویس و یک باگ عمدی را با تست پیدا کن." },
    { n: 20, title: "Git و GitHub", desc: "کنترل نسخه، کامیت، شاخه و Pull Request.", lessons: ["c20l1","c20l2","c20l3"], prereq: [19], hours: 3, skills: ["git", "GitHub", "Pull Request"], project: "پروژه تمرین را روی GitHub منتشر کن و یک شاخه و PR بساز." },
    { n: 21, title: "کار با API و JSON", desc: "HTTP، REST، requests و پردازش پاسخ JSON.", lessons: ["c13l1","c13l2"], prereq: [20], hours: 3, skills: ["requests", "JSON", "خطای شبکه"], project: "از یک API عمومی داده بگیر، فیلتر کن و خلاصه چاپ کن." },
    { n: 22, title: "پایگاه داده و SQL", desc: "SQLite، جدول، CRUD و کوئری.", lessons: ["c14l1","c14l2"], prereq: [21], hours: 4, skills: ["SQL", "sqlite3", "CRUD"], project: "دفترچه مخاطبین با ذخیره‌سازی در SQLite." },
    { n: 23, title: "برنامه‌نویسی پیشرفته Python", desc: "decorator، match/case و الگوهای حرفه‌ای.", lessons: ["c11l2","c3l5","c2l8"], prereq: [22], hours: 3, skills: ["decorator", "match", "None-safe"], project: "decorator برای اندازه‌گیری زمان اجرای تابع بنویس." },
    { n: 24, title: "برنامه‌نویسی Async", desc: "threading، asyncio و اجرای هم‌زمان.", lessons: ["c16l1","c16l2"], prereq: [23], hours: 3, skills: ["thread", "async/await", "هم‌زمانی"], project: "دو کار کند را هم‌زمان اجرا کن و زمان کل را مقایسه کن." },
    { n: 25, title: "پروژه‌های واقعی", desc: "اتوماسیون، پردازش CSV/JSON و یک وب‌سرویس کوچک.", lessons: ["c17l1","c17l2","c18l1","c18l2"], prereq: [24], hours: 6, skills: ["اتوماسیون", "FastAPI", "پردازش داده"], project: "یک ابزار خط فرمان بساز که پوشه را سازمان‌دهی و گزارش بسازد." },
    { n: 26, title: "ورود به حوزه‌های تخصصی", desc: "انتخاب مسیر: هوش مصنوعی، داده، وب، اتوماسیون یا LLM.", lessons: ["c19l1"], prereq: [25], hours: 4, skills: ["انتخاب مسیر", "برنامه‌ریزی یادگیری"], project: "یک مسیر تخصصی انتخاب کن و برنامه ۳۰ روزه بنویس." }
  ];

  const TRACKS = [
    {
      id: "ai", title: "هوش مصنوعی و Machine Learning", icon: "🧠", color: "brand",
      desc: "از ریاضیات کاربردی و NumPy تا آموزش مدل با scikit-learn و ارزیابی نتیجه.",
      lessons: ["c12l3","c18l2","c19l1"], stages: [17,18,19,23],
      outcomes: ["کار با NumPy و pandas", "آموزش مدل طبقه‌بندی", "ارزیابی مدل با دقت و recall", "ساخت اولین پیش‌بینی واقعی"],
      project: "پیش‌بینی قیمت خانه با یک دیتاست کوچک و گزارش دقت مدل.",
      hours: 60
    },
    {
      id: "data", title: "تحلیل داده و Data Science", icon: "📊", color: "teal",
      desc: "پاک‌سازی داده، تحلیل اکتشافی، نمودار و گزارش تصمیم‌ساز.",
      lessons: ["c5l4","c18l2","c14l1"], stages: [9,10,17,22],
      outcomes: ["خواندن CSV واقعی", "گروه‌بندی و تجمیع", "نمودار و گزارش", "تشخیص داده نامعتبر"],
      project: "تحلیل فروش یک فروشگاه از فایل CSV و ساخت گزارش سه‌خطی مدیریتی.",
      hours: 45
    },
    {
      id: "web", title: "توسعه وب با Django و FastAPI", icon: "🌐", color: "amber",
      desc: "ساخت API، مسیر‌دهی، اعتبارسنجی، احراز هویت و اتصال به پایگاه داده.",
      lessons: ["c17l1","c17l2","c14l2"], stages: [21,22,24],
      outcomes: ["ساخت endpoint", "مدل داده", "احراز هویت", "مستندسازی API"],
      project: "API مدیریت وظایف با FastAPI و ذخیره‌سازی SQLite.",
      hours: 70
    },
    {
      id: "automation", title: "اتوماسیون و اسکریپت‌نویسی", icon: "⚙️", color: "teal",
      desc: "کارهای تکراری ویندوز و لینوکس را با Python خودکار کن.",
      lessons: ["c7l1","c7l2","c18l1"], stages: [14,18,25],
      outcomes: ["کار با فایل و پوشه", "پردازش دسته‌ای", "زمان‌بندی اجرا", "گزارش خودکار"],
      project: "ابزاری که هر شب پوشه دانلودها را دسته‌بندی و گزارش اکسل بسازد.",
      hours: 35
    },
    {
      id: "llm", title: "هوش مصنوعی مولد و LLM API", icon: "✨", color: "brand",
      desc: "کار با API مدل‌های زبانی، طراحی prompt، مدیریت هزینه و خطا.",
      lessons: ["c13l1","c13l2","c17l1"], stages: [21,23,24],
      outcomes: ["فراخوانی API مدل", "طراحی prompt", "مدیریت توکن و خطا", "ساخت دستیار متنی"],
      project: "دستیار خلاصه‌سازی متن با API و ذخیره تاریخچه در فایل.",
      hours: 40
    },
    {
      id: "tools", title: "توسعه ابزارهای کاربردی", icon: "🧰", color: "amber",
      desc: "از اسکریپت کوچک تا ابزار خط فرمان قابل نصب با pip.",
      lessons: ["c6l1","c8l1","c10l2","c18l1"], stages: [11,12,13,25],
      outcomes: ["طراحی CLI", "بسته‌بندی پکیج", "مدیریت خطا", "مستندسازی ابزار"],
      project: "ابزار خط فرمان «نوت‌بوک» با افزودن، جستجو و خروجی Markdown.",
      hours: 30
    }
  ];

  const GLOSSARY = [
    { fa: "متغیر", en: "Variable", def: "نامی برای نگه‌داشتن یک مقدار در حافظه.", ex: "age = 20" },
    { fa: "رشته", en: "String", def: "دنباله‌ای از نویسه‌ها برای نگه‌داشتن متن.", ex: 'name = "سارا"' },
    { fa: "عدد صحیح", en: "Integer", def: "عدد کامل بدون اعشار.", ex: "count = 5" },
    { fa: "عدد اعشاری", en: "Float", def: "عدد با بخش اعشاری.", ex: "pi = 3.14" },
    { fa: "بولین", en: "Boolean", def: "مقداری که فقط درست یا نادرست است.", ex: "is_ready = True" },
    { fa: "عملگر", en: "Operator", def: "نمادی که روی مقدارها عمل انجام می‌دهد.", ex: "a + b" },
    { fa: "شرط", en: "Condition", def: "عبارتی که درست یا نادرست بودنش بررسی می‌شود.", ex: "if age >= 18:" },
    { fa: "حلقه", en: "Loop", def: "تکرار یک بلوک کد.", ex: "for i in range(3):" },
    { fa: "تابع", en: "Function", def: "بلوک کدی با نام که یک کار مشخص انجام می‌دهد.", ex: "def add(a, b): return a + b" },
    { fa: "پارامتر", en: "Parameter", def: "متغیری که تابع برای دریافت ورودی تعریف می‌کند.", ex: "def greet(name):" },
    { fa: "آرگومان", en: "Argument", def: "مقدار واقعی که هنگام صدا زدن تابع فرستاده می‌شود.", ex: "greet(\"علی\")" },
    { fa: "مقدار بازگشتی", en: "Return value", def: "مقداری که تابع به فراخواننده برمی‌گرداند.", ex: "return total" },
    { fa: "لیست", en: "List", def: "مجموعه مرتب و قابل تغییر از مقدارها.", ex: "[1, 2, 3]" },
    { fa: "تاپل", en: "Tuple", def: "مجموعه مرتب که تغییر نمی‌کند.", ex: "(1, 2)" },
    { fa: "مجموعه", en: "Set", def: "مجموعه بدون ترتیب و بدون عضو تکراری.", ex: "{1, 2, 3}" },
    { fa: "دیکشنری", en: "Dictionary", def: "مجموعه‌ای از جفت کلید و مقدار.", ex: '{"name": "سارا"}' },
    { fa: "کلید", en: "Key", def: "نام یکتا در دیکشنری برای دسترسی به مقدار.", ex: "d[\"name\"]" },
    { fa: "اندیس", en: "Index", def: "شماره جایگاه یک عضو در لیست یا رشته.", ex: "items[0]" },
    { fa: "برش", en: "Slicing", def: "انتخاب بخشی از یک لیست یا رشته.", ex: "text[0:3]" },
    { fa: "فهرست‌فهم", en: "List Comprehension", def: "ساخت لیست در یک خط با حلقه و شرط.", ex: "[x*2 for x in nums]" },
    { fa: "ماژول", en: "Module", def: "فایلی از کد Python که قابل import است.", ex: "import math" },
    { fa: "پکیج", en: "Package", def: "پوشه‌ای از ماژول‌ها که کنار هم توزیع می‌شوند.", ex: "from mypkg import tool" },
    { fa: "خطا", en: "Exception", def: "رخدادی که اجرای برنامه را متوقف می‌کند.", ex: "try: ... except ValueError:" },
    { fa: "کلاس", en: "Class", def: "قالبی برای ساختن شیء با ویژگی و رفتار.", ex: "class Book:" },
    { fa: "شیء", en: "Object", def: "نمونه‌ای ساخته‌شده از یک کلاس.", ex: "b = Book()" },
    { fa: "سازنده", en: "Constructor", def: "متدی که هنگام ساختن شیء اجرا می‌شود.", ex: "def __init__(self):" },
    { fa: "وراثت", en: "Inheritance", def: "ساختن کلاس جدید از کلاس موجود.", ex: "class Novel(Book):" },
    { fa: "چندریختی", en: "Polymorphism", def: "یک نام، رفتارهای مختلف در کلاس‌های مختلف.", ex: "obj.describe()" },
    { fa: "تکرارگر", en: "Iterator", def: "شیئی که عضوها را یکی‌یکی می‌دهد.", ex: "for x in items:" },
    { fa: "مولد", en: "Generator", def: "تابعی که با yield مقدار تولید می‌کند.", ex: "yield i" },
    { fa: "تزئین‌گر", en: "Decorator", def: "تابعی که رفتار تابع دیگر را تغییر می‌دهد.", ex: "@timer" },
    { fa: "مدیر بافت", en: "Context Manager", def: "ابزاری برای مدیریت منابع با with.", ex: "with open(f) as fh:" },
    { fa: "محیط مجازی", en: "Virtual Environment", def: "محیط جدا برای پکیج‌های یک پروژه.", ex: "python -m venv .venv" },
    { fa: "مدیر بسته", en: "pip", def: "ابزار نصب پکیج‌های Python.", ex: "pip install requests" },
    { fa: "تست واحد", en: "Unit Test", def: "تستی که یک بخش کوچک کد را جدا بررسی می‌کند.", ex: "assert add(2,3) == 5" },
    { fa: "اشکال‌زدایی", en: "Debugging", def: "پیدا کردن و رفع علت خطا.", ex: "print(repr(value))" },
    { fa: "گزارش وقایع", en: "Logging", def: "ثبت رویدادهای برنامه برای بررسی بعدی.", ex: "logging.info(\"start\")" },
    { fa: "پیچیدگی", en: "Big O", def: "تخمین رشد زمان اجرا با بزرگ شدن ورودی.", ex: "O(n log n)" },
    { fa: "پشته", en: "Stack", def: "ساختاری که آخرین عضو اول خارج می‌شود.", ex: "stack.append(x)" },
    { fa: "صف", en: "Queue", def: "ساختاری که اولین عضو اول خارج می‌شود.", ex: "queue.pop(0)" },
    { fa: "درخواست HTTP", en: "HTTP Request", def: "پیامی که برنامه برای گرفتن داده از سرور می‌فرستد.", ex: 'requests.get(url)' },
    { fa: "پاسخ JSON", en: "JSON Response", def: "قالب متنی داده که API برمی‌گرداند.", ex: '{"ok": true}' },
    { fa: "کوئری", en: "Query", def: "دستور پرس‌وجو از پایگاه داده.", ex: "SELECT * FROM books" },
    { fa: "مخزن", en: "Repository", def: "پوشه پروژه به‌همراه تاریخچه Git.", ex: "git init" },
    { fa: "کامیت", en: "Commit", def: "ثبت یک نقطه از تغییرات در Git.", ex: 'git commit -m "msg"' },
    { fa: "شاخه", en: "Branch", def: "خط جداگانه کار در Git.", ex: "git switch -c feature" },
    { fa: "ناهمگام", en: "Async", def: "اجرای کارها بدون معطل ماندن برنامه.", ex: "await fetch()" },
    { fa: "رشته قالبی", en: "f-string", def: "رشته‌ای که متغیر داخل آن جای‌گذاری می‌شود.", ex: 'f"سلام {name}"' }
  ];

  window.ROADMAP = R;
  window.TRACKS = TRACKS;
  window.GLOSSARY = GLOSSARY;
})();
