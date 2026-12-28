// ===== 1. FIND THINGS ON THE PAGE =====
const searchInput = document.querySelector(".search input");
const searchButton = document.querySelector(".search button");
const cards = document.querySelectorAll(".product-card");
const videos = document.querySelectorAll("video");
const navItems = document.querySelectorAll(".nav-item");
const cartLink = document.querySelector('a[href="#cart"]');
const phone = "2349043151071";

// ===== 2. SEARCH =====
function searchProducts() {
  const word = searchInput.value.trim().toLowerCase();

  cards.forEach(function (card) {
    const name = card.querySelector("h3").textContent.toLowerCase();
    card.style.display = name.includes(word) ? "" : "none";
  });
}

const noResult = document.createElement("p");
noResult.textContent = "No item found";
noResult.style.display = "none";
document.querySelector(".products").appendChild(noResult);

function goToResults() {
  searchProducts();

  const found = Array.from(cards).some(function (card) {
    return card.style.display !== "none";
  });
  noResult.style.display = found ? "none" : "";

  searchInput.blur(); // closes the phone keyboard
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
}

searchInput.addEventListener("input", function () {
  noResult.style.display = "none";
  searchProducts();
});
searchButton.addEventListener("click", goToResults);
searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") goToResults();
});

// ===== 3. PLAY ONE VIDEO AT A TIME =====
videos.forEach(function (video) {
  video.addEventListener("play", function () {
    videos.forEach(function (other) {
      if (other !== video) other.pause();
    });
  });
});

// ===== 4. HIGHLIGHT THE TAPPED NAV BUTTON =====
navItems.forEach(function (item) {
  item.addEventListener("click", function () {
    navItems.forEach(function (i) {
      i.classList.remove("active");
    });
    item.classList.add("active");
  });
});

// ===== 5. CREATE THE CART BOX =====
let cart = [];

const badge = document.createElement("span");
badge.className = "cart-badge";
cartLink.appendChild(badge);

const cartBox = document.createElement("div");
cartBox.className = "cart-box";
cartBox.innerHTML =
  '<button class="cart-close">✕ Close</button>' +
  "<h2>Your Cart</h2>" +
  '<div class="cart-list"></div>' +
  '<h3 class="cart-total"></h3>' +
  '<input class="cust-name" placeholder="Your Name">' +
  '<input class="cust-address" placeholder="Delivery Address in Asaba">' +
  '<button class="cart-send">Checkout on WhatsApp</button>' +
  '<p class="cart-note">Pay before delivery. We will confirm your order on WhatsApp.</p>';
document.body.appendChild(cartBox);

const cartList = cartBox.querySelector(".cart-list");
const cartTotal = cartBox.querySelector(".cart-total");

// ===== 6. SHOW WHAT IS IN THE CART =====
function getTotal() {
  let total = 0;
  cart.forEach(function (item) {
    total += item.price;
  });
  return total;
}

function showCart() {
  cartList.innerHTML = "";

  cart.forEach(function (item, index) {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = "<img><div><p></p><p></p></div>";
    row.querySelector("img").src = item.image;
    const lines = row.querySelectorAll("p");
    lines[0].textContent = item.name;
    lines[1].textContent = "₦" + item.price.toLocaleString();

    const remove = document.createElement("button");
    remove.className = "cart-remove";
    remove.textContent = "Remove";
    remove.addEventListener("click", function () {
      cart.splice(index, 1);
      showCart();
    });

    row.querySelector("div").appendChild(remove);
    cartList.appendChild(row);
  });

  cartTotal.textContent = "Total: ₦" + getTotal().toLocaleString();
  badge.textContent = cart.length;
  badge.style.display = cart.length > 0 ? "" : "none";
}

// ===== 7. ADD AN "ADD TO CART" BUTTON TO EACH CARD =====
cards.forEach(function (card) {
  const button = document.createElement("button");
  button.className = "buy-btn add-btn";
  button.textContent = "Add to Cart";

  button.addEventListener("click", function () {
    const name = card.querySelector("h3").textContent;
    const priceText = card.querySelector(".price").textContent;
    const price = Number(priceText.replace(/\D/g, ""));

    const image = card.querySelector("img").getAttribute("src");

    cart.push({ name: name, price: price, image: image });
    showCart();
  });

  card.appendChild(button);
});

// ===== 8. OPEN, CLOSE AND SEND THE CART =====
cartLink.addEventListener("click", function (event) {
  event.preventDefault();
  cartBox.classList.add("open");
});

cartBox.querySelector(".cart-close").addEventListener("click", function () {
  cartBox.classList.remove("open");
  navItems[0].click(); // highlight Home again
});

cartBox.querySelector(".cart-send").addEventListener("click", function () {
  if (cart.length === 0) {
    alert("Your cart is empty");
    return;
  }

  const customer = cartBox.querySelector(".cust-name").value.trim();
  const address = cartBox.querySelector(".cust-address").value.trim();
  if (customer === "" || address === "") {
    alert("Please enter your name and address");
    return;
  }

  let message = "I want to buy:\n";
  cart.forEach(function (item) {
    message += "- " + item.name + " - ₦" + item.price.toLocaleString() + "\n";
  });
  message += "Total: ₦" + getTotal().toLocaleString();
  message += "\nName: " + customer + "\nAddress: " + address;

  window.location.href =
    "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
});

showCart();
