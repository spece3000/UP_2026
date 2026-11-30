const modal_r = document.getElementById("modal_register");
const modal_v = document.getElementById("modal_vhod");
const openBtn = document.getElementById("prof");
const closeBtn = document.getElementById("closeBtn");
const butt_vhod = document.getElementById("perekl_vhod");
const butt_register = document.getElementById("perekl_register");

function openModal() {
  modal_r.classList.add("is-open");
}

function closeModal() {
  modal_r.classList.remove("is-open");
  modal_v.classList.remove("is-open");
}

butt_vhod.addEventListener("click", () => {
  modal_r.classList.remove("is-open");
  modal_v.classList.add("is-open");
});

butt_register.addEventListener("click", () => {
  modal_r.classList.add("is-open");
  modal_v.classList.remove("is-open");
});

openBtn.addEventListener("click", openModal);
closeBtn.addEventListener("click", closeModal);

modal_r.addEventListener("click", (e) => {
  if (e.target === modal_r) closeModal();
});

modal_v.addEventListener("click", (e) => {
  if (e.target === modal_v) closeModal();
});
