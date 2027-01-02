const url = "https://zordwmhdfgchskgagmjx.supabase.co/rest/v1/products?select=*&order=id";
const key = "sb_publishable_WxXkjDmY5byz48rmcsxnyQ_JoC_IRWl";

function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

async function loadProducts() {
  try {
    const response = await fetch(url, { headers: { apikey: key } });
    if (!response.ok) throw new Error(response.status);
    const products = await response.json();

    // Remove sold or deleted items from the customer's cart
    const ids = products.filter(function (p) { return !p.sold_out; })
      .map(function (p) { return String(p.id); });
    const saved = JSON.parse(localStorage.getItem("cart")) || [];
    localStorage.setItem("cart", JSON.stringify(saved.filter(function (item) {
      return ids.includes(item.id);
    })));

    const grid = document.querySelector(".product-grid");
    grid.innerHTML = "";

    products.forEach(function (p) {
      const card = make("div", "product-card");
      card.dataset.brand = p.brand || "Benzon";
      card.dataset.details = p.details || "";
      card.dataset.options = JSON.stringify(p.options || []);
      card.dataset.max = p.max_qty || 10; // 10 if you did not set one
      card.dataset.price = p.price;
      card.dataset.id = p.id;
      if (p.sold_out) card.dataset.sold = "yes";

      const media = make("div", "product-media");
      const img = make("img");
      img.src = p.image;
      img.alt = p.name;
      media.appendChild(img);

      if (p.video) {
        const video = make("video");
        video.src = p.video;
        video.poster = p.image;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        media.appendChild(video);
      }

      const bottom = make("div", "product-bottom");
      bottom.appendChild(make("p", "price", "₦" + p.price.toLocaleString()));

      card.append(media, make("h3", "", p.name), bottom);
      grid.appendChild(card);
    });
  } catch (error) {
    console.log("Could not load products", error);
  }

  // Start the rest of the website after the products are ready
  const script = document.createElement("script");
  script.src = "script.js";
  script.onload = markSoldOut;
  document.body.appendChild(script);
}

// Turn off the buttons on sold out items
function markSoldOut() {
  document.querySelectorAll(".product-card").forEach(function (card) {
    const sold = card.dataset.sold === "yes";
    const button = card.querySelector(".add-btn");
    if (sold && button) {
      button.disabled = true;
      button.textContent = "Sold out";
    }

    const img = card.querySelector(".product-media img");
    if (img) {
      img.addEventListener("click", function () {
        const viewerButton = document.querySelector(".viewer-add");
        if (!viewerButton) return;
        viewerButton.disabled = sold;
        if (sold) viewerButton.textContent = "Sold out";
      });
    }
  });
}

loadProducts();
