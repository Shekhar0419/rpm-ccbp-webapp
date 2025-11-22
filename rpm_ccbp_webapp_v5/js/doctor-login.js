
document.addEventListener("DOMContentLoaded", () => {
  const emailInput = document.getElementById("docEmail");
  const passInput = document.getElementById("docPassword");
  const button = document.getElementById("docLoginBtn");

  button.addEventListener("click", () => {
    const email = emailInput.value.trim();
    const pass = passInput.value.trim();
    if (email === "doctor@doc.com" && pass === "rpmhealth") {
      window.location.href = "doctor.html";
    } else {
      alert("Invalid credentials. Use doctor@doc.com / rpmhealth for this demo.");
    }
  });
});
