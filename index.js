const fs = require('fs');
const cron = require('node-cron');

async function createMarket() {
    try {
        // 1. Binance'den anlık BTC fiyatını çek
        const priceResponse = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT");
        const priceData = await priceResponse.json();
        const btcPrice = parseFloat(priceData.price);
        const formattedPrice = `$${btcPrice.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
        
        console.log(`\n[${new Date().toLocaleTimeString()}] Anlık BTC Fiyatı: ${formattedPrice}`);
        
        // 2. Hedef saati bir sonraki çeyrek saate ayarla (00, 15, 30, 45)
        const now = new Date();
        const nextQuarter = new Date(now);
        
        // Dakikayı bir sonraki 15'lik dilime yuvarla
        const minutes = now.getUTCMinutes();
        const addedMinutes = 15 - (minutes % 15);
        nextQuarter.setUTCMinutes(minutes + addedMinutes, 0, 0);
        
        const hours = String(nextQuarter.getUTCHours()).padStart(2, '0');
        const mins = String(nextQuarter.getUTCMinutes()).padStart(2, '0');
        const timeString = `${hours}:${mins}`;
        
        const day = nextQuarter.getUTCDate();
        const monthNames = ["January", "February", "March", "April", "May", "June",
                           "July", "August", "September", "October", "November", "December"];
        const month = monthNames[nextQuarter.getUTCMonth()];
        const year = nextQuarter.getUTCFullYear();
        const dateString = `${day} ${month} ${year}`;
        
        console.log(`Hedef Saat: ${timeString} UTC (${dateString})`);
        
        // 3. body.json'u oku ve verileri güncelle
        let bodyData = JSON.parse(fs.readFileSync('./body.json', 'utf8'));
        
        // Tarihi ve saati güncelle
        bodyData.title = bodyData.title
            .replace(/\d{2}:\d{2}/g, timeString)
            .replace(/\d{1,2} \w+ \d{4}/g, dateString)
            .replace(/\$[\d,]+/g, formattedPrice);
            
        bodyData.description = bodyData.description
            .replace(/\d{2}:\d{2}/g, timeString)
            .replace(/\d{1,2} \w+ \d{4}/g, dateString)
            .replace(/\$91,000/g, formattedPrice);
        
        if (bodyData.markets && bodyData.markets.length > 0) {
            bodyData.markets[0].title = bodyData.markets[0].title
                .replace(/\d{2}:\d{2}/g, timeString)
                .replace(/\d{1,2} \w+ \d{4}/g, dateString)
                .replace(/\$91,000/g, formattedPrice);
                
            bodyData.markets[0].description = bodyData.markets[0].description
                .replace(/\d{2}:\d{2}/g, timeString)
                .replace(/\d{1,2} \w+ \d{4}/g, dateString)
                .replace(/\$91,000/g, formattedPrice);
            
            if (bodyData.markets[0].rules) {
                bodyData.markets[0].rules = bodyData.markets[0].rules.map(rule => 
                    rule.replace(/\d{2}:\d{2}/g, timeString)
                        .replace(/\d{1,2} \w+ \d{4}/g, dateString)
                        .replace(/\$91,000/g, formattedPrice)
                );
            }
        }
        
        console.log(`Yeni piyasa oluşturuluyor: ${formattedPrice} hedefli, ${timeString} UTC için`);
        
        // 4. Worm API'ye gönder
        const response = await fetch("https://api.worm.wtf/api/market/group/", {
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
        
        const result = await response.json();
        console.log('Worm API Yanıtı:', result);
        console.log('✓ Piyasa başarıyla oluşturuldu!\n');
        
    } catch (error) {
        console.error(`[${new Date().toLocaleTimeString()}] Bot hatası:`, error.message);
    }
}

// BOT ZAMANLAYICI: Her çeyrek saatte tam dakikasında çalışır (00, 15, 30, 45)
cron.schedule('0,15,30,45 * * * *', () => {
    console.log(`\n⏰ Zamanlanmış görev tetiklendi: ${new Date().toLocaleTimeString()}`);
    createMarket();
});

console.log('🤖 Bot aktif: Piyasalar her çeyrek saatte (00, 15, 30, 45) otomatik açılacak.');
console.log('⏰ Bir sonraki çalışma: En yakın çeyrek saat (00, 15, 30, 45)');
console.log('Durdurmak için Ctrl+C tuşlarına basın.\n');