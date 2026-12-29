const params = new URLSearchParams(window.location.search);

const name = params.get("name");
const price = Number(params.get("price"));
const image = params.get("image");
const description = params.get("description");

document.getElementById("productImage").src = image;
document.getElementById("productName").textContent = name;
document.getElementById("productPrice").textContent = `GH₵ ${price}`;
document.getElementById("productDescription").textContent = description;

/* USE YOUR EXISTING CART FUNCTION */
document.getElementById("addToCartBtn").addEventListener("click", function () {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const existingItem = cart.find(item => item.name === name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      name: name,
      price: price,
      quantity: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Added to cart");
});
