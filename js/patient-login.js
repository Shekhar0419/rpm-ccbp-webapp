
document.addEventListener("DOMContentLoaded", () => {
  const idInput = document.getElementById("patientIdLogin");
  const button = document.getElementById("patientLoginBtn");

  button.addEventListener("click", () => {
    const id = idInput.value.trim();
    if (!id) {
      alert("Please enter a Patient ID.");
      return;
    }
    window.location.href = `patient.html?id=${encodeURIComponent(id)}`;
  });
});
