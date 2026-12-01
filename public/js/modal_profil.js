const modal_r = document.getElementById("modal_register");
const modal_v = document.getElementById("modal_vhod");
const openBtn = document.getElementById("prof");
const butt_vhod = document.getElementById("perekl_vhod");
const butt_register = document.getElementById("perekl_register");

const closeBtns = document.querySelectorAll(".modal__close");

function closeAllModals() {
  modal_r.classList.remove("is-open");
  modal_v.classList.remove("is-open");
}

openBtn.addEventListener("click", () => {
  modal_r.classList.add("is-open");
});

closeBtns.forEach((btn) => {
  btn.addEventListener("click", closeAllModals);
});

butt_vhod.addEventListener("click", (e) => {
  e.preventDefault();
  modal_r.classList.remove("is-open");
  modal_v.classList.add("is-open");
});

butt_register.addEventListener("click", (e) => {
  e.preventDefault();
  modal_v.classList.remove("is-open");
  modal_r.classList.add("is-open");
});

modal_r.addEventListener("click", (e) => {
  if (e.target === modal_r) closeAllModals();
});

modal_v.addEventListener("click", (e) => {
  if (e.target === modal_v) closeAllModals();
});