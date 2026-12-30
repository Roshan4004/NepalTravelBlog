// preview of the chosen picture
const fileInput = document.getElementById("main_img");
if (fileInput) {
  fileInput.addEventListener("change", () => {
    const preview = document.getElementById("img_preview");
    const file = fileInput.files[0];
    if (!file) return;
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
  });
}

// show / hide password
document.querySelectorAll("[data-show]").forEach((button) => {
  const input = document.getElementById(button.dataset.show);
  button.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "Hide" : "Show";
  });
});

// country and address lists, the names come from local_level.js
function fillPlaces() {
  const country = document.getElementById("country");
  const address = document.getElementById("local_body");

  countries.forEach((name) => {
    if (name !== "Nepal") country.add(new Option(name, name));
  });
  for (const province in local_level) {
    for (const part of local_level[province]) {
      for (const district in part) {
        const name = `${district} (${province})`;
        address.add(new Option(name, name));
      }
    }
  }
  if (country.dataset.value) country.value = country.dataset.value;
  if (address.dataset.value) address.value = address.dataset.value;
  if (address.selectedIndex < 0) address.selectedIndex = 0;

  const check = () => {
    address.disabled = country.value !== "Nepal";
    address.required = !address.disabled;
  };
  country.addEventListener("change", check);
  check();
}

// asks the server to mail a code, then blocks the button for 90 seconds
async function sendOtp(button, info, url, email) {
  if (!email.value || !email.checkValidity()) {
    email.reportValidity();
    return false;
  }
  button.disabled = true;
  info.className = "";
  info.textContent = "Sending the code...";
  try {
    const data = await sendForm(url, { form: "otp", email: email.value });
    if (data.msg === "Error") throw new Error();
  } catch {
    button.disabled = false;
    info.className = "bad";
    info.textContent = "The code could not be sent, please try again.";
    return false;
  }

  info.className = "good";
  button.textContent = "Resend";
  let left = 90;
  const show = () => (info.textContent = `Code sent to ${email.value}. Resend in ${left}s.`);
  show();
  const timer = setInterval(() => {
    left--;
    show();
    if (left === 0) {
      clearInterval(timer);
      button.disabled = false;
      info.textContent = "Didn't get it? Check spam, or send it again.";
    }
  }, 1000);
  return true;
}
