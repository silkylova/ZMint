// Elements
const loginDiv = document.getElementById("loginDiv");
const dashboard = document.getElementById("dashboard");
const loginButton = document.getElementById("loginButton");
const usernameInput = document.getElementById("usernameInput");
const usernameDisplay = document.getElementById("usernameDisplay");
const logoutButton = document.getElementById("logoutButton");

const fileInput = document.getElementById("fileInput");
const mintButton = document.getElementById("mintButton");
const resultDiv = document.getElementById("result");
const repoInput = document.getElementById("repoInput");
const balanceDisplay = document.getElementById("balanceDisplay");

// --- LocalStorage helpers ---
function saveUser(user) { localStorage.setItem("zmintUser", JSON.stringify(user)); }
function loadUser() { return JSON.parse(localStorage.getItem("zmintUser")); }

// --- Login / Dashboard ---
function showDashboard(user) {
  loginDiv.classList.add("hidden");
  dashboard.classList.remove("hidden");
  usernameDisplay.textContent = user.name;
  balanceDisplay.textContent = user.balance;
  renderHistory(user.history);
}

function renderHistory(history) {
  resultDiv.innerHTML = "";
  if (!history) return;
  history.slice().reverse().forEach(item => {
    const card = document.createElement("div");
    card.className = "bg-purple-800 p-4 rounded-lg mb-4 w-full border-2 border-purple-600 shadow-lg break-words";
    card.innerHTML = `
      <p><b>File:</b> ${item.fileName}</p>
      <p><b>Hash:</b> <span title="${item.hash}">${item.shortHash}</span></p>
      <p><b>Date:</b> ${item.date}</p>
      <p><b>Repo/Link:</b> ${item.repo}</p>
      <p><b>Tokens earned:</b> ${item.tokens} ZMT</p>
    `;
    resultDiv.appendChild(card);
  });
}

loginButton.addEventListener("click", () => {
  const name = usernameInput.value.trim();
  if (!name) return alert("Enter your name!");
  let user = loadUser();
  if (!user) user = { name, balance: 0, history: [] };
  saveUser(user);
  showDashboard(user);
});

// Logout
logoutButton.addEventListener("click", () => {
  localStorage.removeItem("zmintUser");
  dashboard.classList.add("hidden");
  loginDiv.classList.remove("hidden");
});

// --- Minting ---
mintButton.addEventListener("click", async () => {
  let user = loadUser();
  if (!user) return alert("User not found!");

  if (!fileInput.files.length) { alert("Please select a file!"); return; }
  const file = fileInput.files[0];
  const repoLink = repoInput.value || "—";

  // Show animation
  const anim = document.createElement("div");
  anim.className = "bg-purple-700 text-purple-100 p-3 rounded mb-4 w-full text-center font-semibold";
  resultDiv.prepend(anim);
  let dots = 0;
  const interval = setInterval(() => {
    dots = (dots + 1) % 4;
    anim.textContent = "Minting token" + ".".repeat(dots);
  }, 500);
  await new Promise(r => setTimeout(r, 1500));

  // SHA-256 hash
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  const shortHash = `${hashHex.slice(0, 10)}...${hashHex.slice(-8)}`;
  const date = new Date().toLocaleString();

  clearInterval(interval);
  anim.remove();

  // Tokens
  const tokensEarned = 10;
  user.balance += tokensEarned;
  const historyItem = { fileName: file.name, hash: hashHex, shortHash, date, repo: repoLink, tokens: tokensEarned };
  user.history.push(historyItem);
  saveUser(user);
  balanceDisplay.textContent = user.balance;

  renderHistory(user.history);

  // Reset inputs
  fileInput.value = "";
  repoInput.value = "";
});

// --- Auto login if user exists ---
const existingUser = loadUser();
if (existingUser) showDashboard(existingUser);
