/* PYTHON ACADEMY — دوره ۲۰: Git و GitHub (محتوای تکمیلی نقشه راه) */
(function () {
  const git = {
    id: "c20",
    title: "مرحله ۲۰: Git و GitHub",
    level: "متوسط",
    desc: "کنترل نسخه، تاریخچه تغییرات، کار تیمی و انتشار پروژه روی GitHub.",
    lessons: []
  };

  git.lessons.push({
    id: "c20l1", title: "Git چیست و چرا لازم است؟", level: "متوسط",
    goal: "بفهمی Git چه مشکلی را حل می‌کند و چطور تاریخچه تغییرات کد را نگه می‌دارد.",
    explain: "Git یک سیستم کنترل نسخه (Version Control System) است. کنترل نسخه یعنی نگه‌داشتن تاریخچه کامل تغییرات فایل‌ها، تا هر لحظه بتوانی ببینی چه چیزی عوض شده و در صورت نیاز به نسخه قبلی برگردی. بدون Git، برای هر تغییر مجبور می‌شوی فایل‌هایی مثل «project-final-2-ok.py» بسازی و خیلی زود گم می‌شوی.",
    why: "کد همیشه در حال تغییر است. ممکن است یک تغییر جدید برنامه را خراب کند. Git اجازه می‌دهد هر تغییر یک «نقطه بازگشت» مطمئن داشته باشد.",
    problem: "بدون کنترل نسخه، پیدا کردن علت خرابی سخت است، کار هم‌زمان دو نفر روی یک فایل به تداخل می‌خورد و انتشار پروژه روی اینترنت نظم ندارد.",
    parts: "مخزن (Repository) محل نگهداری پروژه و تاریخچه است. کامیت (Commit) یک عکس فوری از تغییرات است. شاخه (Branch) خط جداگانه‌ای از کار است. ریموت (Remote) نسخه‌ای از مخزن روی سرور مثل GitHub است.",
    realworld: "تیم‌های نرم‌افزاری، حتی تیم‌های دو نفره، روزانه از Git استفاده می‌کنند. اکثر آگهی‌های شغلی برنامه‌نویسی Git را به‌عنوان مهارت پایه می‌خواهند.",
    code: "git init\ngit status\ngit add main.py\ngit commit -m \"اولین کامیت: برنامه سلام دنیا\"\ngit log --oneline",
    codelines: "خط اول یک مخزن Git در پوشه فعلی می‌سازد. خط دوم وضعیت فایل‌ها را نشان می‌دهد. خط سوم فایل main.py را به مرحله بعد اضافه می‌کند. خط چهارم تغییرات را با یک پیام توضیحی ثبت می‌کند. خط پنجم فهرست کوتاه کامیت‌ها را نشان می‌دهد.",
    output: "Initialized empty Git repository in /home/user/project/.git/\n[main 3f2a1c9] اولین کامیت: برنامه سلام دنیا\n 1 file changed, 1 insertion(+)\n3f2a1c9 اولین کامیت: برنامه سلام دنیا",
    mistakes: "پیام کامیت مبهم مثل «fix» یا «update» نوشتن. کامیت کردن همه فایل‌های پروژه با هم بدون بررسی. فراموش کردن git status قبل از commit.",
    pro: "هر کامیت را کوچک و یک‌موضوعی نگه دار. پیام کامیت را با فعل امری و توضیح دلیل بنویس، نه فقط شرح ظاهری تغییر.",
    compare: "Git محلی است و نیازی به اینترنت ندارد. GitHub یک سرویس آنلاین برای نگهداری مخزن Git و همکاری است.",
    summary: "Git تاریخچه تغییرات کد را نگه می‌دارد. مخزن، کامیت و شاخه سه مفهوم پایه هستند. پیام کامیت خوب، تاریخچه خوانا می‌سازد.",
    exercise: "یک پوشه بساز، با git init مخزن بساز و یک فایل test.py با محتوای print(\"hi\") بساز. سپس آن را add و commit کن.",
    exerciseAnswer: "git init\ngit add test.py\ngit commit -m \"افزودن فایل آزمایشی test.py\"\ngit log --oneline",
    quiz: { q: "کدام دستور تغییرات را در تاریخچه ثبت می‌کند؟", options: ["git init", "git add", "git commit", "git status"], answer: 2 },
    project: "یک مخزن محلی برای پروژه «دفترچه تمرین» بساز و سه کامیت با پیام‌های روشن ثبت کن."
  });

  git.lessons.push({
    id: "c20l2", title: "GitHub و انتشار پروژه", level: "متوسط",
    goal: "یک مخزن محلی را به GitHub وصل کنی و کد را برای دیگران قابل مشاهده کنی.",
    explain: "GitHub یک میزبان مخزن Git است. وقتی مخزن را به GitHub وصل می‌کنی، یک نسخه پشتیبان آنلاین داری و دیگران می‌توانند کد را ببینند، ایراد بگیرند یا در آن مشارکت کنند. اتصال دو مرحله دارد: ساختن مخزن روی GitHub و معرفی آن به Git محلی به‌عنوان ریموت.",
    why: "کارفرما و همکار از طریق GitHub می‌فهمند تو واقعاً کد نوشته‌ای. رزومه پروژه‌ای بدون مخزن عمومی، اعتماد کمتری می‌سازد.",
    problem: "فرستادن کد با ایمیل یا فشرده‌سازی دستی، تاریخچه را از بین می‌برد و همکاری را سخت می‌کند.",
    parts: "ریموت (Remote) با نام origin شناخته می‌شود. شاخه اصلی معمولاً main است. push ارسال کامیت‌ها به سرور، pull گرفتن تغییرات از سرور و clone ساختن کپی از یک مخزن آنلاین است.",
    realworld: "پروژه‌های متن‌باز، آگهی‌های شغلی و حتی ساخت اپ اندروید با GitHub Actions همه بر پایه GitHub کار می‌کنند.",
    code: "git remote add origin https://github.com/USER/REPO.git\ngit branch -M main\ngit push -u origin main\ngit pull --rebase",
    codelines: "خط اول آدرس مخزن آنلاین را با نام origin ثبت می‌کند. خط دوم نام شاخه فعلی را main می‌گذارد. خط سوم کامیت‌ها را می‌فرستد و شاخه را به origin/main وصل می‌کند. خط چهارم تغییرات سرور را می‌گیرد و بالای کار محلی می‌گذارد.",
    output: "Branch 'main' set up to track 'origin/main'.\nEverything up-to-date",
    mistakes: "گذاشتن رمز عبور یا توکن شخصی داخل کد و کامیت کردن آن. push روی یک مخزن که قبلاً کامیت داشته و بدون pull. ساختن مخزن بدون فایل README و .gitignore.",
    pro: "برای ورود به GitHub از توکن دسترسی شخصی (Personal Access Token) استفاده کن، نه رمز حساب. فایل .venv و __pycache__ را با .gitignore نادیده بگیر.",
    compare: "clone برای شروع از صفر است و مخزن کامل را می‌آورد. pull فقط تغییرات جدید را روی مخزن موجود می‌آورد.",
    summary: "GitHub نسخه آنلاین مخزن Git است. origin نام ریموت است. push ارسال و pull دریافت تغییرات است. هیچ رمزی را کامیت نکن.",
    exercise: "برای پروژه تمرین یک مخزن GitHub بساز و سه کامیت محلی را با push بفرست.",
    exerciseAnswer: "git remote add origin https://github.com/USER/REPO.git\ngit branch -M main\ngit push -u origin main",
    quiz: { q: "برای فرستادن کامیت‌ها به GitHub از چه دستوری استفاده می‌کنیم؟", options: ["git pull", "git push", "git clone", "git fetch"], answer: 1 },
    project: "مخزن «python-practice» را روی GitHub بساز، README کوتاه بنویس و کد را push کن."
  });

  git.lessons.push({
    id: "c20l3", title: "کار تیمی با شاخه و Pull Request", level: "پیشرفته",
    goal: "با شاخه (Branch) و درخواست ادغام (Pull Request) بدون خراب کردن شاخه اصلی کار کنی.",
    explain: "شاخه یعنی یک خط جداگانه از کار که از یک نقطه از تاریخچه شروع می‌شود. هر تغییر مشکوک را در یک شاخه انجام می‌دهی و شاخه اصلی سالم می‌ماند. بعد از اطمینان، شاخه را با main ادغام (merge) می‌کنی. در GitHub این ادغام معمولاً با Pull Request انجام می‌شود؛ یک صفحه که تغییرات را نشان می‌دهد و اجازه بازبینی می‌دهد.",
    why: "اگر مستقیم روی main کد بزنی و کد خراب باشد، همه تیم متوقف می‌شوند. شاخه این ریسک را جدا می‌کند.",
    problem: "چند نفر که هم‌زمان روی main کار کنند، تغییراتشان روی هم می‌افتد و بازبینی ممکن نیست.",
    parts: "شاخه (branch)، سوییچ (checkout/switch)، ادغام (merge)، تعارض (conflict) و Pull Request اجزای این گردش‌کار هستند.",
    realworld: "در تیم‌های واقعی هیچ‌کس مستقیم روی main کد نمی‌زند؛ هر قابلیت یک شاخه و یک PR دارد.",
    code: "git switch -c feature/login\ngit add login.py\ngit commit -m \"افزودن فرم ورود\"\ngit push -u origin feature/login\ngit switch main\ngit merge feature/login",
    codelines: "خط اول شاخه جدید feature/login را می‌سازد و به آن می‌رود. خط دوم فایل را اضافه می‌کند. خط سوم تغییر را ثبت می‌کند. خط چهارم شاخه را به GitHub می‌فرستد تا PR بسازی. خط پنجم به شاخه main برمی‌گردد. خط ششم شاخه را ادغام می‌کند.",
    output: "Switched to a new branch 'feature/login'\n[feature/login 9c1d2ab] افزودن فرم ورود\nMerge made by the 'ort' strategy.",
    mistakes: "کار کردن طولانی روی یک شاخه و دور شدن زیاد از main. فراموش کردن pull قبل از شروع کار جدید. حل تعارض با حذف کد دیگران بدون بررسی.",
    pro: "قبل از هر شاخه جدید، main را به‌روز کن. هر شاخه را کوتاه نگه دار. در PR بنویس چه چیزی تغییر کرد و چرا.",
    compare: "merge تاریخچه شاخه را حفظ می‌کند. rebase تاریخچه را خطی می‌کند و مرتب‌تر است، اما برای شاخه‌های عمومی امن نیست.",
    summary: "شاخه کار را جدا می‌کند. Pull Request بازبینی را ممکن می‌کند. تعارض را با دقت و با مشورت حل کن. main همیشه باید سالم باشد.",
    exercise: "یک شاخه feature/test بساز، یک فایل اضافه کن، کامیت کن، به main برگرد و ادغام کن.",
    exerciseAnswer: "git switch -c feature/test\n# ساخت و ویرایش فایل\ngit add .\ngit commit -m \"افزودن فایل تست\"\ngit switch main\ngit merge feature/test",
    quiz: { q: "ساختن و رفتن به شاخه جدید با کدام دستور انجام می‌شود؟", options: ["git switch -c name", "git branch -d name", "git merge name", "git remote add name"], answer: 0 },
    project: "یک شاخه برای تغییر README بساز، تغییر را کامیت کن و یک Pull Request روی GitHub ثبت کن."
  });

  if (window.COURSES) window.COURSES.push(git);
  else window.COURSES = [git];
})();
