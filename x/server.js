const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Tüm dosyaları ve alt klasörleri sun
app.use(express.static(path.join('C:/addon/mahmudium/x')));

// İstersen ana sayfa olarak mynewtab.html
app.get('/', (req, res) => {
  res.sendFile(path.join('C:/addon/mahmudium/x/mynewtab.html'));
});

app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} açık`);
});