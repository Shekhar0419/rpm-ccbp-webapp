
document.addEventListener("DOMContentLoaded", () => {
  fetch("data/rpm-data.csv")
    .then(res => {
      if (!res.ok) throw new Error("Failed to fetch CSV");
      return res.text();
    })
    .then(text => {
      const { rows } = parseCsv(text);
      if (!rows.length) return;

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

      const avg = (arr, key) => {
        const vals = arr.map(x => x[key]).filter(v => !Number.isNaN(v));
        if (!vals.length) return "--";
        const sum = vals.reduce((a, b) => a + b, 0);
        return Math.round(sum / vals.length);
      };

      document.getElementById("kpiAvgSys").textContent = avg(numeric, "sys");
      document.getElementById("kpiAvgHR").textContent = avg(numeric, "hr");
      document.getElementById("kpiActivePatients").textContent =
        new Set(numeric.map(r => r.id)).size;
      document.getElementById("kpiUnhealthy").textContent =
        numeric.filter(r => (r.status || "").toLowerCase().includes("unhealthy")).length;

      const last = numeric.slice(-150);
      const labels = last.map(r => r.timestamp);
      const sysValues = last.map(r => r.sys);
      const diaValues = last.map(r => r.dia);

      const ctx1 = document.getElementById("bpTrendChart").getContext("2d");
      new Chart(ctx1, {
        type: "line",
        data: {
          labels,
          datasets: [
            { label: "Systolic", data: sysValues, borderWidth: 1.5, fill: false },
            { label: "Diastolic", data: diaValues, borderWidth: 1.5, fill: false }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { x: { ticks: { maxTicksLimit: 4 } } }
        }
      });

      const statusCounts = {};
      numeric.forEach(r => {
        const key = r.status || "Unknown";
        statusCounts[key] = (statusCounts[key] || 0) + 1;
      });

      const ctx2 = document.getElementById("statusPieChart").getContext("2d");
      new Chart(ctx2, {
        type: "doughnut",
        data: {
          labels: Object.keys(statusCounts),
          datasets: [{ data: Object.values(statusCounts) }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom" } }
        }
      });

      const tbody = document.querySelector("#patientsTable tbody");
      const latest = numeric.slice(-40).reverse();
      latest.forEach(r => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${r.id}</td>
          <td>${r.timestamp}</td>
          <td>${r.temp}</td>
          <td>${r.sys}</td>
          <td>${r.dia}</td>
          <td>${r.hr}</td>
          <td>${r.status}</td>
        `;
        tbody.appendChild(tr);
      });
    })
    .catch(err => {
      console.error("Dashboard CSV error:", err);
      alert("Failed to load dataset for dashboard. Check that data/rpm-data.csv exists.");
    });
});
