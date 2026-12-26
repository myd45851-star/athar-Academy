أولاً: Firebase (console.firebase.google.com)
1. Create project باسم الأكاديمية.
2. Build > Authentication > Get started > فعّل Email/Password.
3. من Users > Add user: ضيف إيميل كل مشرف، بنفس كلمة المرور الموحدة (طويلة، مش أقل من 10 حروف).
4. من Authentication > Settings > User actions: اقفل Enable create (sign-up).
5. Build > Firestore Database > Create database > Production mode.
6. تبويب Rules: الصق محتوى firestore.rules بعد ما تكتب إيميلات المشرفين (بحروف صغيرة)، ودوس Publish.
7. Project settings > Your apps > أيقونة الويب </> > انسخ apiKey و authDomain و projectId و appId في ملف firebase-config.js.

ثانياً: GitHub (github.com)
1. اعمل حساب باسم الأكاديمية، مثلاً athar-academy.
2. New repository باسم: اسم-الحساب.github.io  (Public).
3. Add file > Upload files: ارفع index.html و login.js و firebase-config.js فقط، ثم Commit.
4. Settings > Pages: Branch = main. استنى دقايق وافتح الرابط.

ثالثاً: Firebase > Authentication > Settings > Authorized domains: ضيف اسم-الحساب.github.io

لما تعدّل الموقع بعدين: ارفع index.html الجديد بس. البيانات في Firebase ومش هتتأثر.
متكتبش كلمة المرور في أي ملف.
