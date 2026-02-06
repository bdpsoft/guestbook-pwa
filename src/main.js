import "./style.css";
import { openDB, addMessage, getAll, getPending, update } from "./db";
import { sendToServer } from "./api";

async function init() {
  const root = document.getElementById("app");

  root.innerHTML = `
    <div class="header">
      <h1>📖 Guest Book</h1>
      <button id="installBtn" style="display:none;">Instaliraj</button>
      <div id="iosHint" style="display:none;">
  📲    Za instalaciju na iOS: kliknite Share → Add to Home Screen
      </div>
      <p>Dobrodošli! Ostavite poruku.</p>
    </div>

    <div class="app" id="appRoot">
      <div class="spacer"></div>
      <div class="content">
        <form id="form">
          <input id="name" placeholder="Ime i prezime" required>
          <input id="email" type="email" placeholder="Email" required>
          <input id="phone" placeholder="Telefon" required>
          <textarea id="message" placeholder="Poruka" required></textarea>
          <button>Pošalji</button>
        </form>
        <ul id="list"></ul>
      </div>
    </div>
  `;

  /* ===== INDEXED DB ===== */
  await openDB();

  const list = document.getElementById("list");
  const form = document.getElementById("form");

  function render(msg, status) {
    const li = document.createElement("li");
    li.innerHTML = `
      <b>${msg.name}</b><br>
      ${msg.message}<br>
      ${status === "pending" ? "⏳ Offline" : "✔ Poslato"}
    `;
    list.prepend(li);
  }

  /* ===== LOAD STORED ===== */
  const stored = await getAll();
  stored
    .sort((a, b) => b.createdAt - a.createdAt)
    .forEach(m => render(m, m.status));

  /* ===== SYNC ===== */
  async function sync() {
    const pending = await getPending();
    for (const m of pending) {
      try {
        await sendToServer();
        update(m.id, { status: "sent" });
      } catch {}
    }
  }

  window.addEventListener("online", sync);
  sync();

  /* ===== FORM ===== */
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");
  const messageInput = document.getElementById("message");

  form.addEventListener("submit", async e => {
    e.preventDefault();

    const data = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    message: messageInput.value.trim(),
    createdAt: Date.now(),
    status: navigator.onLine ? "sent" : "pending"
  };

    await addMessage(data);

    if (navigator.onLine) {
      try {
        await sendToServer();
      } catch {
        data.status = "pending";
      }
    }

    render(data, data.status);
    form.reset();
  });

  /* ===== KEYBOARD FIX ===== */
  const app = document.getElementById("appRoot");
  function resize() {
    app.style.height =
      (window.visualViewport?.height || window.innerHeight) + "px";
  }
  resize();
  window.visualViewport?.addEventListener("resize", resize);

  /* ===== INSTALL PROMPT ===== */
  const installBtn = document.getElementById("installBtn");
  let deferredPrompt;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.style.display = "block";
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log("User response to install:", outcome);
    installBtn.style.display = "none";
    deferredPrompt = null;
  });

  window.addEventListener("appinstalled", () => {
    console.log("PWA je instalirana!");
    installBtn.style.display = "none";
  });

  // REGISTRACIJA SW
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js")
      .then(reg => {
        console.log("SW registered");

        // Prati da li postoji nova verzija
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              // Nova verzija spremna
              showUpdateBanner();
            }
          });
        });
      });
  }

  function showUpdateBanner() {
    // Kreiraj banner ako ne postoji
    if (document.getElementById("updateBanner")) return;

    const banner = document.createElement("div");
    banner.id = "updateBanner";
    banner.style.position = "fixed";
    banner.style.bottom = "0";
    banner.style.left = "0";
    banner.style.width = "100%";
    banner.style.background = "#fbbf24";
    banner.style.color = "#111827";
    banner.style.textAlign = "center";
    banner.style.padding = "12px";
    banner.style.fontWeight = "bold";
    banner.style.zIndex = "10000";
    banner.style.cursor = "pointer";
    banner.innerText = "Nova verzija dostupna – kliknite da se osveži";

    banner.addEventListener("click", () => {
      window.location.reload();
    });

    document.body.appendChild(banner);
  }
 /* ===== iOS INSTALL HINT ===== */
 function isIos() {
    return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
  }

  function isInStandaloneMode() {
    return ('standalone' in window.navigator) && window.navigator.standalone;
  }

  // Prikaži hint samo ako je iOS i app nije standalone
  if (isIos() && !isInStandaloneMode()) {
    const iosHint = document.getElementById("iosHint");
    iosHint.style.display = "block";

    // Opcionalno: sakrij nakon 10 sekundi
    setTimeout(() => {
      iosHint.style.display = "none";
    }, 10000);
  }

}

init();
