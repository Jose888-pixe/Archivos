
const MAX_SIZE_MB = 25;
const gallery = document.getElementById("gallery");
const dropArea = document.getElementById("dropArea");
const fileInput = document.getElementById("fileInput");
const clearAllBtn = document.getElementById("clearAll");


["dragenter", "dragover", "dragleave", "drop"].forEach(evt => {
  document.addEventListener(evt, e => e.preventDefault());
  document.addEventListener(evt, e => e.stopPropagation());
});

["dragenter", "dragover"].forEach(evt => {
  dropArea.addEventListener(evt, () => dropArea.classList.add("highlight"));
});
["dragleave", "drop"].forEach(evt => {
  dropArea.addEventListener(evt, () => dropArea.classList.remove("highlight"));
});

dropArea.addEventListener("drop", e => {
  const dt = e.dataTransfer;
  if (!dt) return;
  const files = dt.files;
  handleFiles(files);
});

fileInput.addEventListener("change", e => {
  handleFiles(e.target.files);
  fileInput.value = "";
});

clearAllBtn.addEventListener("click", () => {
  const urlHolders = gallery.querySelectorAll("[data-objecturl]");
  urlHolders.forEach(el => {
    const url = el.getAttribute("data-objecturl");
    if (url) URL.revokeObjectURL(url);
  });
  gallery.innerHTML = "";
});

function handleFiles(fileList){
  const files = Array.from(fileList);
  if (!files.length) return;

  files.forEach(file => {
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > MAX_SIZE_MB){
      alert(`"${file.name}" supera el límite de ${MAX_SIZE_MB} MB y se omitirá.`);
      return;
    }
    renderCard(file);
  });
}

function renderCard(file){
  const card = document.createElement("article");
  card.className = "card";

  const preview = document.createElement("div");
  preview.className = "preview";

  const meta = document.createElement("div");
  meta.className = "meta";
  const name = document.createElement("div");
  name.className = "name";
  name.textContent = file.name;

  const type = document.createElement("div");
  type.className = "type";
  type.textContent = `Tipo: ${file.type || "desconocido"}`;

  const size = document.createElement("div");
  size.className = "size";
  size.textContent = `Tamaño: ${formatBytes(file.size)}`;

  meta.appendChild(name);
  meta.appendChild(type);
  meta.appendChild(size);

  const actions = document.createElement("div");
  actions.className = "actions";

  const removeBtn = document.createElement("button");
  removeBtn.className = "danger";
  removeBtn.textContent = "Eliminar";
  removeBtn.addEventListener("click", () => {
    const url = preview.getAttribute("data-objecturl");
    if (url) URL.revokeObjectURL(url);
    card.remove();
  });

  const objectURL = URL.createObjectURL(file);

  if (file.type.startsWith("image/")){
    const img = document.createElement("img");
    img.src = objectURL;
    img.alt = file.name;
    preview.appendChild(img);
    preview.setAttribute("data-objecturl", objectURL);

    const downloadLink = makeDownloadLink(objectURL, file.name);
    actions.appendChild(downloadLink);
  }
  else if (file.type === "application/pdf"){
    const iframe = document.createElement("iframe");
    iframe.src = objectURL;
    preview.appendChild(iframe);
    preview.setAttribute("data-objecturl", objectURL);

    const openPdf = document.createElement("a");
    openPdf.href = objectURL;
    openPdf.target = "_blank";
    openPdf.rel = "noopener";
    openPdf.textContent = "Abrir PDF";
    actions.appendChild(openPdf);

    const downloadLink = makeDownloadLink(objectURL, file.name);
    actions.appendChild(downloadLink);
  }
  else if (file.type.startsWith("audio/")){
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.src = objectURL;
    preview.appendChild(audio);
    preview.setAttribute("data-objecturl", objectURL);

    const downloadLink = makeDownloadLink(objectURL, file.name);
    actions.appendChild(downloadLink);
  }
  else if (file.type.startsWith("video/")){
    const video = document.createElement("video");
    video.controls = true;
    video.src = objectURL;
    preview.appendChild(video);
    preview.setAttribute("data-objecturl", objectURL);

    const downloadLink = makeDownloadLink(objectURL, file.name);
    actions.appendChild(downloadLink);
  }
  else if (file.type.startsWith("text/")){
    const pre = document.createElement("pre");
    pre.textContent = "Cargando vista previa…";
    preview.appendChild(pre);

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || "");
      pre.textContent = truncate(content, 1000);
    };
    reader.onerror = () => {
      pre.textContent = "No se pudo leer el archivo de texto.";
    };
    reader.readAsText(file);

    preview.setAttribute("data-objecturl", objectURL);

    const downloadLink = makeDownloadLink(objectURL, file.name);
    actions.appendChild(downloadLink);
  }
  else {

    const icon = document.createElement("div");
    icon.className = "file-icon";
    icon.textContent = "📄";
    preview.appendChild(icon);
    preview.setAttribute("data-objecturl", objectURL);

    const downloadLink = makeDownloadLink(objectURL, file.name);
    actions.appendChild(downloadLink);
  }

  actions.appendChild(removeBtn);
  card.appendChild(preview);
  card.appendChild(meta);
  card.appendChild(actions);
  gallery.prepend(card);
}

function formatBytes(bytes){
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function truncate(str, max){
  return str.length > max ? str.slice(0, max) + "…": str;
}

function makeDownloadLink(url, filename){
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || "archivo";
  a.textContent = "Descargar";
  return a;
}
