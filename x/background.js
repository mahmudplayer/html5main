// background.js'deki ilgili kısım
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "SEARCH") {
// background.js içindeki arama mantığı
fetch(`https://duckduckgo.com/html/?q=${encodeURIComponent(request.query)}`)
  .then(res => res.text())
  .then(html => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const links = Array.from(doc.querySelectorAll('.result__a'));

    // 1. Dizi kontrolü: Boşsa işlem yapma
    if (links.length === 0) {
      sendResponse({ error: "Sonuç bulunamadı." });
      return;
    }

    // 2. URL temizleme ve nesne oluşturma
    const results = links.map(a => {
      const href = a.getAttribute('href');
      // Sadece 'uddg' parametresi varsa onu al, yoksa linkin kendisini al
      const cleanUrl = href.includes('uddg=') ? new URLSearchParams(href.split('?')[1]).get('uddg') : href;
      return { title: a.textContent, url: cleanUrl };
    }).filter(item => item.url); // URL'si olmayanları filtrele

    if (results.length === 0) {
      sendResponse({ error: "URL'ler ayıklanamadı." });
      return;
    }

    // 3. İlk sonucu güvenle işle
    const targetUrl = results[0].url;
    
    fetch(targetUrl)
      .then(res => res.text())
      .then(pageHtml => {
        const pDoc = parser.parseFromString(pageHtml, 'text/html');
        const content = (pDoc.querySelector('article') || pDoc.body)?.innerText.substring(0, 500) || "İçerik çekilemedi.";
        sendResponse({ mainContent: content, otherLinks: results.slice(1, 5) });
      })
      .catch(err => sendResponse({ error: "İçerik çekilemedi: " + err.message }));
  });

// ... içinde ...
const results = Array.from(doc.querySelectorAll('.result__a'))
                     .map(a => ({ 
                         title: a.textContent, 
                         url: getCleanUrl(a.href) // Temizlenmiş URL
                     }))
                     .slice(0, 5);

// ... Wikipedia Özel Sorgu ...
const isWiki = results[0].url.includes("wikipedia.org");
let content = "";

if (isWiki) {
    // Wikipedia'da 'References' (Kaynakça) kısmını bul
    const refSection = pageDoc.querySelector('#References, #Kaynakça');
    content = refSection ? refSection.parentElement.innerText : pageDoc.querySelector('p').innerText;
} else {
    content = (pageDoc.querySelector('article') || pageDoc.body).innerText;
}
        
        if (results.length > 0) {
          // İlk siteyi işle
          fetch(results[0].url)
            .then(res => res.text())
            .then(pageHtml => {
              const pageDoc = parser.parseFromString(pageHtml, 'text/html');
              // Gereksizleri atıp ana içeriği al
              const content = (pageDoc.querySelector('article') || pageDoc.querySelector('main') || pageDoc.body).innerText.substring(0, 800);
              sendResponse({ mainContent: content, otherLinks: results.slice(1) });
            })
            .catch(() => sendResponse({ error: "İlk kaynak okunamadı." }));
        } else {
          sendResponse({ error: "Sonuç bulunamadı." });
        }
      });
    return true; // Asenkron yanıtı açık tut
  }
});