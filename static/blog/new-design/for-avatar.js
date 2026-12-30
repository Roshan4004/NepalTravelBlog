const optionsPanel = document.getElementById("avatar-options-panel");
const avatarContainer = document.getElementById("avatar-container");
const avatarRoot = document.getElementById("root");
const languageSelect = document.getElementById("avatar-select");
const minButton = document.getElementById("min-button-wrapper");
let avatarScript;

function avatar_options() {
  if (avatarContainer.classList.contains("avatar-visible")) {
    showToast("The narrator is already open");
    return;
  }
  optionsPanel.classList.toggle("visible");
}

function closeOptionsPanel() {
  optionsPanel.classList.remove("visible");
}

// The avatar and its 3D models are about 12 MB, so they are only fetched when asked for.
function loadAvatar() {
  if (avatarScript) return;
  avatarScript = document.createElement("script");
  avatarScript.src = avatarContainer.dataset.bundle;
  avatarScript.onerror = () => {
    avatarScript = null;
    showToast("The narrator could not be loaded", "error");
  };
  document.body.append(avatarScript);
}

// resetAudio is added to window by the avatar once it has started
function setLanguage(language) {
  avatarRoot.dataset.language = language;
  if (window.resetAudio) {
    window.resetAudio(language);
  } else if (language) {
    setTimeout(() => {
      if (avatarRoot.dataset.language === language) setLanguage(language);
    }, 200);
  }
}

function minimise(on) {
  avatarRoot.style.display = on ? "none" : "";
  minButton.innerHTML = on ? '<i class="fas fa-expand"></i>' : '<i class="fas fa-minus"></i>';
  minButton.setAttribute("aria-label", on ? "Expand" : "Minimise");
}

document.getElementById("avatar-select-button").addEventListener("click", () => {
  const name = languageSelect.selectedOptions[0].textContent;
  document.getElementById("avatar-title").textContent = "Narration in " + name;
  closeOptionsPanel();
  avatarContainer.classList.add("avatar-visible");
  minimise(false);
  loadAvatar();
  setLanguage(languageSelect.value);
});

document.getElementById("close-avatar").addEventListener("click", () => {
  setLanguage("");
  avatarContainer.classList.remove("avatar-visible");
});

minButton.addEventListener("click", () => minimise(avatarRoot.style.display !== "none"));
