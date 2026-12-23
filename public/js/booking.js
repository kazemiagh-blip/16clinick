(function () {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const steps = [...form.querySelectorAll(".booking-step")];
  const next = document.getElementById("nextStep");
  const previous = document.getElementById("previousStep");
  const confirm = document.getElementById("confirmBooking");
  const dateInput = document.getElementById("bookingDate");
  let currentStep = 1;

  function localISODate(date) {
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().split("T")[0];
  }

  if (dateInput) dateInput.min = localISODate(new Date());

  function selectedValue(name) {
    return form.querySelector(`[name="${name}"]:checked`)?.value || "";
  }

  function renderDoctors() {
    const specialty = selectedValue("specialty");
    const container = document.getElementById("doctorChoices");
    container.innerHTML = "";
    (window.bookingData[specialty] || []).forEach(doctor => {
      const label = document.createElement("label");
      label.className = "choice-card";
      label.innerHTML = `<input type="radio" name="doctor" value="${doctor}" required><span>${doctor}</span>`;
      container.appendChild(label);
    });
  }

  function showStep(step) {
    currentStep = step;
    steps.forEach(section => section.classList.toggle("d-none", Number(section.dataset.step) !== step));
    previous.classList.toggle("d-none", step === 1);
    next.classList.toggle("d-none", step === 4);
    confirm.classList.toggle("d-none", step !== 4);
    if (step === 2) renderDoctors();
    if (step === 4) updateSummary();
  }

  function updateSummary() {
    document.getElementById("summarySpecialty").textContent = selectedValue("specialty") || "—";
    document.getElementById("summaryDoctor").textContent = selectedValue("doctor") || "—";
    document.getElementById("summaryDate").textContent = dateInput.value || "—";
    document.getElementById("summaryTime").textContent = selectedValue("time") || "—";
  }

  function canAdvance() {
    if (currentStep === 1) return Boolean(selectedValue("specialty"));
    if (currentStep === 2) return Boolean(selectedValue("doctor"));
    if (currentStep === 3) {
      if (!dateInput.value || !selectedValue("time")) return false;
      const date = new Date(`${dateInput.value}T12:00:00`);
      if (date < new Date(localISODate(new Date()) + "T00:00:00")) return false;
      if (date.getDay() === 0) return false;
    }
    return true;
  }

  next.addEventListener("click", () => {
    if (!canAdvance()) {
      alert("Please complete this step. Sundays and past dates are not available.");
      return;
    }
    showStep(currentStep + 1);
  });

  previous.addEventListener("click", () => showStep(currentStep - 1));
  form.querySelectorAll('[name="specialty"]').forEach(input => input.addEventListener("change", renderDoctors));
  dateInput.addEventListener("change", () => {
    if (!dateInput.value) return;
    const date = new Date(`${dateInput.value}T12:00:00`);
    if (date.getDay() === 0) dateInput.setCustomValidity("The clinic is closed on Sundays.");
    else dateInput.setCustomValidity("");
  });
})();
