const API = '';
let token = localStorage.getItem('adminToken') || '';
let symptoms = [];
let damages = [];
let adminTab = 'symptoms';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

document.addEventListener('DOMContentLoaded', () => {
  bindAdmin();
  renderAuthState();
});

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error(data.message || 'Permintaan gagal');
  return data.data;
}

function bindAdmin() {
  $('#loginForm').addEventListener('submit', login);
  $('#logoutBtn').addEventListener('click', () => {
    token = '';
    localStorage.removeItem('adminToken');
    renderAuthState();
  });

  $$('.side-link').forEach((button) => {
    button.addEventListener('click', () => {
      adminTab = button.dataset.adminTab;
      $$('.side-link').forEach((link) => link.classList.remove('active'));
      button.classList.add('active');
      loadAdminTab();
    });
  });
}

async function login(event) {
  event.preventDefault();
  $('#loginMessage').textContent = '';

  try {
    const data = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: $('#email').value, password: $('#password').value })
    });
    token = data.token;
    localStorage.setItem('adminToken', token);
    renderAuthState();
    await loadAdminTab();
  } catch (err) {
    $('#loginMessage').textContent = err.message;
  }
}

function renderAuthState() {
  $('#loginPanel').classList.toggle('hidden', Boolean(token));
  $('#dashboardPanel').classList.toggle('hidden', !token);
  if (token) loadAdminTab();
}

async function loadAdminTab() {
  if (!token) return;

  try {
    await Promise.all([loadStats(), ensureBaseData()]);

    if (adminTab === 'symptoms') renderCrud('symptoms', await request('/api/symptoms'));
    if (adminTab === 'damages') renderCrud('damages', await request('/api/damages'));
    if (adminTab === 'rules') renderRuleCrud(await request('/api/expert-rules'));
    if (adminTab === 'cases') renderCaseCrud(await request('/api/knn-cases'));
    if (adminTab === 'histories') renderHistories(await request('/api/diagnosis/histories'));
  } catch (err) {
    $('#adminContent').innerHTML = `<p class="message">${err.message}</p>`;
  }
}

async function ensureBaseData() {
  const [symptomData, damageData] = await Promise.all([request('/api/symptoms'), request('/api/damages')]);
  symptoms = symptomData;
  damages = damageData;
}

async function loadStats() {
  const [symptomData, damageData, caseData, historyData] = await Promise.all([
    request('/api/symptoms'),
    request('/api/damages'),
    request('/api/knn-cases'),
    request('/api/diagnosis/histories')
  ]);

  $('#stats').innerHTML = [
    ['Gejala', symptomData.length, 'Basis symptom'],
    ['Kerusakan', damageData.length, 'Label diagnosa'],
    ['Dataset KNN', caseData.length, 'Kasus training'],
    ['Riwayat', historyData.length, 'Hasil tersimpan']
  ]
    .map(
      ([label, value, caption]) => `
        <div class="metric">
          <span>${caption}</span>
          <strong>${value}</strong>
          <small>${label}</small>
        </div>
      `
    )
    .join('');
}

function renderCrud(type, rows) {
  const isSymptom = type === 'symptoms';
  const title = isSymptom ? 'Kelola Gejala' : 'Kelola Kerusakan';

  $('#adminContent').innerHTML = `
    <div class="content-grid">
      <section class="panel">
        <div class="panel-head">
          <span class="eyebrow">Tambah Data</span>
          <h2>${title}</h2>
        </div>
        <form class="form-grid" id="adminForm">
          <label class="field"><span>Kode</span><input name="code" placeholder="${isSymptom ? 'G021' : 'K011'}" required /></label>
          <label class="field"><span>Nama</span><input name="name" placeholder="Nama data" required /></label>
          <label class="field"><span>Deskripsi</span><textarea name="description" placeholder="Deskripsi singkat"></textarea></label>
          ${
            isSymptom
              ? '<label class="field"><span>Bobot</span><input name="weight" type="number" step="0.1" placeholder="1.0" value="1" /></label>'
              : '<label class="field"><span>Penyebab</span><textarea name="cause" required></textarea></label><label class="field"><span>Solusi</span><textarea name="solution" required></textarea></label>'
          }
          <button class="btn btn-primary" type="submit">Simpan</button>
        </form>
      </section>
      <section class="panel wide">
        ${table(rows, ['code', 'name', isSymptom ? 'weight' : 'cause'], type)}
      </section>
    </div>
  `;

  $('#adminForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    await request(`/api/${type}`, { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(event.target))) });
    event.target.reset();
    await loadAdminTab();
  });
  bindDelete(type);
}

function renderRuleCrud(rows) {
  $('#adminContent').innerHTML = `
    <div class="content-grid">
      <section class="panel">
        <div class="panel-head">
          <span class="eyebrow">Sistem Pakar</span>
          <h2>Tambah Rule</h2>
        </div>
        <form class="form-grid" id="adminForm">
          <label class="field"><span>Kode rule</span><input name="code" placeholder="R011" required /></label>
          <label class="field"><span>Nama rule</span><input name="rule_name" placeholder="Rule diagnosa" required /></label>
          <label class="field"><span>Kerusakan</span>${damageSelect()}</label>
          <label class="field"><span>Gejala rule</span>${symptomMultiSelect()}</label>
          <button class="btn btn-primary" type="submit">Simpan Rule</button>
        </form>
      </section>
      <section class="panel wide">
        ${table(rows.map((row) => ({ ...row, symptoms_text: row.symptoms.map((item) => item.code).join(', ') })), ['code', 'rule_name', 'damage_name', 'symptoms_text'], 'expert-rules')}
      </section>
    </div>
  `;
  bindKnowledgeSubmit('/api/expert-rules');
  bindDelete('expert-rules');
}

function renderCaseCrud(rows) {
  $('#adminContent').innerHTML = `
    <div class="content-grid">
      <section class="panel">
        <div class="panel-head">
          <span class="eyebrow">KNN Dataset</span>
          <h2>Tambah Kasus</h2>
        </div>
        <form class="form-grid" id="adminForm">
          <label class="field"><span>Kode kasus</span><input name="code" placeholder="C051" required /></label>
          <label class="field"><span>Kerusakan</span>${damageSelect()}</label>
          <label class="field"><span>Deskripsi</span><textarea name="description" placeholder="Deskripsi kasus"></textarea></label>
          <label class="field"><span>Gejala kasus</span>${symptomMultiSelect()}</label>
          <button class="btn btn-primary" type="submit">Simpan Kasus</button>
        </form>
      </section>
      <section class="panel wide">
        ${table(rows.map((row) => ({ ...row, symptoms_text: row.symptoms.map((item) => item.code).join(', ') })), ['code', 'damage_name', 'description', 'symptoms_text'], 'knn-cases')}
      </section>
    </div>
  `;
  bindKnowledgeSubmit('/api/knn-cases');
  bindDelete('knn-cases');
}

function renderHistories(rows) {
  $('#adminContent').innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <span class="eyebrow">Audit Diagnosa</span>
        <h2>Riwayat Diagnosa</h2>
      </div>
      ${table(
        rows.map((item) => ({
          ...item,
          confidence_score: `${item.confidence_score}%`,
          created_at: new Date(item.created_at).toLocaleString('id-ID')
        })),
        ['id', 'user_name', 'final_damage_name', 'confidence_score', 'created_at'],
        ''
      ).replaceAll('<th>Aksi</th>', '')}
    </section>
  `;
}

function damageSelect() {
  return `<select name="damage_id" required>${damages.map((damage) => `<option value="${damage.id}">${damage.code} - ${damage.name}</option>`).join('')}</select>`;
}

function symptomMultiSelect() {
  return `<select name="symptom_ids" multiple size="8" required>${symptoms.map((symptom) => `<option value="${symptom.id}">${symptom.code} - ${symptom.name}</option>`).join('')}</select>`;
}

function bindKnowledgeSubmit(path) {
  $('#adminForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const payload = Object.fromEntries(form);
    payload.symptom_ids = form.getAll('symptom_ids').map(Number);
    payload.damage_id = Number(payload.damage_id);
    await request(path, { method: 'POST', body: JSON.stringify(payload) });
    event.target.reset();
    await loadAdminTab();
  });
}

function table(rows, columns, type) {
  const actionHead = type ? '<th>Aksi</th>' : '';
  return `
    <div class="table-wrap">
      <table>
        <thead><tr>${columns.map((column) => `<th>${label(column)}</th>`).join('')}${actionHead}</tr></thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>
                  ${columns.map((column) => `<td>${row[column] ?? '-'}</td>`).join('')}
                  ${type ? `<td><button class="btn btn-danger" data-delete="${type}" data-id="${row.id}">Hapus</button></td>` : ''}
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

function label(value) {
  return value.replaceAll('_', ' ');
}

function bindDelete(type) {
  $$(`[data-delete="${type}"]`).forEach((button) => {
    button.addEventListener('click', async () => {
      await request(`/api/${type}/${button.dataset.id}`, { method: 'DELETE' });
      await loadAdminTab();
    });
  });
}
