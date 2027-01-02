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

  searchInput.blur();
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
function highlight(item) {
  navItems.forEach(function (i) {
    i.classList.remove("active");
  });
  item.classList.add("active");
}

navItems.forEach(function (item) {
  item.addEventListener("click", function () {
    highlight(item);
  });
});

// ===== 5. CREATE THE CART BOX =====
let cart = JSON.parse(localStorage.getItem("cart")) || [];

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
  '<p class="cart-question">How would you like to get your package?</p>' +
  '<label class="cart-option"><input type="radio" name="method" value="delivery">' +
  '<span><strong>🚚 Deliver it to me</strong><small>We bring it to your address in Asaba</small></span></label>' +
  '<label class="cart-option"><input type="radio" name="method" value="pickup">' +
  '<span><strong>🛍️ I will pick it up</strong><small>Collect it at Marble Hill</small></span></label>' +
  '<a class="cart-delivery-info" href="delivery.html" style="display: none; text-decoration: none; text-align: center; color: #111; font-weight: bold; margin: 4px 0 12px">🚚 Delivery info</a>' +
  '<input class="cust-address" placeholder="Delivery Address in Asaba" style="display: none">' +
  '<button type="button" class="cust-location" style="display: none"></button>' +
  '<p class="cart-location-note" style="display: none; margin: 0 0 12px; text-align: center; color: #666; font-size: 13px">Helps us deliver faster.</p>' +
  '<button class="cart-send">Checkout on WhatsApp</button>' +
  '<p class="cart-note">Pay before delivery or pickup. We will confirm your order on WhatsApp.</p>';
document.body.appendChild(cartBox);

const cartList = cartBox.querySelector(".cart-list");
const cartTotal = cartBox.querySelector(".cart-total");
const addressInput = cartBox.querySelector(".cust-address");

// The customer chooses to share where they are, only for delivery
const locationButton = cartBox.querySelector(".cust-location");
locationButton.style.cssText += "; width: 100%; padding: 12px; margin: 8px 0; border: 1px solid #111; border-radius: 8px; background: white; color: #111; font-size: 15px;";
let customerLocation = null;
const locationNote = cartBox.querySelector(".cart-location-note");
const deliveryLink = cartBox.querySelector(".cart-delivery-info");
const arrowIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style="vertical-align: -4px; margin-right: 8px"><path d="M21 3 3 10.5v1l7.3 2.2 2.2 7.3h1z"/></svg>';

function resetLocation() {
  customerLocation = null;
  locationButton.innerHTML = arrowIcon + "Share my location";
}
resetLocation();

locationButton.addEventListener("click", function () {
  if (!navigator.geolocation) return alert("Your phone cannot share location here");
  locationButton.textContent = "Getting your location...";

  function found(position) {
    customerLocation = position.coords.latitude.toFixed(6) + "," + position.coords.longitude.toFixed(6);
    locationButton.textContent = "✅ Location added";
  }
  function failed(error) {
    resetLocation();
    alert(error.code === 1
      ? "Location is blocked. Tap the icon beside the web address, open Permissions, allow Location, then reload"
      : "Could not find you yet. Check that Location is on, then try again");
  }

  // Try the exact GPS spot first. If that is too slow (indoors), use the network location
  navigator.geolocation.getCurrentPosition(found, function (error) {
    if (error.code === 1) return failed(error);
    navigator.geolocation.getCurrentPosition(found, failed, { enableHighAccuracy: false, timeout: 20000, maximumAge: 60000 });
  }, { enableHighAccuracy: true, timeout: 15000 });
});

// Show the address box only for delivery
cartBox.querySelectorAll('input[name="method"]').forEach(function (choice) {
  choice.addEventListener("change", function () {
    addressInput.style.display = choice.value === "delivery" ? "" : "none";
    locationButton.style.display = choice.value === "delivery" ? "" : "none";
    locationNote.style.display = locationButton.style.display;
    deliveryLink.style.display = choice.value === "delivery" ? "block" : "none";
  });
});

// ===== 6. SHOW WHAT IS IN THE CART =====
// The product name, plus the colour or style the customer picked
function fullName(item) {
  return item.option ? item.name + " (" + item.option + ")" : item.name;
}

function getTotal() {
  let total = 0;
  cart.forEach(function (item) {
    total += item.price;
  });
  return total;
}

function showCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  cartList.innerHTML = "";

  cart.forEach(function (item, index) {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = "<img><div><p></p><p></p></div>";
    row.querySelector("img").src = item.image;
    const lines = row.querySelectorAll("p");
    lines[0].textContent = fullName(item);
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

// ===== 7. ADD TO CART BUTTONS =====
// The other colours or styles added to a product
function getOptions(card) {
  return JSON.parse(card.dataset.options || "[]");
}

function addToCart(card, option) {
  const name = card.querySelector("h3").textContent;
  const priceText = card.querySelector(".price").textContent;
  const price = Number(priceText.replace(/\D/g, ""));
  const image = option ? option.image : card.querySelector("img").getAttribute("src");
  const optionName = option ? option.name : undefined;

  const alreadyAdded = cart.some(function (item) {
    return item.name === name && item.option === optionName;
  });
  if (alreadyAdded) {
    alert("This item is already in your cart");
    return false;
  }
  cart.push({ name: name, price: price, image: image, option: optionName });
  showCart();
  return true;
}

cards.forEach(function (card) {
  const button = document.createElement("button");
  button.className = "buy-btn add-btn";
  button.textContent = "Add to Cart";

  button.addEventListener("click", function () {
    // If there is something to choose, open the product so they can pick
    if (getOptions(card).length) card.querySelector(".product-media img").click();
    else addToCart(card);
  });

  card.appendChild(button);
});

// ===== 8. OPEN, CLOSE AND SEND THE CART =====
cartLink.addEventListener("click", function (event) {
  event.preventDefault();
  if (cartBox.classList.contains("open")) return;
  cartBox.classList.add("open");
  history.pushState({ cart: true }, ""); // gives Back something to undo
});

cartBox.querySelector(".cart-close").addEventListener("click", function () {
  history.back();
});

window.addEventListener("popstate", function () {
  cartBox.classList.remove("open");
  highlight(location.hash === "#shop" ? navItems[1] : navItems[0]);
});

cartBox.querySelector(".cart-send").addEventListener("click", function () {
  if (cart.length === 0) {
    alert("Your cart is empty");
    return;
  }
  
    if (typeof benzonSession !== "function" || !benzonSession()) {
    alert("Please log in or create an account to order", function () {
      window.location.href = "account.html";
    });
    return;
  }

  const customer = cartBox.querySelector(".cust-name").value.trim();
  if (customer === "") {
    alert("Please enter your name");
    return;
  }

  const choice = cartBox.querySelector('input[name="method"]:checked');
  if (!choice) {
    alert("Please choose delivery or pickup");
    return;
  }
  const delivery = choice.value === "delivery";
  const address = addressInput.value.trim();
  if (delivery && address === "") {
    alert("Please enter your delivery address");
    return;
  }

  if (delivery && !customerLocation) {
    alert("Please tap Share my location so we can deliver to you");
    return;
  }

  let message = "I want to buy:\n";
  cart.forEach(function (item) {
    message += "- " + fullName(item) + " - ₦" + item.price.toLocaleString() + "\n";
  });
  message += "Total: ₦" + getTotal().toLocaleString();
  message += "\nName: " + customer;
  message += delivery
    ? "\nDelivery to: " + address
    : "\nI will pick it up at Marble Hill";
  const spot = delivery ? customerLocation : null;
  if (spot) message += "\nMy location: https://maps.google.com/?q=" + spot;
    
      // Save the order to Supabase
  fetch("https://zordwmhdfgchskgagmjx.supabase.co/rest/v1/orders", {
    method: "POST",
    keepalive: true, // finishes even while WhatsApp opens
        headers: Object.assign(
      {
        apikey: "sb_publishable_WxXkjDmY5byz48rmcsxnyQ_JoC_IRWl",
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      typeof benzonSession === "function" && benzonSession()
        ? { Authorization: "Bearer " + benzonSession().access_token }
        : {}
    ),
    body: JSON.stringify({
      customer_name: customer,
      method: choice.value,
      address: delivery ? address : null,
      items: cart,
      total: getTotal(),
      location: spot || undefined // left out when not shared
    })
  });
    
      // Empty the cart and reset the form
  cart = [];
  showCart();
  cartBox.querySelector(".cust-name").value = "";
  addressInput.value = "";
  addressInput.style.display = "none";
  locationButton.style.display = "none";
  locationNote.style.display = "none";
  deliveryLink.style.display = "none";
  resetLocation();
  choice.checked = false;
  cartBox.classList.remove("open");
  highlight(navItems[0]);

  window.location.href =
    "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
});

showCart();

// ===== 9. PRODUCT PAGE WHEN YOU TAP AN IMAGE =====
const viewer = document.createElement("div");
viewer.className = "viewer";
viewer.innerHTML =
  '<button class="viewer-back">← Back</button>' +
  '<div class="viewer-photo"><img alt=""></div>' +
  '<div class="viewer-options" style="display: flex; gap: 8px; overflow-x: auto; padding: 10px 8px 0"></div>' +
  '<div class="viewer-info">' +
  "<h2></h2>" +
  '<p class="viewer-details" style="white-space: pre-line"></p>' +
  '<p class="viewer-price"></p>' +
  '<button class="buy-btn viewer-add">Add to Cart</button>' +
  "</div>";
document.body.appendChild(viewer);

const viewerAdd = viewer.querySelector(".viewer-add");
const viewerOptions = viewer.querySelector(".viewer-options");
let openCard = null;
let picked = null; // null means the first photo

// Small pictures under the big one. Tap one to choose it
function showOptions(card) {
  viewerOptions.innerHTML = "";
  const extras = getOptions(card);
  viewerOptions.style.display = extras.length ? "flex" : "none";
  if (!extras.length) return;

  const first = card.querySelector(".product-media img").getAttribute("src");
  [null].concat(extras).forEach(function (option, index) {
    const choice = document.createElement("button");
    choice.type = "button";
    choice.style.cssText = "flex: 0 0 72px; padding: 2px; background: white; color: #111; border: 2px solid #ddd; border-radius: 10px; font-size: 12px; overflow: hidden;";
    const small = document.createElement("img");
    small.src = option ? option.image : first;
    small.alt = option ? option.name : "First photo";
    small.style.cssText = "display: block; width: 100%; height: 64px; object-fit: cover; border-radius: 7px;";
    choice.appendChild(small);
    if (option) choice.appendChild(document.createTextNode(option.name));
    if (index === 0) choice.style.borderColor = "#111";

    choice.addEventListener("click", function () {
      picked = option;
      viewer.querySelector(".viewer-photo img").src = small.src;
      Array.from(viewerOptions.children).forEach(function (other) {
        other.style.borderColor = other === choice ? "#111" : "#ddd";
      });
      if (!viewerAdd.disabled) viewerAdd.textContent = "Add to Cart";
    });
    viewerOptions.appendChild(choice);
  });
}

cards.forEach(function (card) {
  const img = card.querySelector(".product-media img");

  img.addEventListener("click", function () {
    openCard = card;
    picked = null;
    showOptions(card);
    viewer.querySelector(".viewer-photo img").src = img.src;
    viewer.querySelector(".viewer-photo img").alt = img.alt;
    viewer.querySelector("h2").textContent = card.querySelector("h3").textContent;
    viewer.querySelector(".viewer-details").textContent = card.dataset.details || "";
    viewer.querySelector(".viewer-price").textContent = card.querySelector(".price").textContent;
    viewerAdd.textContent = "Add to Cart";
    viewer.classList.add("open");
    history.pushState({ viewer: true }, "");
  });
});

viewerAdd.addEventListener("click", function () {
  if (addToCart(openCard, picked)) viewerAdd.textContent = "Added ✓";
});

viewer.querySelector(".viewer-back").addEventListener("click", function () {
  history.back();
});

window.addEventListener("popstate", function () {
  viewer.classList.remove("open");
});

window.addEventListener("pageshow", function () {
  highlight(location.hash === "#shop" ? navItems[1] : navItems[0]);
});

cartLink.addEventListener("click", function () {
  const saved = JSON.parse(localStorage.getItem("benzonProfile")) || {};
  const nameBox = cartBox.querySelector(".cust-name");
  if (!nameBox.value) nameBox.value = saved.name || "";
  if (!addressInput.value) addressInput.value = saved.address || "";
});

if (location.hash === "#cart") {
  history.replaceState(null, "", location.pathname);
  cartLink.click();
}
