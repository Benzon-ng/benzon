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
