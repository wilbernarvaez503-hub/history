const TOTAL_PAGES = 100;
const STORAGE_KEY = "nuestra-historia-album";
const NOTIFICATIONS_KEY = "nuestra-historia-notifications";
const PROFILE_KEY = "nuestra-historia-profile";

const intro = document.querySelector("#intro");
const openBookButton = document.querySelector("#openBookButton");
const album = document.querySelector("#album");
const book = document.querySelector("#book");
const pageSurface = document.querySelector("#pageSurface");
const pageContent = document.querySelector("#pageContent");
const currentPageLabel = document.querySelector("#currentPageLabel");
const totalPagesLabel = document.querySelector("#totalPagesLabel");
const enableNotifications = document.querySelector("#enableNotifications");
const prevPage = document.querySelector("#prevPage");
const nextPage = document.querySelector("#nextPage");
const turnPage = document.querySelector("#turnPage");
const addButton = document.querySelector("#addButton");
const addMenu = document.querySelector("#addMenu");
const addPhoto = document.querySelector("#addPhoto");
const addText = document.querySelector("#addText");
const clearPage = document.querySelector("#clearPage");
const photoInput = document.querySelector("#photoInput");
const textModal = document.querySelector("#textModal");
const modalPanel = document.querySelector("#modalPanel");
const textEditorTemplate = document.querySelector("#textEditorTemplate");
const registerForm = document.querySelector("#registerForm");
const pairForm = document.querySelector("#pairForm");
const profileName = document.querySelector("#profileName");
const partnerCode = document.querySelector("#partnerCode");
const profileReady = document.querySelector("#profileReady");
const shareCode = document.querySelector("#shareCode");
const copyCode = document.querySelector("#copyCode");
const profileStatus = document.querySelector("#profileStatus");

let currentPage = 1;
let albumData = loadAlbum();
let activeDrag = null;
let currentProfile = loadProfile();

totalPagesLabel.textContent = TOTAL_PAGES;
syncNotificationButton();
syncProfileUi();
renderPage();

openBookButton.addEventListener("click", () => {
  intro.classList.add("is-leaving");
  setTimeout(() => {
    intro.classList.add("hidden");
    album.classList.remove("hidden");
    book.classList.add("opening");
    sendBrowserNotification("Nuestra historia se abrio", "Alguien acaba de entrar al album.");
  }, 520);
});

enableNotifications.addEventListener("click", async () => {
  await requestNotificationPermission();
  syncNotificationButton();
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = profileName.value.trim();
  if (!name) return;

  setProfileStatus("Creando tu codigo...");

  try {
    const data = await apiRequest("/.netlify/functions/register", {
      method: "POST",
      body: JSON.stringify({ name }),
    });

    currentProfile = data.user;
    saveProfile(currentProfile);
    syncProfileUi();
    setProfileStatus("Perfil creado. Comparte tu codigo con tu pareja.");
  } catch (error) {
    setProfileStatus(error.message);
  }
});

pairForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentProfile?.id) {
    setProfileStatus("Primero registrate para poder conectar a tu pareja.");
    return;
  }

  const code = partnerCode.value.trim();
  if (!code) return;

  setProfileStatus("Conectando...");

  try {
    const data = await apiRequest("/.netlify/functions/pair", {
      method: "POST",
      body: JSON.stringify({ userId: currentProfile.id, code }),
    });

    currentProfile = data.user;
    saveProfile(currentProfile);
    partnerCode.value = "";
    syncProfileUi(data.partner);
    setProfileStatus(`Listo. Estas conectado con ${data.partner.name}.`);
  } catch (error) {
    setProfileStatus(error.message);
  }
});

copyCode.addEventListener("click", async () => {
  if (!currentProfile?.code) return;

  try {
    await navigator.clipboard.writeText(currentProfile.code);
    setProfileStatus("Codigo copiado. Ahora se lo puedes mandar.");
  } catch {
    setProfileStatus(`Tu codigo es ${currentProfile.code}.`);
  }
});

prevPage.addEventListener("click", () => changePage(-1));
nextPage.addEventListener("click", () => changePage(1));

addButton.addEventListener("click", () => {
  addMenu.classList.toggle("hidden");
});

addPhoto.addEventListener("click", () => {
  addMenu.classList.add("hidden");
  photoInput.click();
});

addText.addEventListener("click", () => {
  addMenu.classList.add("hidden");
  openTextEditor();
});

clearPage.addEventListener("click", () => {
  addMenu.classList.add("hidden");
  const ok = window.confirm("Quieres borrar todos los recuerdos de esta pagina?");
  if (!ok) return;
  albumData.pages[currentPage] = [];
  saveAlbum();
  renderPage();
});

photoInput.addEventListener("change", async (event) => {
  const files = Array.from(event.target.files || []);
  for (const file of files) {
    const src = await fileToDataUrl(file);
    addMemory({
      type: "photo",
      src,
      x: randomBetween(12, 45),
      y: randomBetween(16, 62),
      rotation: randomBetween(-4, 4),
    }, { notify: false });
  }

  if (files.length > 0) {
    sendBrowserNotification(
      "Nuevo recuerdo agregado",
      files.length === 1 ? "Se agrego una foto al album." : `Se agregaron ${files.length} fotos al album.`,
    );
  }

  photoInput.value = "";
});

textModal.addEventListener("click", (event) => {
  if (event.target === textModal) closeTextEditor();
});

document.addEventListener("pointermove", (event) => {
  if (!activeDrag) return;

  const rect = pageSurface.getBoundingClientRect();
  const memoryRect = activeDrag.element.getBoundingClientRect();
  const nextLeft = event.clientX - rect.left - activeDrag.offsetX;
  const nextTop = event.clientY - rect.top - activeDrag.offsetY;
  const maxLeft = rect.width - memoryRect.width;
  const maxTop = rect.height - memoryRect.height;

  const x = clamp(nextLeft, 0, maxLeft);
  const y = clamp(nextTop, 0, maxTop);
  activeDrag.item.x = (x / rect.width) * 100;
  activeDrag.item.y = (y / rect.height) * 100;
  activeDrag.element.style.left = `${activeDrag.item.x}%`;
  activeDrag.element.style.top = `${activeDrag.item.y}%`;
});

document.addEventListener("pointerup", () => {
  if (!activeDrag) return;
  activeDrag.element.classList.remove("is-dragging");
  activeDrag = null;
  saveAlbum();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") changePage(-1);
  if (event.key === "ArrowRight") changePage(1);
  if (event.key === "Escape") {
    addMenu.classList.add("hidden");
    closeTextEditor();
  }
});

function loadAlbum() {
  const fallback = { pages: {} };

  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!stored || !stored.pages) return fallback;
    return stored;
  } catch {
    return fallback;
  }
}

function saveAlbum() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(albumData));
}

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY));
  } catch {
    return null;
  }
}

function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function syncProfileUi(partner = null) {
  if (!currentProfile) {
    profileReady.classList.add("hidden");
    registerForm.classList.remove("hidden");
    pairForm.classList.remove("hidden");
    partnerCode.disabled = true;
    pairForm.querySelector("button").disabled = true;
    setProfileStatus("Primero crea tu codigo. Luego puedes pegar el codigo que te mande tu pareja.");
    return;
  }

  registerForm.classList.add("hidden");
  profileReady.classList.remove("hidden");
  shareCode.textContent = currentProfile.code;
  partnerCode.disabled = false;
  pairForm.querySelector("button").disabled = false;

  if (currentProfile.partnerId || partner) {
    const name = partner?.name || "tu pareja";
    setProfileStatus(`Conectado con ${name}.`);
    pairForm.classList.add("hidden");
  } else {
    setProfileStatus(`Hola, ${currentProfile.name}. Tu ya tienes codigo. Compártelo o pega aqui el codigo que te mande tu pareja.`);
    pairForm.classList.remove("hidden");
  }
}

function setProfileStatus(message) {
  profileStatus.textContent = message;
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });
  const text = await response.text();
  const data = parseJson(text);

  if (!response.ok) {
    throw new Error(data.error || text || "Ocurrio un error. Intentalo otra vez.");
  }

  return data;
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

function pageItems() {
  if (!albumData.pages[currentPage]) albumData.pages[currentPage] = [];
  return albumData.pages[currentPage];
}

function renderPage() {
  currentPageLabel.textContent = currentPage;
  pageContent.innerHTML = "";

  pageItems().forEach((item) => {
    const memory = document.createElement("div");
    memory.className = `memory memory--${item.type}`;
    memory.style.left = `${item.x}%`;
    memory.style.top = `${item.y}%`;
    memory.style.transform = `rotate(${item.rotation || 0}deg)`;
    memory.dataset.id = item.id;

    if (item.type === "photo") {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = "Recuerdo";
      memory.append(img);
    } else {
      memory.textContent = item.text;
    }

    const deleteButton = document.createElement("button");
    deleteButton.className = "memory__delete";
    deleteButton.type = "button";
    deleteButton.title = "Borrar recuerdo";
    deleteButton.textContent = "x";
    deleteButton.addEventListener("click", (event) => {
      event.stopPropagation();
      albumData.pages[currentPage] = pageItems().filter((savedItem) => savedItem.id !== item.id);
      saveAlbum();
      renderPage();
    });

    memory.append(deleteButton);
    memory.addEventListener("pointerdown", (event) => startDrag(event, memory, item));
    pageContent.append(memory);
  });
}

function startDrag(event, element, item) {
  if (event.target.closest("button")) return;

  const elementRect = element.getBoundingClientRect();
  activeDrag = {
    element,
    item,
    offsetX: event.clientX - elementRect.left,
    offsetY: event.clientY - elementRect.top,
  };

  element.classList.add("is-dragging");
  element.setPointerCapture?.(event.pointerId);
}

function addMemory(memory, options = {}) {
  pageItems().push({
    id: crypto.randomUUID(),
    ...memory,
  });
  saveAlbum();
  renderPage();

  if (options.notify !== false) {
    const label = memory.type === "photo" ? "una foto" : "una nota";
    sendBrowserNotification("Nuevo recuerdo agregado", `Se agrego ${label} en la pagina ${currentPage}.`);
  }
}

function changePage(direction) {
  const next = currentPage + direction;
  if (next < 1 || next > TOTAL_PAGES || turnPage.classList.contains("is-turning-next")) return;

  turnPage.classList.remove("is-turning-next", "is-turning-prev");
  void turnPage.offsetWidth;
  turnPage.classList.add(direction > 0 ? "is-turning-next" : "is-turning-prev");

  setTimeout(() => {
    currentPage = next;
    renderPage();
  }, 330);

  setTimeout(() => {
    turnPage.classList.remove("is-turning-next", "is-turning-prev");
  }, 760);
}

function openTextEditor() {
  modalPanel.innerHTML = "";
  const form = textEditorTemplate.content.firstElementChild.cloneNode(true);
  const textarea = form.querySelector("textarea");
  const closeButton = form.querySelector("[data-close]");

  closeButton.addEventListener("click", closeTextEditor);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = textarea.value.trim();
    if (!text) return;

    addMemory({
      type: "text",
      text,
      x: 18,
      y: 24,
      rotation: randomBetween(-3, 3),
    });
    closeTextEditor();
  });

  modalPanel.append(form);
  textModal.classList.remove("hidden");
  textarea.focus();
}

function closeTextEditor() {
  textModal.classList.add("hidden");
  modalPanel.innerHTML = "";
}

async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    window.alert("Este navegador no permite notificaciones.");
    return;
  }

  const permission = await Notification.requestPermission();
  localStorage.setItem(NOTIFICATIONS_KEY, permission === "granted" ? "on" : "off");

  if (permission === "granted") {
    sendBrowserNotification("Avisos activados", "Este navegador ya puede mostrar notificaciones del album.");
  }
}

function syncNotificationButton() {
  if (!enableNotifications) return;

  const ready = "Notification" in window && Notification.permission === "granted";
  enableNotifications.classList.toggle("is-ready", ready);
  enableNotifications.textContent = ready ? "Avisos activos" : "Activar avisos";
}

function sendBrowserNotification(title, body) {
  const enabled = localStorage.getItem(NOTIFICATIONS_KEY) === "on";
  if (!enabled || !("Notification" in window) || Notification.permission !== "granted") return;

  new Notification(title, {
    body,
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Crect width='128' height='128' rx='24' fill='%23893c45'/%3E%3Ctext x='64' y='82' text-anchor='middle' font-size='68' fill='white'%3E%2B%3C/text%3E%3C/svg%3E",
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function randomBetween(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
