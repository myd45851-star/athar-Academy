(() => {
  let done;
  const ready = new Promise(r => done = r);
  window.claude = { use: async n => n === 'db' ? ready : n === 'downloads' ? {
    save: async ({ filename, data }) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(data); a.download = filename; a.click();
    } } : null };

  // يكتب اسم المشرف على أي يوم اتغير فيه الحفظ أو المراجعة
  function stamped(db) {
    const old = {};
    const said = r => JSON.stringify([r.hifz || '', r.rev || '', r.g1 || '', r.g2 || '']);
    return { collection: name => {
      const col = db.collection(name);
      if (name !== 'kids') return col;
      return {
        onSnapshot: cb => col.onSnapshot(q => { q.docs.forEach(d => old[d.id] = JSON.stringify(d.data())); cb(q); }),
        doc: id => ({
          delete: () => col.doc(id).delete(),
          set: data => {
            const copy = data; // نعدّل نفس الكائن علشان الموقع يشوف الاسم على طول
            const before = old[id] ? JSON.parse(old[id]).recs || {} : null;
            if (before) for (const [day, r] of Object.entries(copy.recs || {})) {
              const b = before[day] || {};
              if (said(r) !== said(b) && (r.hifz || r.rev)) r.by = window.ATHAR_WHO;
              else if (b.by) r.by = b.by;
            }
            old[id] = JSON.stringify(copy);
            return col.doc(id).set(copy);
          }
        })
      };
    } };
  }

  const NAMES = ['محمود عيد', 'اسلام احمد', 'محمد علاء'];
  const norm = t => t.trim().replace(/\s+/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');

  // أول مرة بس: لو قاعدة البيانات فاضية، ارفع طلاب الجهاز ده ليها
  async function moveLocal(db) {
    const local = JSON.parse(localStorage.getItem('circle') || '{}');
    if (!Object.keys(local).length || localStorage.getItem('moved')) return;
    const cloud = await db.collection('kids').limit(1).get({ source: 'server' });
    if (cloud.empty) for (const [id, k] of Object.entries(local)) await db.collection('kids').doc(id).set(k);
    localStorage.setItem('moved', '1');
  }

  addEventListener('DOMContentLoaded', () => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:1000;background:#0f4a36;display:flex;align-items:center;justify-content:center;padding:20px';
    box.innerHTML = `<form style="background:#fffdf8;color:#1d2b24;border-radius:22px;padding:24px;width:100%;max-width:360px;display:grid;gap:10px">
      <h2 style="margin:0;text-align:center">إنت مين؟</h2>
      <input name="who" placeholder="اسم المشرف" aria-label="اسم المشرف" required list="names"><datalist id="names"></datalist>
      <input name="pass" type="password" placeholder="كلمة مرور المشرفين (أول مرة بس)" aria-label="كلمة مرور المشرفين" hidden>
      <button class="main">دخول</button><p role="status" style="margin:0;text-align:center"></p></form>`;
    document.body.append(box);
    const eye = document.createElement('label');
    eye.innerHTML = '<input type="checkbox" style="width:auto"> إظهار كلمة المرور';
    box.querySelector('[name=pass]').after(eye);
    eye.firstChild.onchange = e => box.querySelector('[name=pass]').type = e.target.checked ? 'text' : 'password';
    const f = box.querySelector('form'), msg = f.querySelector('[role=status]'), btn = f.querySelector('button');
    const cfg = window.FIREBASE_CONFIG;
    if (!window.firebase) { msg.textContent = 'مفيش اتصال بالإنترنت. افتح الصفحة تاني.'; return; }
    if (!cfg || !cfg.apiKey) { msg.textContent = 'لسه ملف firebase-config.js متملاش.'; return; }
    firebase.initializeApp(cfg);
    const auth = firebase.auth(), db = firebase.firestore();
    db.enablePersistence && db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    let names = [];
    try { names = JSON.parse(localStorage.getItem('names')) || []; } catch (e) {}
    names.forEach(n => f.querySelector('datalist').append(new Option(n)));
    f.who.value = names[0] || '';

    let user = null;
    btn.disabled = true;
    auth.onAuthStateChanged(u => { user = u; btn.disabled = false; f.pass.hidden = !!u; f.pass.required = !u; eye.hidden = !!u; });

    f.onsubmit = async e => {
      e.preventDefault(); const who = NAMES.find(n => norm(n) === norm(f.who.value));
      if (!who) { msg.textContent = 'الاسم ده مش من المشرفين.'; return; }
      btn.disabled = true; msg.textContent = 'جاري الدخول…';
      try { if (!user) await auth.signInWithEmailAndPassword(cfg.supervisorsEmail, f.pass.value.trim()); }
      catch (err) {
        const why = {
          'auth/invalid-credential': 'كلمة المرور أو الإيميل مش مطابقين للمستخدم اللي في Firebase.',
          'auth/invalid-login-credentials': 'كلمة المرور أو الإيميل مش مطابقين للمستخدم اللي في Firebase.',
          'auth/wrong-password': 'كلمة المرور غلط.',
          'auth/operation-not-allowed': 'طريقة Email/Password مش متفعّلة في Firebase.',
          'auth/too-many-requests': 'محاولات كتير غلط. استنى شوية وجرّب تاني.',
          'auth/network-request-failed': 'مفيش اتصال بالنت.'
        }[err.code] || 'مشكلة في الدخول.';
        msg.textContent = why + ' (' + (err.code || err.message) + ')'; btn.disabled = false; return; }
      try { await db.collection('kids').limit(1).get(); }
      catch (e) { msg.textContent = 'مقدرتش أفتح البيانات. اتأكد من النت ومن قواعد Firebase.'; btn.disabled = false; return; }
      try { localStorage.setItem('names', JSON.stringify([who, ...names.filter(n => n !== who)].slice(0, 10))); } catch (e) {}
      try { await moveLocal(db); }
      catch (e) { msg.textContent = 'مقدرتش أنقل الطلاب. اتأكد من النت وحاول تاني.'; btn.disabled = false; return; }
      window.ATHAR_WHO = who; box.remove(); done(stamped(db));
      const out = document.createElement('button');
      out.textContent = 'المشرف: ' + who + ' (تغيير)';
      out.onclick = () => location.reload();
      document.querySelector('main, body').prepend(out);
    };
  });
})();
