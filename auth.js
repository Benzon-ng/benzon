// Keeps the customer logged in. Used by account.html and index.html
const SUPABASE_URL = "https://zordwmhdfgchskgagmjx.supabase.co";
const SUPABASE_KEY = "sb_publishable_WxXkjDmY5byz48rmcsxnyQ_JoC_IRWl";

function readSession() {
  try {
    return JSON.parse(localStorage.getItem("benzonUser"));
  } catch (error) {
    return null;
  }
}

function saveSession(data) {
  localStorage.setItem("benzonUser", JSON.stringify({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + data.expires_in,
    email: data.user.email,
    name: (data.user.user_metadata || {}).name || ""
  }));
}

// Returns the login only if it has not expired
function benzonSession() {
  const session = readSession();
  if (!session || session.expires_at < Date.now() / 1000 + 30) return null;
  return session;
}

async function authRequest(path, body) {
  const response = await fetch(SUPABASE_URL + "/auth/v1/" + path, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.msg || data.error_description || "Something went wrong");
    error.status = response.status;
    throw error;
  }
  return data;
}

async function refreshSession() {
  const session = readSession();
  if (!session || session.expires_at > Date.now() / 1000 + 600) return;
  try {
    saveSession(await authRequest("token?grant_type=refresh_token", {
      refresh_token: session.refresh_token
    }));
  } catch (error) {
    // Log out only if Supabase rejects the login, not when the network fails
    if (error.status === 400 || error.status === 401) {
      localStorage.removeItem("benzonUser");
    }
  }
}

const sessionReady = refreshSession();

// ===== BENZON POP-UP =====
// Replaces the browser's pop-up, which always shows the web address
window.alert = function (message, whenClosed) {
  const shade = document.createElement("div");
  shade.className = "benzon-popup";
  shade.style.cssText = "position: fixed; inset: 0; z-index: 99999; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; padding: 20px; font-family: Arial, sans-serif;";

  const box = document.createElement("div");
  box.style.cssText = "background: white; color: black; border-radius: 16px; padding: 22px; width: 100%; max-width: 340px; text-align: left;";

  const title = document.createElement("h3");
  title.textContent = "Benzon says";
  title.style.cssText = "margin: 0 0 12px; font-size: 20px;";

  const text = document.createElement("p");
  text.textContent = message;
  text.style.cssText = "margin: 0 0 20px; font-size: 16px; line-height: 1.4;";

  const ok = document.createElement("button");
  ok.type = "button";
  ok.textContent = "OK";
  ok.style.cssText = "width: 100%; margin: 0; padding: 12px; border: none; border-radius: 8px; background: black; color: white; font-size: 16px; font-weight: bold;";
  ok.addEventListener("click", function () {
    shade.remove();
    if (typeof whenClosed === "function") whenClosed();
  });

  box.append(title, text, ok);
  shade.appendChild(box);
  document.body.appendChild(shade);
};
