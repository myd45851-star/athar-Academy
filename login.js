// دخول بالاسم فقط. البيانات بتتحفظ على الجهاز ده (من غير Firebase)
(() => {
  let done;
  const ready = new Promise(r => done = r);
  window.claude = { use: async n => n === 'db' ? ready : n === 'downloads' ? {
    save: async ({ filename, data }) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(data); a.download = filename; a.click();
    } } : null };

  const said = r => JSON.stringify([r.hifz || '', r.rev || '', r.g1 || '', r.g2 || '']);
  const db = { collection: name => {
    const key = name === 'kids' ? 'circle' : 'athar-' + name;
    const read = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } };
    let listener;
    const emit = () => listener && listener({ docs: Object.entries(read()).map(([id, d]) => ({ id, data: () => d })) });
    return {
      onSnapshot: cb => { listener = cb; setTimeout(emit, 0); },
      doc: id => ({
        set: async data => {
          const all = read();
          if (name === 'kids') {
            const before = (all[id] && all[id].recs) || {};
            for (const [day, r] of Object.entries(data.recs || {})) {
              const b = before[day] || {};
              if (said(r) !== said(b) && (r.hifz || r.rev)) r.by = window.ATHAR_WHO;
              else if (b.by) r.by = b.by;
            }
          }
          all[id] = data;
          localStorage.setItem(key, JSON.stringify(all));
          emit();
        },
        delete: async () => { const all = read(); delete all[id]; localStorage.setItem(key, JSON.stringify(all)); emit(); }
      })
    };
  } };

  // أسماء المشرفين المسموح لهم بالدخول. عدّلها من هنا
  const NAMES = ['محمود عيد', 'اسلام احمد', 'محمد علاء'];
  const norm = t => t.trim().replace(/\s+/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');

  addEventListener('DOMContentLoaded', () => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:1000;background:#0f4a36;display:flex;align-items:center;justify-content:center;padding:20px';
    box.innerHTML = `<form style="background:#fffdf8;color:#1d2b24;border-radius:22px;padding:24px;width:100%;max-width:360px;display:grid;gap:10px">
      <h2 style="margin:0;text-align:center">إنت مين؟</h2>
      <input name="who" placeholder="اسم المشرف" aria-label="اسم المشرف" required>
      <button class="main">دخول</button><p role="status" style="margin:0;text-align:center;color:#a8432f"></p></form>`;
    document.body.append(box);
    const f = box.querySelector('form');
    try { f.who.value = localStorage.getItem('who') || ''; } catch (e) {}
    f.onsubmit = e => {
      e.preventDefault();
      const who = NAMES.find(n => norm(n) === norm(f.who.value));
      if (!who) { f.querySelector('[role=status]').textContent = 'الاسم ده مش من المشرفين.'; return; }
      try { localStorage.setItem('who', who); } catch (e) {}
      window.ATHAR_WHO = who;
      box.remove();
      done(db);
      const out = document.createElement('button');
      out.textContent = 'المشرف: ' + who + ' (تغيير)';
      out.onclick = () => location.reload();
      document.querySelector('main, body').prepend(out);
    };
  });
})();
