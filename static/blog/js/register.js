fillPlaces();

const form = document.getElementById("register");
const email = document.getElementById("email");
const pass1 = document.getElementById("password1");
const pass2 = document.getElementById("password2");
const nextButton = document.getElementById("next");

document.getElementById("otp_btn").addEventListener("click", (e) => {
  sendOtp(e.target, document.getElementById("otp_info"), form.action, email);
});

function checkPasswords() {
  const wrong = pass2.value && pass1.value !== pass2.value;
  pass2.setCustomValidity(wrong ? "The passwords don't match" : "");
  document.getElementById("pass_info").textContent = pass2.validationMessage && wrong ? "The passwords don't match." : "";
}
pass1.addEventListener("input", checkPasswords);
pass2.addEventListener("input", checkPasswords);

function goTo(step) {
  document.getElementById("step1").hidden = step !== 1;
  document.getElementById("step2").hidden = step !== 2;
  document.getElementById("oauth").hidden = step !== 1;
  document.getElementById("step2-label").classList.toggle("on", step === 2);
  window.scrollTo(0, 0);
}

async function next() {
  const fields = [...document.querySelectorAll("#step1 input, #step1 select")];
  if (!fields.every((field) => field.reportValidity())) return;

  nextButton.disabled = true;
  try {
    const data = await sendForm(form.action, {
      form: "check_otp",
      email: email.value,
      otp: document.getElementById("otp").value,
    });
    if (data.msg === "OK") goTo(2);
    else showToast("That code is wrong or has expired", "error");
  } catch {
    showToast("Something went wrong, please try again", "error");
  }
  nextButton.disabled = false;
}

nextButton.addEventListener("click", next);
document.getElementById("back").addEventListener("click", () => goTo(1));

// Enter on the first step should continue, not submit
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches("#step1 input")) {
    e.preventDefault();
    next();
  }
});
