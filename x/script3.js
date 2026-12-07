
const COMMANDS = [
{
  match: t => t.includes("ÇİZ"),
  run: raw => {
    const q = raw.replace("ÇİZ", "").trim();
    if (!q) {
      log("Ne çizeyim");
      return;
    }
    log("Çiziliyor: " + q);
    drawImage(q);
  }
},

{
  match: t => t.startsWith("SEARCH "),
  run: raw => {
    const q = raw.slice(7);
    log("Aranıyor: " + q);
    showSearch(q);
  }
},

  {
    match: t => t === "HELLO",
    run: () => log("Merhaba adamım ")
  },
  {
    match: t => t === "naber",
    run: () => log("naber adamım ")
  },
  {
    match: t => t === "CLEAR",
    run: () => logEl.innerHTML = ""
  }
];

const input = document.getElementById("ghostInput");
const logEl = document.getElementById("log");
const statusEl = document.getElementById("status");
const centerEl = document.getElementById("center");

let inputVisible = false;

function handleCommand(text) {
  const clean = text.trim();
  if (!clean) return;

  const upper = clean.toUpperCase();
  statusEl.textContent = "PROCESSING";
  log("> " + clean);

  for (const cmd of COMMANDS) {
    if (cmd.match(upper)) {
      cmd.run(clean);
      statusEl.textContent = "IDLE";
      return;
    }
  }

  log("Anlaşılmadı.");
  statusEl.textContent = "IDLE";
}

function log(msg) {
  const div = document.createElement("div");
  div.textContent = msg;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}

async function showSearch(q) {
  log("Aranıyor: " + q);

  // 1. Arama motorundan sonuçları al (Google/DDG)
  // Eklenti olduğu için fetch burada kısıtlanmaz
  const response = await fetch(`https://duckduckgo.com/html/?q=${encodeURIComponent(q)}`);
  const html = await response.text();
  
  // 2. HTML'i parse et
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
// DuckDuckGo'nun saçma yönlendirme linklerini atla, doğrudan URL'yi çek
const results = Array.from(doc.querySelectorAll('.result__a'))
                     .map(a => {
                         // Eğer link 'uddg' parametresi içeriyorsa onu çöz, içermiyorsa olduğu gibi al
                         const href = a.getAttribute('href');
                         const cleanUrl = href.includes('uddg=') 
                                          ? decodeURIComponent(href.split('uddg=')[1].split('&')[0]) 
                                          : href;
                         return { title: a.textContent, url: cleanUrl };
                     })
                     .slice(0, 5);

  if (results.length === 0) {
    log("Sonuç bulunamadı.");
    return;
  }

  // 3. İlk siteyi ziyaret et ve içeriği çek
  const firstResultUrl = results[0].href;
  log("İlk kaynak ziyaret ediliyor: " + firstResultUrl);
  
  const pageRes = await fetch(firstResultUrl);
  const pageText = await pageRes.text();
  const pageDoc = parser.parseFromString(pageText, 'text/html');
  
  // Basit bir temizlik (Main tag veya article içeriğini al)
  const content = pageDoc.querySelector('article') || pageDoc.querySelector('main') || pageDoc.body;
  log("--- ÖZET/İÇERİK ---");
  log(content.innerText.substring(0, 500) + "..."); // İlk 500 karakter

  // 4. Diğer 4 kaynağı listele
  log("--- DİĞER KAYNAKLAR ---");
  results.slice(1).forEach((a, i) => {
    log(`${i + 2}. ${a.textContent.trim()} -> ${a.href}`);
  });
}

function drawImage(q) {
  const logPanel = document.getElementById("log");

  const box = document.createElement("div");
  box.style.width = "512px";
  box.style.height = "220px";
  box.style.overflow = "hidden";
  box.style.border = "1px solid #444";
  box.style.marginBottom = "10px";

  const iframe = document.createElement("iframe");
  iframe.src =
    "https://www.bing.com/images/search?q=" +
    encodeURIComponent(q) +
    "&form=HDRSC2";

  iframe.style.width = "1200px";
  iframe.style.height = "600px";
  iframe.style.border = "0";
  iframe.style.transform = "scale(0.5)";
  iframe.style.transformOrigin = "0 0";

  box.appendChild(iframe);
  logPanel.prepend(box);
}

// jarvis.js içinde
function logLink(title, url) {
  const div = document.createElement("div");
  const a = document.createElement("a");
  a.href = url;
  a.textContent = title;
  a.target = "_blank";
  a.style.color = "#66f"; // İstediğin renk
  div.appendChild(a);
  logEl.appendChild(div);
}

document.addEventListener("keydown", e => {
  if (e.key === "<") {
    inputVisible = !inputVisible;
    input.style.display = inputVisible ? "block" : "none";
    if (inputVisible) input.focus();
  }
});

input.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    handleCommand(input.value);
    input.value = "";
  }
});

input.addEventListener("input", () => {
  if (inputVisible) return;
  handleCommand(input.value);
  input.value = "";
});