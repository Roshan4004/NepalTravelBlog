const post = document.getElementById("post");
const likeButton = document.getElementById("like-button");

// the server answers with "", "1 like" or "12 likes"
function showLikes(button, color, text) {
  const liked = color === "red";
  button.classList.toggle("liked", liked);
  button.setAttribute("aria-pressed", liked);
  button.querySelector("i").className = (liked ? "fas" : "far") + " fa-heart";
  button.querySelector("span").textContent = parseInt(text) || 0;
}

async function sendLike(button, params) {
  if (!post.dataset.user) {
    showToast("Log in to like this", "error");
    return;
  }
  try {
    const response = await fetch(post.dataset.url + "?" + new URLSearchParams(params), {
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
    const data = await response.json();
    showLikes(button, data.color, data.new_number_of_likes ?? data.new_number_of_comm_likes);
  } catch {
    showToast("That didn't work, please try again", "error");
  }
}

likeButton.addEventListener("click", () => sendLike(likeButton, { form: "likefunction" }));

document.querySelectorAll(".comment").forEach((comment) => {
  const id = comment.dataset.id;
  const text = comment.querySelector(".comment-text");
  const form = comment.querySelector(".comment-edit");

  function editing(on) {
    form.hidden = !on;
    text.hidden = on;
  }

  comment.addEventListener("click", async (e) => {
    const button = e.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "like") sendLike(button, { form: "cmntlikefunction", cmnt_id: id });
    if (action === "edit") {
      editing(true);
      form.querySelector("textarea").focus();
    }
    if (action === "cancel") {
      form.reset();
      editing(false);
    }
    if (action === "delete" && confirm("Delete your comment?")) {
      try {
        const data = await sendForm(post.dataset.url, { form: "commentdeletefunction", cmnt_id: id });
        if (data.msg === "Error") throw new Error();
        location.reload();
      } catch {
        showToast("Couldn't delete the comment", "error");
      }
    }
  });

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const box = form.querySelector("textarea");
      const body = box.value.trim();
      if (!body) return;
      try {
        const data = await sendForm(post.dataset.url, { form: "cmntupdatefunction", cmnt_id: id, new_body: body });
        if (data.msg === "Error") throw new Error();
        text.textContent = data.updated_body;
        box.defaultValue = data.updated_body;
        editing(false);
        showToast("Comment updated");
      } catch {
        showToast("Couldn't update the comment", "error");
      }
    });
  }
});
