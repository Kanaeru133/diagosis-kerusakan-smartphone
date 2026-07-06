const API = '';
let symptoms = [];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

document.addEventListener('DOMContentLoaded', async () => {
  bindDiagnosis();
  await loadSymptoms();
});

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error(data.message || 'Permintaan gagal');
  return data.data;
}

function bindDiagnosis() {
  $('#diagnoseBtn').addEventListener('click', submitDiagnosis);
  $('#resetBtn').addEventListener('click', () => {
    $$('#symptomList input').forEach((input) => (input.checked = false));
    $('#resultPanel').classList.add('hidden');
    $('#diagnosisMessage').textContent = '';
  });
}

async function loadSymptoms() {
  try {
    symptoms = await request('/api/symptoms');
    renderSymptoms();
  } catch (err) {
    $('#diagnosisMessage').textContent = `Gagal memuat gejala: ${err.message}`;
  }
}

function renderSymptoms() {
  const list = $('#symptomList');
  const template = $('#symptomTemplate');
  list.innerHTML = '';

  symptoms.forEach((symptom) => {
    const node = template.content.cloneNode(true);
    const input = node.querySelector('input');
    input.value = symptom.id;
    node.querySelector('.symptom-title').textContent = `${symptom.code} - ${symptom.name}`;
    node.querySelector('small').textContent = symptom.description || 'Gejala kerusakan perangkat.';
    list.appendChild(node);
  });
}

async function submitDiagnosis() {
  const selected = $$('#symptomList input:checked').map((input) => Number(input.value));
  const message = $('#diagnosisMessage');
  message.textContent = '';

  if (selected.length < 2) {
    message.textContent = 'Pilih minimal 2 gejala untuk melakukan diagnosa.';
    return;
  }

  $('#diagnoseBtn').disabled = true;
  try {
    const result = await request('/api/diagnosis', {
      method: 'POST',
      body: JSON.stringify({
        user_name: $('#userName').value || 'Pengguna',
        symptom_ids: selected
      })
    });
    renderDiagnosisResult(result);
  } catch (err) {
    message.textContent = err.message;
  } finally {
    $('#diagnoseBtn').disabled = false;
  }
}

function renderDiagnosisResult(result) {
  const final = result.final_result;
  const panel = $('#resultPanel');
  panel.classList.remove('hidden');
  panel.innerHTML = `
    <div class="result-heading">
      <div>
        <span class="eyebrow">Hasil Diagnosa #${result.history_id}</span>
        <h2>${final.damage.name}</h2>
      </div>
      <div class="confidence">
        <span>Confidence</span>
        <strong>${final.confidence_score}%</strong>
      </div>
    </div>
    <div class="result-grid">
      <div class="metric"><span>Sistem Pakar</span><strong>${result.expert_result?.damage_name || '-'}</strong></div>
      <div class="metric"><span>Skor Pakar</span><strong>${result.expert_result?.score || 0}%</strong></div>
      <div class="metric"><span>KNN</span><strong>${result.knn_result?.damage_name || '-'}</strong></div>
      <div class="metric"><span>Skor KNN</span><strong>${result.knn_result?.score || 0}%</strong></div>
    </div>
    <div class="prose">
      <p><strong>Gejala dipilih:</strong> ${result.selected_symptoms.map((item) => item.name).join(', ')}</p>
      <p><strong>Penyebab:</strong> ${final.damage.cause}</p>
      <p><strong>Solusi:</strong> ${final.damage.solution}</p>
      <p><strong>Kesimpulan:</strong> ${final.conclusion}</p>
    </div>
    <button class="btn btn-outline" onclick="window.print()">Cetak Hasil</button>
  `;
}
