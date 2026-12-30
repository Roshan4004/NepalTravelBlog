// toast messages
function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = "toast " + type;
  toast.textContent = message;
  document.getElementById("toasts").append(toast);
  hideLater(toast);
}

function hideLater(toast) {
  setTimeout(() => toast.remove(), 5000);
}

document.querySelectorAll(".toast").forEach(hideLater);

// used by the pages that talk to the server without a reload
async function sendForm(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "X-Requested-With": "XMLHttpRequest",
      "X-CSRFToken": document.body.dataset.csrf,
    },
    body: new URLSearchParams(data),
  });
  if (!response.ok) throw new Error(response.status);
  return response.json();
}

// mobile menu
const menuButton = document.getElementById("menu-button");
menuButton.addEventListener("click", () => {
  const open = document.getElementById("site-nav").classList.toggle("open");
  menuButton.setAttribute("aria-expanded", open);
});

// a photo that fails to load leaves a plain box instead of a broken icon
document.querySelectorAll(".photo img").forEach((img) => {
  const drop = () => img.remove();
  if (img.complete && !img.naturalWidth && img.loading !== "lazy") drop();
  img.addEventListener("error", drop);
});

// home page: 12 more stories at a time
const showMore = document.getElementById("show-more");
if (showMore) {
  showMore.addEventListener("click", () => {
    const hidden = [...document.querySelectorAll("#stories .card[hidden]")];
    hidden.slice(0, 12).forEach((card) => (card.hidden = false));
    hidden[0].focus();
    if (hidden.length <= 12) showMore.remove();
  });
}
