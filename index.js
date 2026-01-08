const fs = require('fs');

// Binance'den BTC fiyatını çek
fetch("https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT")
  .then(response => response.json())
  .then(priceData => {
    const btcPrice = parseFloat(priceData.price);
    const formattedPrice = `$${btcPrice.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
    
    console.log(`Anlık BTC Fiyatı: ${formattedPrice}`);
    
    // Anlık UTC saatini al ve 15 dakika ekle
    const now = new Date();
    const futureTime = new Date(now.getTime() + 15 * 60 * 1000);
    const hours = String(futureTime.getUTCHours()).padStart(2, '0');
    const minutes = String(futureTime.getUTCMinutes()).padStart(2, '0');
    const timeString = `${hours}:${minutes}`;
    
    console.log(`Hedef Saat (15 dk sonra): ${timeString} UTC`);
    
    // body.json'u oku
    let bodyData = JSON.parse(fs.readFileSync('./body.json', 'utf8'));
    
    // Title ve description'daki saat ve fiyatı güncelle
    bodyData.title = bodyData.title.replace(/\d{2}:\d{2}/g, timeString).replace(/\$[\d,]+/g, formattedPrice);
    bodyData.description = bodyData.description.replace(/\d{2}:\d{2}/g, timeString).replace(/\$91,000/g, formattedPrice);
    
    if (bodyData.markets && bodyData.markets.length > 0) {
      bodyData.markets[0].title = bodyData.markets[0].title.replace(/\d{2}:\d{2}/g, timeString).replace(/\$91,000/g, formattedPrice);
      bodyData.markets[0].description = bodyData.markets[0].description.replace(/\d{2}:\d{2}/g, timeString).replace(/\$91,000/g, formattedPrice);
      
      if (bodyData.markets[0].rules) {
        bodyData.markets[0].rules = bodyData.markets[0].rules.map(rule => 
          rule.replace(/\d{2}:\d{2}/g, timeString).replace(/\$91,000/g, formattedPrice)
        );
      }
    }
    
    // Worm API'ye gönder
    return fetch("https://api.worm.wtf/api/market/group/", {
      "headers": {
        "accept": "application/json, text/plain, */*",
        "accept-language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7",
        "authorization": "Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY4NDY3NjE3LCJpYXQiOjE3Njc4NjI4MTcsImp0aSI6ImI3MmM4MzhiODk2NTQ5ZDRhNGIxNThkOGI5MDI0MDg0IiwidXNlcl9pZCI6MTMwMTB9.ef5cHfTpXllRE8GmGOWQlNNzhOzaEm8uLmT-7ahSaaasrXRWHd7nQkbR22xMuMLJ21m2odmtxG8rmHlBghL0K6TcDZ9UGYcTIURw9F-W-JiaypYcDgb07tBQDj-gIzDMevUVrfOuJo7lCWlVahH-W6veoaqzlqh2l_k-mzuJjtX7J0A4mt7fyIOPaJdqp5Gfjg2X6tMYRjN_-E-vBMY41Vo-QbOOqM7NIfkyCFBBrlNqdDE3Hdi2fnbscG7NpiO0RTi9tBaekpF8T9_QgYLoj8Pd8JXjIZk5P_x_gq2ORFktHP1RdbeXfUq5gbtWLhgWupPIy0-chFtrBl1VVVsQ3Q",
        "content-type": "application/json",
        "priority": "u=1, i",
        "sec-ch-ua": "\"Google Chrome\";v=\"143\", \"Chromium\";v=\"143\", \"Not A(Brand\";v=\"24\"",
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": "\"Windows\"",
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "same-site",
        "Referer": "https://www.worm.wtf/"
      },
      "method": "POST",
      "body": JSON.stringify(bodyData)
    });
  })
  .then(response => response.json())
  .then(data => {
    console.log('Worm API Yanıtı:', data);
  })
  .catch(error => console.error('Hata:', error));


  