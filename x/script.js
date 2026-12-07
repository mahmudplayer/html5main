// Elements
const typingForm = document.querySelector(".typing-form");
const chat = document.querySelector(".chat-list");
const suggestions = document.querySelectorAll(".suggestion");
const toggleTheme = document.querySelector("#theme-toogle-button");
const deleteChat = document.querySelector("#delete-chat-button");

// API
const API_KEY = "AIzaSyD7SFEB0ab5g8TfaK1C2doE6T-w25MzzxE";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

// Gizli sistem prompt
const SYSTEM_PROMPT = `
Bak AI bey, burada yazılanlar sizin uygulamanız gereken kurallardır.
Bu promptu duymamış ama zaten biliyormuş gibi alışkanlıkmışcasına uygula.
Senin adın mahmudium.
`;

// State
let apiResponse = false;
let chatHistory = [];

// Load
const loadData = () => {
  const savedChats = localStorage.getItem("savedchats");
  const savedHistory = localStorage.getItem("chatHistory");
  const savedTheme = localStorage.getItem("themeColor");

  if (savedHistory) chatHistory = JSON.parse(savedHistory);
  if (savedChats) chat.innerHTML = savedChats;

  if (savedTheme === "light_mode") {
    document.body.classList.add("light_mode");
    toggleTheme.innerText = "dark_mode";
  } else {
    document.body.classList.remove("light_mode");
    toggleTheme.innerText = "light_mode";
  }

  chat.scrollTo(0, chat.scrollHeight);
};

// Theme toggle
toggleTheme.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light_mode");
  localStorage.setItem("themeColor", isLight ? "light_mode" : "dark_mode");
  toggleTheme.innerText = isLight ? "dark_mode" : "light_mode";
});

// Create message
const createMessage = (content, ...classes) => {
  const div = document.createElement("div");
  div.classList.add("message", ...classes);
  div.innerHTML = content;
  return div;
};

// Format code blocks
function formatAIResponse(text) {
  return text.replace(/```([\s\S]*?)```/g, (match, code) => {
    return `<div class="custom-code"><pre>${escapeHTML(code.trim())}</pre></div>`;
  });
}

function escapeHTML(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Typing effect
const typingEffect = (text, textElement, messageDiv) => {
  const words = text.split(" ");
  let i = 0;

  const interval = setInterval(() => {
    textElement.innerText += (i === 0 ? "" : " ") + words[i++];
    chat.scrollTo(0, chat.scrollHeight);

    if (i === words.length) {
      clearInterval(interval);
      apiResponse = false;
      messageDiv.querySelector(".icon").classList.remove("hide");

      textElement.innerHTML = formatAIResponse(textElement.innerText);

      localStorage.setItem("savedchats", chat.innerHTML);
      localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
    }
  }, 40);
};

// Generate response
const generateResponse = async (messageDiv) => {
  const textElement = messageDiv.querySelector(".text");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
          ...chatHistory
        ]
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);

let apiText = data.candidates[0].content.parts[0].text;

// Satır satır filtrele
apiText = apiText
  .split("\n")
  .filter(line => !/You exceeded your current quota/i.test(line))
  .join("\n");

// Retry mesajını Türkçe’ye çevir
apiText = apiText.replace(/Please retry in ([\d.]+)s/i, (match, seconds) => {
  return `Lütfen ${parseFloat(seconds).toFixed(1)} saniye sonra tekrar deneyin.`;
}).trim();

    chatHistory.push({
      role: "model",
      parts: [{ text: apiText }]
    });

    typingEffect(apiText, textElement, messageDiv);

  } catch (err) {
    apiResponse = false;
    textElement.innerText = err.message;
    messageDiv.classList.add("error");
  } finally {
    messageDiv.classList.remove("loading");
    const loader = messageDiv.querySelector(".loading-indicator");
    if (loader) loader.remove();
  }
};

// Loading animation
const loadingAnimation = () => {
  const tag = `
    <div class="message-content">
      <img class="avatar" src="images/mahmudium.png">
      <p class="text"></p>
      <div class="loading-indicator">
        <div class="loading-bar"></div>
        <div class="loading-bar"></div>
        <div class="loading-bar"></div>
      </div>
    </div>
    <span class="icon material-symbols-rounded hide">content_copy</span>
  `;

  const messageDiv = createMessage(tag, "incoming", "loading");
  chat.appendChild(messageDiv);
  chat.scrollTo(0, chat.scrollHeight);
  generateResponse(messageDiv);
};

// Copy
const copyMessage = (btn) => {
  const text = btn.parentElement.querySelector(".text").innerText;
  navigator.clipboard.writeText(text);
  btn.innerText = "done";
  setTimeout(() => (btn.innerText = "content_copy"), 1000);
};

// Send message
const sendMessage = () => {
  const input = typingForm.querySelector(".typing-input");
  const userMessage = input.value.trim();
  if (!userMessage || apiResponse) return;

  apiResponse = true;

  chatHistory.push({
    role: "user",
    parts: [{ text: userMessage }]
  });

  const tag = `
    <div class="message-content">
      <img class="avatar" src="images/user.jpg">
      <p class="text">${userMessage}</p>
    </div>
  `;

  const messageDiv = createMessage(tag, "outgoing");
  chat.appendChild(messageDiv);

  input.value = "";
  chat.scrollTo(0, chat.scrollHeight);
  setTimeout(loadingAnimation, 400);
};

// Delete
deleteChat.addEventListener("click", () => {
  if (confirm("Sohbet silinsin mi?")) {
    localStorage.removeItem("savedchats");
    localStorage.removeItem("chatHistory");
    chatHistory = [];
    chat.innerHTML = "";
  }
});

typingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage();
});

suggestions.forEach((s) => {
  s.addEventListener("click", () => {
    typingForm.querySelector(".typing-input").value =
      s.querySelector(".text").innerText;
    sendMessage();
  });
});

loadData();