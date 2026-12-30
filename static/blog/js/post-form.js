// start() is in local_level.js, it fills display_names and the suggestions
start();

const place = document.getElementById("local_body");
const placeInfo = document.getElementById("value_check");
const savedPlace = place.value;

place.addEventListener("change", () => {
  const ok = display_names.includes(place.value) || place.value === savedPlace;
  placeInfo.textContent = ok ? "Looks good." : "Please pick a name from the list.";
  placeInfo.className = ok ? "good" : "bad";
  if (!ok) place.value = savedPlace;
});

const postForm = document.getElementById("post-form");
postForm.addEventListener("submit", (e) => {
  const content = postForm.querySelector("textarea[name=content]").value;
  const empty = !content.replace(/<(?!img)[^>]*>|&nbsp;/g, "").trim();
  if (empty) {
    e.preventDefault();
    showToast("Your story is still empty", "error");
    return;
  }
  // uploading the photo takes a few seconds
  const button = postForm.querySelector("button.btn");
  button.disabled = true;
  button.textContent = "Saving...";
});
