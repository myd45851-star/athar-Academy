(() => {
  let done;
  const ready = new Promise(r => done = r);
  // الموقع بيطلب قاعدة البيانات من هنا، ومبياخدهاش غير بعد تسجيل الدخول
  window.claude = { use: async n => n === 'db' ? ready : n === 'downloads' ? {
    save: async ({ filename, data }) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(data); a.download = filename; a.click();
    } } : null };

  addEventListener('DOMContentLoaded', () => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:1000;background:#0f4a36;display:flex;align-items:center;justify-content:center;padding:20px';
    box.innerHTML = `<form style="background:#fffdf8;color:#1d2b24;border-radius:22px;padding:24px;width:100%;max-width:360px;display:grid;gap:10px">
      <h2 style="margin:0;text-align:center">أكاديمية أثر</h2><p style="margin:0;text-align:center">دخول المشرفين</p>
      <input name="who" placeholder="اسم المشرف" required autocomplete="name">
      <input name="email" type="email" placeholder="الإيميل" required autocomplete="username">
      <input name="pass" type="password" placeholder="كلمة المرور" required autocomplete="current-password">
      <button class="main">دخول</button><p role="status" style="margin:0;text-align:center"></p></form>`;
    document.body.append(box);
    const f = box.querySelector('form'), msg = f.querySelector('[role=status]');
    const cfg = window.FIREBASE_CONFIG;
    if (!window.firebase) { msg.textContent = 'مفيش اتصال بالإنترنت. افتح الصفحة تاني.'; return; }
    if (!cfg || !cfg.apiKey) { msg.textContent = 'لسه ملف firebase-config.js متملاش.'; return; }
    firebase.initializeApp(cfg);
    const auth = firebase.auth(), db = firebase.firestore();
    try { f.who.value = localStorage.getItem('who') || ''; } catch (e) {}

    f.onsubmit = async e => {
      e.preventDefault(); msg.textContent = 'جاري الدخول…';
      try { localStorage.setItem('who', f.who.value.trim()); } catch (e) {}
      try { await auth.signInWithEmailAndPassword(f.email.value.trim(), f.pass.value); }
      catch (e) { msg.textContent = 'الإيميل أو كلمة المرور غلط.'; }
    };

    let entered = false;
    auth.onAuthStateChanged(async u => {
      if (!u || entered) return;
      try { await db.collection('kids').limit(1).get(); }
      catch (e) { msg.textContent = 'الإيميل ده مش في قايمة المشرفين.'; await auth.signOut(); return; }
      entered = true;
      window.ATHAR_WHO = f.who.value.trim() || u.email;
      box.remove(); done(db);
      const out = document.createElement('button');
      out.textContent = 'خروج (' + window.ATHAR_WHO + ')';
      out.onclick = async () => { await auth.signOut(); location.reload(); };
      document.querySelector('main, body').prepend(out);
    });
  });
})();
