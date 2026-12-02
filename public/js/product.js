const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

async function loadProduct() {
    if (!productId) {
        console.warn("Не передан id товара в URL");
        return;
    }

    try {
        const response = await fetch(`/product/${productId}`);
        if (!response.ok) throw new Error("Товар не найден");
        const p = await response.json();

        document.querySelector(".title_product").textContent = p.ProductName;
        document.querySelector(".product_price").textContent = `${p.ProductPrice}руб.`;
        document.querySelector(".product_text").textContent = p.ProductDescription;

        const imagePath = p.ProductImage;

        document.querySelector(".main_image--product").src = imagePath;
        document.querySelector(".main_image--product").alt = p.ProductName;

        document.querySelectorAll(".secondary_image--product").forEach((el) => {
            el.src = imagePath;
            el.alt = p.ProductName;
        });

        document.querySelector(".button_buy--product")
            .addEventListener("click", () => addToCart(p.ProductId));
        document.querySelector(".button_favourites--product")
            .addEventListener("click", () => addToFavorites(p.ProductId));

    } catch (err) {
        console.error("Ошибка загрузки товара:", err);
    }
}

loadProduct();