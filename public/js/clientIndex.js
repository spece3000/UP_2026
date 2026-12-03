let filter = 0;
let filter_rotate = 0;

const button_next_filt = document.querySelector("#next_filter");
const button_back_filt = document.querySelector("#back_filter");
const button_random_filt = document.querySelector("#random_filter");
const wheel = document.querySelector(".wheel-img");
const button_catalog = document.querySelector(".wheel-img");
const butt_offer = document.querySelector(".offer-button");

button_next_filt.addEventListener("click", () => {
  if (filter >= 3) {
    filter = 0;
  } else {
    filter += 1;
  }
  filter_rotate += 1;
  rotate_wheel();
});

button_back_filt.addEventListener("click", () => {
  if (filter <= 0) {
    filter = 3;
  } else {
    filter -= 1;
  }
  filter_rotate -= 1;
  rotate_wheel();
});

button_random_filt.addEventListener("click", () => {
  if (filter >= 3) {
    filter = 0;
  } else {
    filter += 1;
  }
  filter_rotate += 1;
  rotate_wheel();
});

butt_offer.addEventListener("click", () => {
  window.location.href = "product.html?id=5"
});

function rotate_wheel() {
  currentAngle = -45 + -90 * filter_rotate;
  wheel.style.transform = `rotate(${currentAngle}deg)`;
}

button_catalog.addEventListener("click", () => {
  localStorage.setItem("selectedFilter", filter);
  window.location.href = "catalog.html";
});