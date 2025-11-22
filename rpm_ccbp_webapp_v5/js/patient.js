
document.addEventListener("DOMContentLoaded", () => {
  const idInput = document.getElementById("patientIdInput");
  const searchBtn = document.getElementById("patientSearchBtn");
  const summarySection = document.getElementById("patientSummary");
  const chartsSection = document.getElementById("patientCharts");
  const infoDiv = document.getElementById("patientInfo");

  const params = new URLSearchParams(window.location.search);
  const fromLoginId = params.get("id");
  if (fromLoginId) {
    idInput.value = fromLoginId;
    loadPatient(fromLoginId);
  }

  searchBtn.addEventListener("click", () => {
    const id = idInput.value.trim();
    if (!id) {
      alert("Enter a Patient ID to continue.");
      return;
    }
    loadPatient(id);
  });

  function speak(text) {
    if (!("speechSynthesis" in window)) {
      alert("Voice output is not supported in this browser.");
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.0;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  document.querySelectorAll(".icon-btn[data-speak]").forEach(btn => {
    btn.addEventListener("click", () => {
      const type = btn.getAttribute("data-speak");
      const latestText = btn.getAttribute("data-latest") || "";
      let prefix;
      if (type === "bp") prefix = "This chart shows your blood pressure readings over time.";
      else if (type === "hr") prefix = "This chart shows your heart rate pattern.";
      else if (type === "temp") prefix = "This chart shows your body temperature trend.";
      else prefix = "This chart shows your device battery percentage trend.";

      speak(prefix + " " + latestText);
    });
  });

  function loadPatient(patientId) {
    fetch("data/rpm-data.csv")
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch CSV");
        return res.text();
      })
      .then(text => {
        const { rows } = parseCsv(text);
        const numeric = rows.map(r => ({
          id: String(r["0"]),
          timestamp: r["Timestamp"],
          temp: parseFloat(r["Temperature (°C)"]),
          sys: parseFloat(r["Systolic_BP (mmHg)"]),
          dia: parseFloat(r["Diastolic_BP (mmHg)"]),
          hr: parseFloat(r["Heart_Rate (bpm)"]),
          battery: parseFloat(r["Device_Battery_Level (%)"]),
          status: r["Target_Health_Status"] || "Unknown"
        }));

        const mine = numeric.filter(r => r.id === String(patientId));
        if (!mine.length) {
          alert("No records found for that Patient ID in the dataset.");
          summarySection.classList.add("hidden");
          chartsSection.classList.add("hidden");
          return;
        }

        const latest = mine[mine.length - 1];
        summarySection.classList.remove("hidden");
        chartsSection.classList.remove("hidden");

        infoDiv.innerHTML = `
          <p><strong>Patient ID</strong>${latest.id}</p>
          <p><strong>Last Timestamp</strong>${latest.timestamp}</p>
          <p><strong>Temperature (°C)</strong>${latest.temp}</p>
          <p><strong>Systolic / Diastolic</strong>${latest.sys} / ${latest.dia}</p>
          <p><strong>Heart Rate (bpm)</strong>${latest.hr}</p>
          <p><strong>Device Battery (%)</strong>${latest.battery}</p>
          <p><strong>Health Status</strong>${latest.status}</p>
        `;

        const lastWindow = mine.slice(-120);
        const labels = lastWindow.map(r => r.timestamp);
        const sysValues = lastWindow.map(r => r.sys);
        const diaValues = lastWindow.map(r => r.dia);
        const hrValues = lastWindow.map(r => r.hr);
        const tempValues = lastWindow.map(r => r.temp);
        const batteryValues = lastWindow.map(r => r.battery);

        const bpCtx = document.getElementById("patientBPChart").getContext("2d");
        const hrCtx = document.getElementById("patientHRChart").getContext("2d");
        const tempCtx = document.getElementById("patientTempChart").getContext("2d");
        const batCtx = document.getElementById("patientBatteryChart").getContext("2d");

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

        const latestSummary =
          `Your most recent values are: systolic ${latest.sys}, diastolic ${latest.dia}, heart rate ${latest.hr}, ` +
          `temperature ${latest.temp} degrees, and device battery ${latest.battery} percent.`;

       document.querySelectorAll(".icon-btn[data-speak]").forEach(btn => {
  btn.dataset.latest = latestSummary;
});

      })
      .catch(err => {
        console.error("Patient CSV error:", err);
        alert("Could not load dataset. Ensure data/rpm-data.csv is present.");
      });
  }
});
