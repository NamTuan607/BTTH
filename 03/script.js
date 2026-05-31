(() => {
  const LS_KEY = 'btth03_students';
  const modal = document.getElementById('modal');
  const addBtn = document.getElementById('addStudent');
  const closeBtn = document.getElementById('close');
  const cancelBtn = document.getElementById('cancel');
  const saveBtn = document.getElementById('save');
  const form = document.getElementById('form');
  const tbody = document.querySelector('#studentsTable tbody');
  const totalEl = document.getElementById('total');
  const avgEl = document.getElementById('avg');
  const msgEl = document.getElementById('msg');
  const search = document.getElementById('search');
  const modalTitle = document.getElementById('modalTitle');

  let students = loadStudents();
  let editId = null;

  function loadStudents(){
    try{ const raw = localStorage.getItem(LS_KEY); return raw? JSON.parse(raw): [] }catch(e){return []}
  }
  function saveStudents(){ localStorage.setItem(LS_KEY, JSON.stringify(students)); }

  function openModal(edit=false){ modal.setAttribute('aria-hidden','false'); if(!edit) { modalTitle.textContent='Thêm sinh viên'; form.reset(); form.id.value=''; editId=null; } }
  function closeModal(){ modal.setAttribute('aria-hidden','true'); }

  addBtn.addEventListener('click', ()=> openModal(false));
  closeBtn.addEventListener('click', closeModal);
  cancelBtn.addEventListener('click', e=>{ e.preventDefault(); closeModal(); });

  saveBtn.addEventListener('click', e=>{
    e.preventDefault(); const fd = new FormData(form);
    const student = {
      id: fd.get('id') || generateId(),
      code: (fd.get('code')||'').trim(),
      name: (fd.get('name')||'').trim(),
      dob: fd.get('dob')||'',
      class: (fd.get('class')||'').trim(),
      gpa: parseFloat(fd.get('gpa'))||0,
      email: (fd.get('email')||'').trim()
    };
    if(!student.code || !student.name){ showMsg('Mã và tên bắt buộc', true); return; }

    if(editId){ // update
      const idx = students.findIndex(s=>s.id===editId);
      if(idx>-1){ students[idx] = student; showMsg('Cập nhật thành công'); }
      editId = null;
    } else {
      students.push(student); showMsg('Thêm sinh viên thành công');
    }
    saveStudents(); render(); closeModal();
  });

  function generateId(){ return 's'+Date.now().toString(36)+Math.floor(Math.random()*1000); }

  function render(){
    tbody.innerHTML='';
    const q = (search.value||'').trim().toLowerCase();
    students.forEach(s=>{
      const text = (s.code+' '+s.name+' '+s.class).toLowerCase();
      if(q && !text.includes(q)) return;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(s.code)}</td>
        <td>${escapeHtml(s.name)}</td>
        <td>${escapeHtml(s.dob)}</td>
        <td>${escapeHtml(s.class)}</td>
        <td>${Number.isFinite(s.gpa)? s.gpa.toFixed(2): ''}</td>
        <td>${escapeHtml(s.email)}</td>
        <td>
          <button class="action-btn edit">Sửa</button>
          <button class="action-btn del">Xóa</button>
        </td>
      `;
      tbody.appendChild(tr);
      tr.querySelector('.del').addEventListener('click', ()=> onDelete(s.id));
      tr.querySelector('.edit').addEventListener('click', ()=> onEdit(s.id));
    });
    updateStats();
  }

  function onDelete(id){ if(!confirm('Bạn có chắc muốn xóa sinh viên này?')) return; students = students.filter(s=>s.id!==id); saveStudents(); render(); showMsg('Xóa thành công'); }

  function onEdit(id){ const s = students.find(x=>x.id===id); if(!s) return; form.id.value = s.id; form.code.value = s.code; form.name.value = s.name; form.dob.value = s.dob; form.class.value = s.class; form.gpa.value = s.gpa; form.email.value = s.email; editId = id; modalTitle.textContent='Cập nhật sinh viên'; openModal(true); }

  function updateStats(){ const total = students.length; const avg = total? (students.reduce((a,b)=>a+(parseFloat(b.gpa)||0),0)/total):0; totalEl.textContent = total; avgEl.textContent = avg? avg.toFixed(2): '0'; }

  function showMsg(t, isError=false){ msgEl.textContent = t; msgEl.style.color = isError? '#b00020':'#064'; setTimeout(()=> msgEl.textContent='',3000); }

  function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

  search.addEventListener('input', ()=> render());

  // initial render
  render();

})();
