
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("chatInput");
  const sendBtn = document.getElementById("chatSendBtn");
  const windowEl = document.getElementById("chatWindow");

  function addMessage(text, from) {
    const div = document.createElement("div");
    div.className = from === "bot" ? "bot-msg" : "user-msg";
    div.textContent = text;
    windowEl.appendChild(div);
    windowEl.scrollTop = windowEl.scrollHeight;
  }

  function reply(userText) {
    const t = userText.toLowerCase();
    let response;

    if (t.includes("headache")) {
      response =
        "For a short‑lasting, mild headache, people are usually advised to rest, drink water, and reduce screen time. " +
        "Over‑the‑counter pain relievers may be used if appropriate, but directions on the package and advice from a clinician or pharmacist should be followed. " +
        "Severe, sudden, or unusual headaches should be evaluated urgently.";
    } else if (t.includes("fever") || t.includes("temperature")) {
      response =
        "For a mild fever, general guidance often includes rest, fluids, and light clothing. " +
        "High or persistent fever, or fever with warning signs such as chest pain, difficulty breathing, confusion, or rash requires prompt medical care.";
    } else if (t.includes("rash") || t.includes("skin")) {
      response =
        "For minor skin irritation, people are often told to keep the area clean, avoid scratching, and use a bland moisturizer. " +
        "If a rash is spreading, painful, infected, or associated with fever or breathing problems, a clinician should be consulted immediately.";
    } else if (t.includes("muscle") || t.includes("back") || t.includes("joint")) {
      response =
        "For simple muscle or joint aches after activity, usual advice is rest, gentle stretching, and occasional ice or heat. " +
        "Pain that is severe, worsening, or associated with injury, numbness, or weakness should be reviewed by a healthcare professional.";
    } else if (t.includes("blood pressure") || t.includes("bp")) {
      response =
        "For blood pressure concerns, it is generally recommended to track readings over time, limit excess salt, avoid tobacco, and attend regular check‑ups. " +
        "People should not start, stop, or change prescribed tablets without medical advice.";
    } else if (t.includes("heart rate") || t.includes("pulse")) {
      response =
        "Heart rate can vary with exercise, stress, illness, or medicines. " +
        "Very fast, very slow, or irregular heartbeats—especially with chest discomfort, dizziness, or shortness of breath—need urgent evaluation.";
    } else {
      response =
        "I can share general self‑care information for mild issues such as headache, simple rashes, low‑grade fever, or muscle aches. " +
        "I cannot diagnose, monitor real‑time vitals, or prescribe medicines. For personal medical decisions, please contact a licensed clinician.";
    }

    addMessage(response, "bot");
  }

  function handleSend() {
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, "user");
    input.value = "";
    reply(text);
  }

  sendBtn.addEventListener("click", handleSend);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSend();
  });
});
