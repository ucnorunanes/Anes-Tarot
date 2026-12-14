export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API anahtarı sunucuda tanımlı değil.' });
  }

  try {
    const { question, cards } = req.body;
    const cardList = cards
      .map((c, i) => `${i + 1}. Kart: ${c.name} (${c.reversed ? 'Ters' : 'Düz'})`)
      .join('\n');

    const prompt = `Sen deneyimli, içgörülü ve samimi bir Tarot yorumcususun.
Kullanıcının sorusu: "${question}"

Çekilen kartlar:
${cardList}

Lütfen bu açılımı Türkçe olarak yorumla:
1. Her bir kart için (düz veya ters gelmesine dikkat ederek) o kartın bu sorudaki anlamını ve enerjisini kısaca açıkla. Başlık olarak doğrudan "1. Kart: Kart Adı (Düz/Ters)" şeklinde yaz.
2. Ardından tüm kartları bir bütün olarak birleştirip "Genel Yorum: Önümüzdeki Dönem Sana Ne Fısıldıyor?" başlığı altında soruya net, yol gösterici ve derin bir yorum yap.
NOT: Yanıtında kesinlikle #, ##, ###, veya yıldız işaretleri (**, *) kullanma. Doğrudan temiz metin halinde yaz. Önemli vurguları cümle akışıyla doğal yap.`;


    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Yapay zeka yanıt veremedi.' });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Yorum oluşturulamadı.';
    return res.status(200).json({ interpretation: text });
  } catch (error) {
    return res.status(500).json({ error: 'Sunucu hatası: ' + error.message });
  }
}
