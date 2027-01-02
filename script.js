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
    showTotal();
  });
});

// ===== 6. SHOW WHAT IS IN THE CART =====
// The cart keeps one entry for each piece. This puts the same ones together
function groupCart() {
  const groups = [];
  cart.forEach(function (item) {
    const same = groups.find(function (g) {
      return keyOf(g.item) === keyOf(item);
    });
    if (same) same.qty += 1;
    else groups.push({ item: item, qty: 1 });
  });
  return groups;
}

// The card of a product, found by its number (two products can share a name)
function cardOf(id) {
  return Array.from(cards).find(function (c) {
    return c.dataset.id === id;
  });
}

// Tells one product and style apart from every other
function keyOf(item) {
  return item.id + "|" + (item.option || "");
}

// A style's own value, or the product's if the style has none
function priceOf(card, option) {
  return (option && option.price) || Number(card.querySelector(".price").textContent.replace(/\D/g, ""));
}

// The most a customer can order of one style
function maxFor(id, optionName) {
  const card = cardOf(id);
  if (!card) return 10;
  const option = getOptions(card).find(function (o) { return o.name === optionName; });
  return Number((option && option.max_qty) || card.dataset.max) || 10;
}

// How many of this exact style are in the cart
function countOf(key) {
  return cart.filter(function (item) { return keyOf(item) === key; }).length;
}

// Cut down an old cart if you have lowered a limit
function trimCart() {
  if (!cards.length) return;
  const seen = {};
  cart = cart.filter(function (item) {
    const key = keyOf(item);
    seen[key] = (seen[key] || 0) + 1;
    return seen[key] <= maxFor(item.id, item.option);
  });
  // Use today's price, in case you changed it
  cart.forEach(function (item) {
    const card = cardOf(item.id);
    if (!card) return;
    item.price = priceOf(card, getOptions(card).find(function (o) { return o.name === item.option; }));
  });
}

// A  -  number  +  control
function stepper(value, change, full) {
  const box = document.createElement("div");
  box.className = "stepper";
  const minus = document.createElement("button");
  const number = document.createElement("span");
  const plus = document.createElement("button");
  minus.type = plus.type = "button";
  minus.textContent = "−";
  plus.textContent = "+";
  number.textContent = value;
  minus.disabled = value <= 1;
  plus.disabled = full;
  minus.addEventListener("click", function () { change(-1); });
  plus.addEventListener("click", function () { change(1); });
  box.append(minus, number, plus);
  return box;
}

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

// Delivery costs extra. Pickup is free
const deliveryFee = 1000;
function getFee() {
  const choice = cartBox.querySelector('input[name="method"]:checked');
  return cart.length && choice && choice.value === "delivery" ? deliveryFee : 0;
}

function showTotal() {
  const fee = getFee();
  cartTotal.textContent = "Total: ₦" + (getTotal() + fee).toLocaleString();
  if (fee) {
    const note = document.createElement("small");
    note.textContent = "Includes ₦" + fee.toLocaleString() + " delivery fee";
    note.style.cssText = "display: block; margin-top: 4px; color: #666; font-size: 13px; font-weight: normal;";
    cartTotal.appendChild(note);
  }
}

function showCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  cartList.innerHTML = "";

  groupCart().forEach(function (group) {
    const item = group.item;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = "<img><div><p></p><p></p></div>";
    row.querySelector("img").src = item.image;
    const lines = row.querySelectorAll("p");
    lines[0].textContent = fullName(item);
    lines[1].textContent = "₦" + item.price.toLocaleString();

    const controls = document.createElement("div");
    controls.className = "cart-controls";
    controls.appendChild(stepper(group.qty, function (step) {
      if (step > 0) cart.push(Object.assign({}, item));
      else cart.splice(cart.map(keyOf).lastIndexOf(keyOf(item)), 1);
      showCart();
    }, countOf(keyOf(item)) >= maxFor(item.id, item.option)));

    const remove = document.createElement("button");
    remove.className = "cart-remove";
    remove.textContent = "Remove";
    remove.addEventListener("click", function () {
      cart = cart.filter(function (other) { return keyOf(other) !== keyOf(item); });
      showCart();
    });
    controls.appendChild(remove);

    row.querySelector("div").appendChild(controls);
    cartList.appendChild(row);
  });

  showTotal();
  badge.textContent = cart.length;
  badge.style.display = cart.length > 0 ? "" : "none";
}

// ===== 7. ADD TO CART BUTTONS =====
// The other colours or styles added to a product
function getOptions(card) {
  return JSON.parse(card.dataset.options || "[]");
}

function addToCart(card, option, qty) {
  const name = card.querySelector("h3").textContent;
  const id = card.dataset.id;
  const price = priceOf(card, option);
  const image = option ? option.image : card.querySelector("img").getAttribute("src");
  const optionName = option ? option.name : undefined;

  const already = cart.filter(function (item) {
    return item.id === id && item.option === optionName;
  }).length;
  const max = maxFor(id, optionName);
  const inCart = already;
  if (inCart + (qty || 1) > max) {
    alert("You can only order " + max + " of this item" + (inCart ? ". You already have " + inCart + " in your cart" : ""));
    return false;
  }
  for (let i = 0; i < (qty || 1); i++) {
    cart.push({ id: id, name: name, price: price, image: image, option: optionName });
  }
  showCart();
  return true;
}

cards.forEach(function (card) {
  const button = document.createElement("button");
  button.className = "buy-btn add-btn";
  button.textContent = "Add to Cart";

  button.addEventListener("click", function () {
    if (!addToCart(card)) return;
    button.textContent = "Added ✓";
    clearTimeout(button.timer);
    button.timer = setTimeout(function () { button.textContent = "Add to Cart"; }, 1200);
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
  groupCart().forEach(function (group) {
    const count = group.qty > 1 ? " x" + group.qty : "";
    message += "- " + fullName(group.item) + count + " - ₦" + (group.item.price * group.qty).toLocaleString() + "\n";
  });
  const fee = getFee();
  const total = getTotal() + fee;
  if (fee) message += "Delivery fee: ₦" + fee.toLocaleString() + "\n";
  message += "Total: ₦" + total.toLocaleString();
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
      total: total,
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

trimCart();
showCart();

// ===== 9. PRODUCT PAGE WHEN YOU TAP AN IMAGE =====
const pageStyle = document.createElement("style");
pageStyle.textContent = `
  .stepper { display: inline-flex; align-items: center; border: 1px solid #ddd; border-radius: 10px; overflow: hidden; }
  .stepper button { width: 38px; height: 36px; border: none; background: #f4f4f4; color: #111; font-size: 20px; }
  .stepper button:disabled { color: #bbb; }
  .stepper span { min-width: 38px; text-align: center; font-weight: bold; }
  .cart-controls { display: flex; align-items: center; gap: 14px; margin-top: 8px; }
  .viewer-back { position: sticky; top: 8px; z-index: 2; margin: 8px; padding: 10px 16px; background: white; border-radius: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
  .viewer-photo { position: relative; overflow: hidden; }
  .viewer-slides { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
  .viewer-slides::-webkit-scrollbar { display: none; }
  .viewer-slides img { flex: 0 0 100%; width: 100%; height: 62vh; object-fit: contain; scroll-snap-align: start; scroll-snap-stop: always; }
  .viewer-count { position: absolute; right: 10px; bottom: 10px; background: rgba(0,0,0,0.6); color: white; font-size: 13px; padding: 4px 10px; border-radius: 20px; }
  .viewer-info { border-radius: 14px; margin: 8px; }
  .viewer-info .viewer-price { margin: 0 0 6px; }
  .viewer-info h2 { margin: 0; }
  .viewer-picked { margin: 16px 0 8px; font-weight: bold; }
  .viewer-options { display: flex; gap: 10px; overflow-x: auto; }
  .viewer-options button { position: relative; flex: 0 0 68px; height: 68px; padding: 2px; background: white; border: 2px solid #ddd; border-radius: 12px; }
  .viewer-options button.on { border-color: #111; }
  .viewer-options button.on::after { content: "✓"; position: absolute; right: 2px; bottom: 2px; width: 20px; height: 20px; line-height: 20px; border-radius: 50%; background: #111; color: white; font-size: 12px; }
  .viewer-options img { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 8px; }
  .viewer-qty { display: flex; align-items: center; gap: 14px; margin-top: 18px; font-weight: bold; }
  .viewer-details { margin-top: 6px; line-height: 1.6; color: #444; }
  .viewer-details:empty { display: none; }
  .viewer-bar { position: sticky; bottom: 0; padding: 10px 12px; background: white; box-shadow: 0 -2px 10px rgba(0,0,0,0.08); }
  .viewer-bar .viewer-add { margin: 0; border-radius: 30px; font-size: 16px; }
`;
document.head.appendChild(pageStyle);

const viewer = document.createElement("div");
viewer.className = "viewer";
viewer.innerHTML =
  '<button class="viewer-back">← Back</button>' +
  '<div class="viewer-photo"><div class="viewer-slides"></div><span class="viewer-count"></span></div>' +
  '<div class="viewer-info">' +
  '<p class="viewer-price"></p>' +
  "<h2></h2>" +
  '<p class="viewer-details" style="white-space: pre-line"></p>' +
  '<p class="viewer-picked"></p>' +
  '<div class="viewer-options"></div>' +
  '<div class="viewer-qty">Qty <span></span></div>' +
  "</div>" +
  '<div class="viewer-bar"><button class="buy-btn viewer-add">Add to Cart</button></div>';
document.body.appendChild(viewer);

const viewerAdd = viewer.querySelector(".viewer-add");
const viewerSlides = viewer.querySelector(".viewer-slides");
const viewerCount = viewer.querySelector(".viewer-count");
const viewerPicked = viewer.querySelector(".viewer-picked");
const viewerOptions = viewer.querySelector(".viewer-options");
let openCard = null;
let choices = [null]; // null means the first photo
let current = 0;
let quantity = 1;

function resetButton() {
  if (!viewerAdd.disabled) viewerAdd.textContent = "Add to Cart";
}

function showQuantity() {
  const place = viewer.querySelector(".viewer-qty span");
  place.innerHTML = "";
  place.appendChild(stepper(quantity, function (step) {
    quantity += step;
    showQuantity();
    resetButton();
  }, quantity >= maxFor(openCard.dataset.id, choices[current] && choices[current].name)));
}

// Show the name and small picture of the photo on screen
function mark(index) {
  // A different style starts counting from 1 again
  if (index !== current) quantity = 1;
  current = index;
  const option = choices[current];
  showQuantity();
  viewer.querySelector(".viewer-price").textContent = "₦" + priceOf(openCard, option).toLocaleString();
  viewer.querySelector(".viewer-details").textContent = (option && option.details) || openCard.dataset.details || "";
  viewerCount.textContent = (current + 1) + "/" + choices.length;
  viewerPicked.textContent = "Style: " + (option ? option.name : "Main");
  Array.from(viewerOptions.children).forEach(function (button, i) {
    button.classList.toggle("on", i === current);
  });
  resetButton();
}

function choose(index) {
  viewerSlides.scrollTo({ left: index * viewerSlides.clientWidth, behavior: "smooth" });
  mark(index);
}

// When the customer swipes, follow the photo they stop on
viewerSlides.addEventListener("scroll", function () {
  if (!viewerSlides.clientWidth) return;
  const index = Math.round(viewerSlides.scrollLeft / viewerSlides.clientWidth);
  if (index !== current && choices[index] !== undefined) mark(index);
});

function showOptions(card) {
  choices = [null].concat(getOptions(card));
  const many = choices.length > 1;
  viewerOptions.innerHTML = "";
  viewerOptions.style.display = many ? "" : "none";
  viewerPicked.style.display = many ? "" : "none";
  viewerCount.style.display = many ? "" : "none";

  const first = card.querySelector(".product-media img");
  viewerSlides.innerHTML = "";
  choices.forEach(function (option) {
    const big = document.createElement("img");
    big.src = option ? option.image : first.src;
    big.alt = option ? option.name : first.alt;
    viewerSlides.appendChild(big);
  });
  if (!many) return;

  choices.forEach(function (option, index) {
    const button = document.createElement("button");
    button.type = "button";
    const small = document.createElement("img");
    small.src = option ? option.image : card.querySelector(".product-media img").src;
    small.alt = option ? option.name : "Main";
    button.appendChild(small);
    button.addEventListener("click", function () { choose(index); });
    viewerOptions.appendChild(button);
  });
}

cards.forEach(function (card) {
  const img = card.querySelector(".product-media img");

  img.addEventListener("click", function () {
    openCard = card;
    quantity = 1;
    viewer.querySelector("h2").textContent = card.querySelector("h3").textContent;
    viewerAdd.textContent = "Add to Cart";
    showOptions(card);
    viewer.classList.add("open");
    viewerSlides.scrollLeft = 0;
    mark(0);
    viewer.scrollTop = 0;
    history.pushState({ viewer: true }, "");
  });
});

viewerAdd.addEventListener("click", function () {
  if (addToCart(openCard, choices[current], quantity)) viewerAdd.textContent = "Added ✓";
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
