(() => {
  const modal = document.getElementById('modal');
  const addBtn = document.getElementById('addBtn');
  const closeModal = document.getElementById('closeModal');
  const cancelBtn = document.getElementById('cancelBtn');
  const saveBtn = document.getElementById('saveBtn');
  const projectForm = document.getElementById('projectForm');
  const tbody = document.querySelector('#projectsTable tbody');
  const counts = {total:0, done:0, active:0};

  function openModal(){ modal.setAttribute('aria-hidden','false'); }
  function close(){ modal.setAttribute('aria-hidden','true'); projectForm.reset(); }

  addBtn.addEventListener('click', openModal);
  closeModal.addEventListener('click', close);
  cancelBtn.addEventListener('click', e=>{ e.preventDefault(); close(); });

  saveBtn.addEventListener('click', e=>{
    e.preventDefault();
    const f = new FormData(projectForm);
    const data = {
      title: f.get('title')||'',
      student: f.get('student')||'',
      email: f.get('email')||'',
      phone: f.get('phone')||'',
      supervisor: f.get('supervisor')||'',
      status: 'Đang làm'
    };
    if(!data.title || !data.student){ alert('Vui lòng nhập Tiêu đề và Tên Sinh viên'); return; }
    addRow(data);
    close();
  });

  function addRow(data){
    counts.total++;
    counts.active++;
    updateCounts();
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${tbody.children.length+1}</td>
      <td>${escapeHtml(data.title)}</td>
      <td>${escapeHtml(data.student)}</td>
      <td>${escapeHtml(data.email)}</td>
      <td>${escapeHtml(data.phone)}</td>
      <td>${escapeHtml(data.supervisor)}</td>
      <td class="status">${data.status}</td>
      <td>
        <button class="action-btn edit">Sửa</button>
        <button class="action-btn del">Xóa</button>
      </td>
    `;
    tbody.appendChild(tr);
    tr.querySelector('.del').addEventListener('click', ()=>{
      if(confirm('Xác nhận xóa?')){ tr.remove(); counts.total--; if(data.status==='Đang làm') counts.active--; else counts.done--; updateCounts(); renumber(); }
    });
    tr.querySelector('.edit').addEventListener('click', ()=>{
      // simple edit: populate modal with values
      projectForm.title.value = data.title;
      projectForm.student.value = data.student;
      projectForm.email.value = data.email;
      projectForm.phone.value = data.phone;
      projectForm.supervisor.value = data.supervisor;
      openModal();
      tr.remove(); counts.total--; if(data.status==='Đang làm') counts.active--; else counts.done--; updateCounts(); renumber();
    });
  }

  function updateCounts(){
    document.getElementById('count-total').textContent = counts.total;
    document.getElementById('count-done').textContent = counts.done;
    document.getElementById('count-active').textContent = counts.active;
  }

  function renumber(){
    Array.from(tbody.children).forEach((tr,i)=> tr.children[0].textContent = i+1);
  }

  function escapeHtml(s){ return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

  // basic filter
  document.getElementById('filter').addEventListener('input', e=>{
    const q = e.target.value.toLowerCase();
    Array.from(tbody.children).forEach(tr=>{
      const text = tr.textContent.toLowerCase(); tr.style.display = text.includes(q)?'':'';
    });
  });

  // seed with a few example rows
  addRow({title:'AI Chatbot', student:'Nguyễn Văn A', email:'a@example.com', phone:'0123456789', supervisor:'TS. Trần B', status:'Hoàn thành'});
  addRow({title:'Web GIS', student:'Trần Thị C', email:'c@example.com', phone:'0987654321', supervisor:'TS. Lê D', status:'Đang làm'});
  // adjust counts for seeded statuses
  // the addRow increments active by default; adjust the first seeded as done
  counts.done = 1; counts.active = counts.total - counts.done; updateCounts();

})();
