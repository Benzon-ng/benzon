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

        // Remove sold items from the customer's cart
    const names = products.map(function (p) { return p.name; });
    const saved = JSON.parse(localStorage.getItem("cart")) || [];
    localStorage.setItem("cart", JSON.stringify(saved.filter(function (item) {
      return names.includes(item.name);
    })));

    const grid = document.querySelector(".product-grid");
    grid.innerHTML = "";

    products.forEach(function (p) {
      const card = make("div", "product-card");
      card.dataset.brand = p.brand || "Benzon";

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
  document.body.appendChild(script);
}

loadProducts();
