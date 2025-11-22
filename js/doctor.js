
document.addEventListener("DOMContentLoaded", () => {
  const listEl = document.getElementById("patientList");
  const infoDiv = document.getElementById("docPatientInfo");
  const summarySection = document.getElementById("docPatientSummary");
  const chartsSection = document.getElementById("docCharts");
  const recSection = document.getElementById("docRecommendations");
  const recList = document.getElementById("docSuggestions");

  let allRecords = [];

  fetch("data/rpm-data.csv")
    .then(res => {
      if (!res.ok) throw new Error("Failed to fetch CSV");
      return res.text();
    })
    .then(text => {
      const { rows } = parseCsv(text);
      allRecords = rows.map(r => ({
        id: String(r["0"]),
        timestamp: r["Timestamp"],
        temp: parseFloat(r["Temperature (°C)"]),
        sys: parseFloat(r["Systolic_BP (mmHg)"]),
        dia: parseFloat(r["Diastolic_BP (mmHg)"]),
        hr: parseFloat(r["Heart_Rate (bpm)"]),
        battery: parseFloat(r["Device_Battery_Level (%)"]),
        status: r["Target_Health_Status"] || "Unknown"
      }));

      const uniqueIds = [...new Set(allRecords.map(r => r.id))].sort();
      uniqueIds.forEach(pid => {
        const li = document.createElement("li");
        li.textContent = pid;
        li.dataset.id = pid;
        listEl.appendChild(li);
      });

      listEl.addEventListener("click", e => {
        const li = e.target.closest("li");
        if (!li) return;
        const pid = li.dataset.id;
        listEl.querySelectorAll("li").forEach(x => x.classList.toggle("active", x === li));
        loadPatient(pid);
      });
    })
    .catch(err => {
      console.error("Doctor CSV error:", err);
      alert("Could not load dataset for doctor portal.");
    });

  function loadPatient(pid) {
    const recs = allRecords.filter(r => r.id === pid);
    if (!recs.length) return;

    const latest = recs[recs.length - 1];

    summarySection.classList.remove("hidden");
    chartsSection.classList.remove("hidden");
    recSection.classList.remove("hidden");

    infoDiv.innerHTML = `
      <p><strong>Patient ID</strong>${latest.id}</p>
      <p><strong>Last Timestamp</strong>${latest.timestamp}</p>
      <p><strong>Temperature (°C)</strong>${latest.temp}</p>
      <p><strong>Systolic / Diastolic</strong>${latest.sys} / ${latest.dia}</p>
      <p><strong>Heart Rate (bpm)</strong>${latest.hr}</p>
      <p><strong>Battery (%)</strong>${latest.battery}</p>
      <p><strong>Status</strong>${latest.status}</p>
    `;

    const lastWindow = recs.slice(-120);
    const labels = lastWindow.map(r => r.timestamp);
    const sysValues = lastWindow.map(r => r.sys);
    const diaValues = lastWindow.map(r => r.dia);
    const hrValues = lastWindow.map(r => r.hr);
    const tempValues = lastWindow.map(r => r.temp);
    const batteryValues = lastWindow.map(r => r.battery);

    const bpCtx = document.getElementById("docBPChart").getContext("2d");
    const hrCtx = document.getElementById("docHRChart").getContext("2d");
    const tempCtx = document.getElementById("docTempChart").getContext("2d");
    const batCtx = document.getElementById("docBatteryChart").getContext("2d");

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: { x: { ticks: { maxTicksLimit: 4 } } }
    };

    new Chart(bpCtx, {
      type: "line",
      data: {
        labels,
        datasets: [
          { label: "Systolic", data: sysValues, borderWidth: 1.5, fill: false },
          { label: "Diastolic", data: diaValues, borderWidth: 1.5, fill: false }
        ]
      },
      options: chartOptions
    });

    new Chart(hrCtx, {
      type: "line",
      data: {
        labels,
        datasets: [{ label: "Heart Rate", data: hrValues, borderWidth: 1.5, fill: false }]
      },
      options: chartOptions
    });

    new Chart(tempCtx, {
      type: "line",
      data: {
        labels,
        datasets: [{ label: "Temperature (°C)", data: tempValues, borderWidth: 1.5, fill: false }]
      },
      options: chartOptions
    });

    new Chart(batCtx, {
      type: "line",
      data: {
        labels,
        datasets: [{ label: "Battery (%)", data: batteryValues, borderWidth: 1.5, fill: false }]
      },
      options: chartOptions
    });

    const notes = [];
if (latest.sys >= 140 || latest.dia >= 90) {
  notes.push("Blood pressure has recent values above the target range.");
}
if (latest.hr >= 100) {
  notes.push("Heart rate is elevated in the latest reading.");
}
if (latest.temp >= 37.8) {
  notes.push("Temperature suggests possible low-grade fever.");
}
if (latest.battery <= 20) {
  notes.push("Device battery is low and may need attention.");
}
if (!notes.length) {
  notes.push("Most recent values are close to typical target ranges.");
}

    recList.innerHTML = "";
    notes.forEach(n => {
      const li = document.createElement("li");
      li.textContent = n;
      recList.appendChild(li);
    });
  }
});
