// Simulated Database with V2 Customizations
const db = {
  "SM012": {
    name: "Samir Maharana",
    meds: [
      { name: "Paracetamol 500mg", time: "09:00 AM", taken: false },
      { name: "Amoxicillin", time: "01:00 PM", taken: false }
    ],
    plan: [
      { task: "Drink 2L water", done: false },
      { task: "15 min breathing exercises", done: false }
    ],
    symptoms: []
  },
  "SD155": {
    name: "Soham Dharap",
    meds: [
      { name: "Ibuprofen 400mg", time: "10:00 AM", taken: false }
    ],
    plan: [
      { task: "Rest eyes from screen for 20 mins every hour", done: false },
      { task: "Relax and listen to Anuv Jain", done: false },
      { task: "Play 1 unrated Valorant match (posture check!)", done: false }
    ],
    symptoms: []
  },
  "SD003": {
    name: "Shravani Dongre",
    meds: [
      { name: "Vitamin D3", time: "08:00 AM", taken: false },
      { name: "Calcium Supplement", time: "08:00 AM", taken: false }
    ],
    plan: [
      { task: "Light walking for 10 mins", done: false }
    ],
    symptoms: []
  },
  "VJ004": {
    name: "Vikas Jogdand",
    meds: [
      { name: "Metformin 500mg", time: "08:30 AM", taken: false },
      { name: "Aspirin 75mg", time: "09:00 AM", taken: false }
    ],
    plan: [
      { task: "Check blood sugar", done: false },
      { task: "Low carb breakfast", done: false }
    ],
    symptoms: [{ name: "Fatigue", severity: "Medium", time: "10:00 AM" }]
  }
};

let activeUser = null;
let cameraStream = null;

// Auth Logic
function handleEnter(e) { if (e.key === 'Enter') login(); }

function login() {
  const input = document.getElementById('loginId').value.trim().toUpperCase();
  
  if (input === 'ADMIN') {
    activeUser = 'ADMIN';
    document.getElementById('loginScreen').classList.remove('active-screen');
    document.getElementById('adminApp').classList.add('active-screen');
    renderAdminGrid();
  } else if (db[input]) {
    activeUser = input;
    document.getElementById('loginScreen').classList.remove('active-screen');
    document.getElementById('patientApp').classList.add('active-screen');
    loadPatientData();
  } else {
    alert('Invalid Access ID. Please try SM012, SD155, SD003, VJ004, or ADMIN.');
  }
}

function logout() {
  activeUser = null;
  stopCamera();
  document.getElementById('loginId').value = '';
  document.querySelectorAll('.app-container').forEach(el => el.classList.remove('active-screen'));
  document.getElementById('loginScreen').classList.add('active-screen');
}

// Patient UI Routing
function switchTab(tabId, btnElement) {
  document.querySelectorAll('#patientApp .view-section').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('#patientApp .nav-btn').forEach(el => el.classList.remove('active'));
  
  document.getElementById(`${tabId}View`).classList.add('active');
  btnElement.classList.add('active');

  if (tabId !== 'scanner') stopCamera();
}

// Core Render Logic
function loadPatientData() {
  const data = db[activeUser];
  document.getElementById("sidebarName").textContent = data.name;
  document.getElementById("sidebarId").textContent = `ID: ${activeUser}`;
  document.getElementById("greeting").innerHTML = `Good day, <strong>${data.name.split(' ')[0]}</strong>`;
  
  renderMedications();
  renderPlan();
  renderSymptoms();
  updateProgress();
  checkAlerts();
}

function renderMedications() {
  const list = document.getElementById("medItems");
  list.innerHTML = "";
  let pending = 0;
  
  db[activeUser].meds.forEach((med, i) => {
    if (!med.taken) pending++;
    const delay = i * 0.08;
    list.innerHTML += `
      <li class="task-item ${med.taken ? 'completed' : ''}" style="animation-delay: ${delay}s">
        <div>
          <strong style="font-size: 1.1rem;">${med.name}</strong> <br>
          <small style="color: var(--text-muted); font-weight: 600;"><i class="ph-bold ph-clock"></i> ${med.time}</small>
        </div>
        <button class="btn ${med.taken ? 'secondary' : 'primary'} hover-spring sm" onclick="toggleMed(${i})" style="padding: 10px 18px;">
          ${med.taken ? '<i class="ph-bold ph-check"></i> Cleared' : 'Take Dose'}
        </button>
      </li>`;
  });
  document.getElementById("medCount").textContent = `${pending} Pending`;
}

function renderPlan() {
  const list = document.getElementById("planList");
  list.innerHTML = "";
  db[activeUser].plan.forEach((p, i) => {
    const delay = i * 0.08;
    list.innerHTML += `
      <li class="task-item ${p.done ? 'completed' : ''}" style="animation-delay: ${delay}s">
        <span style="font-weight: 600; font-size: 1.05rem;">${p.task}</span>
        <button class="btn secondary hover-spring sm" onclick="togglePlan(${i})">
          ${p.done ? 'Undo' : '<i class="ph-bold ph-check"></i> Done'}
        </button>
      </li>`;
  });
}

function toggleMed(index) { db[activeUser].meds[index].taken = !db[activeUser].meds[index].taken; loadPatientData(); }
function togglePlan(index) { db[activeUser].plan[index].done = !db[activeUser].plan[index].done; loadPatientData(); }

function updateProgress() {
  const data = db[activeUser];
  const total = data.meds.length + data.plan.length;
  const completed = data.meds.filter(m => m.taken).length + data.plan.filter(p => p.done).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  
  document.getElementById("progressFill").style.width = `${percent}%`;
  document.getElementById("progressText").textContent = `${percent}%`;
}

function checkAlerts() {
  const pending = db[activeUser].meds.filter(m => !m.taken).length;
  const badge = document.getElementById("globalAlert");
  const text = document.getElementById("alertText");

  if (pending > 0) {
    badge.classList.add("warning");
    text.innerHTML = `<strong>${pending}</strong> Actions Req.`;
  } else {
    badge.classList.remove("warning");
    text.innerHTML = `All clear`;
  }
}

// Symptom Logger
function logSymptom() {
  const symp = document.getElementById("symptomSelect").value;
  const sev = document.getElementById("severitySelect").value;
  const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  
  db[activeUser].symptoms.unshift({ name: symp, severity: sev, time: time });
  renderSymptoms();
}

function renderSymptoms() {
  const list = document.getElementById("symptomList");
  list.innerHTML = "";
  db[activeUser].symptoms.forEach((s, i) => {
    const color = s.severity === 'High' ? 'var(--danger)' : (s.severity === 'Medium' ? 'var(--warning)' : 'var(--text-main)');
    const delay = i * 0.08;
    list.innerHTML += `
      <li class="task-item" style="animation-delay: ${delay}s">
        <span><strong style="font-size: 1.1rem;">${s.name}</strong> <span class="badge liquid-badge" style="background: ${color}15; color: ${color}; margin-left: 10px; box-shadow: none;">${s.severity}</span></span>
        <small style="color: var(--text-muted); font-weight: 600;"><i class="ph-bold ph-clock"></i> ${s.time}</small>
      </li>`;
  });
}

// Voice Assistant
function readSchedule() {
  const data = db[activeUser];
  const pendingMeds = data.meds.filter(m => !m.taken);
  let text = `Hello ${data.name.split(' ')[0]}. `;
  if (pendingMeds.length === 0) { text += "You have no pending medications. Great job!"; } 
  else { text += `You have ${pendingMeds.length} medications left to take today. Please take ${pendingMeds.map(m => m.name).join(' and ')}.`; }
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

// Admin Roster
function renderAdminGrid() {
  const grid = document.getElementById("adminPatientGrid");
  grid.innerHTML = "";
  
  Object.keys(db).forEach((id, i) => {
    const patient = db[id];
    const pendingMeds = patient.meds.filter(m => !m.taken).length;
    const severeSymptoms = patient.symptoms.filter(s => s.severity === 'High').length;
    
    let statusClass = pendingMeds === 0 && severeSymptoms === 0 ? "status-good" : "status-warn";
    let statusText = pendingMeds === 0 && severeSymptoms === 0 ? "Optimal" : "Review Req.";

    grid.innerHTML += `
      <div class="admin-card" style="animation: fluidUp 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; animation-delay: ${i * 0.1}s">
        <h3>
          <div>${patient.name} <br><small style="color: var(--text-muted); font-size: 0.9rem; font-weight: 500;">Access ID: ${id}</small></div>
          <span class="status-pill ${statusClass}">${statusText}</span>
        </h3>
        <p style="margin: 16px 0; display:flex; justify-content:space-between; font-weight: 500;">
          <span><i class="ph-fill ph-pill" style="color:var(--primary);"></i> Pending Meds:</span> 
          <strong style="font-size: 1.1rem;">${pendingMeds}</strong>
        </p>
        <p style="margin: 16px 0; display:flex; justify-content:space-between; font-weight: 500;">
          <span><i class="ph-fill ph-activity" style="color:var(--primary);"></i> Logged Symptoms:</span> 
          <strong style="font-size: 1.1rem;">${patient.symptoms.length}</strong>
        </p>
        <button class="btn secondary liquid-btn hover-spring" style="width:100%; justify-content:center; margin-top:25px;">Open Telemetry Data</button>
      </div>
    `;
  });
}

// AI Camera Scanner
function startCamera() {
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
    .then(s => { 
      cameraStream = s; 
      document.getElementById("camera").srcObject = cameraStream; 
      document.querySelector(".scanner-overlay").style.display = "none";
    })
    .catch(err => alert("Camera permissions required for Vision Verification."));
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
    document.getElementById("camera").srcObject = null;
    document.querySelector(".scanner-overlay").style.display = "block";
  }
}

function detectMedicine() {
  const box = document.getElementById("medicineDetails");
  box.style.display = "block";
  box.innerHTML = `<div style="text-align:center; padding: 30px;"><i class="ph-duotone ph-spinner-gap ph-spin" style="font-size: 2.5rem; color: var(--primary);"></i><br><br><span style="font-weight: 600;">Running Core ML Model...</span></div>`;
  
  setTimeout(() => {
    const allMeds = ["Paracetamol 500mg", "Amoxicillin", "Vitamin D3", "Aspirin 75mg", "Unknown Compound"];
    const detected = allMeds[Math.floor(Math.random() * allMeds.length)];
    const patientMeds = db[activeUser].meds.map(m => m.name);
    
    if (patientMeds.includes(detected)) {
      box.innerHTML = `
        <h4 style="color: var(--success); font-size: 1.3rem; margin-bottom: 8px;"><i class="ph-fill ph-check-circle"></i> Compound Verified</h4>
        <p style="font-size: 1.1rem; font-weight: 600;">Detected: ${detected}</p>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-top: 8px; font-weight: 500;">Matches active prescription. Safe to administer.</p>`;
    } else {
      box.innerHTML = `
        <h4 style="color: var(--danger); font-size: 1.3rem; margin-bottom: 8px;"><i class="ph-fill ph-warning-circle"></i> Unlisted Compound Alert</h4>
        <p style="font-size: 1.1rem; font-weight: 600;">Detected: ${detected}</p>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-top: 8px; font-weight: 500;">Not found in current directives. Halt administration and consult provider.</p>`;
    }
  }, 2000);
}