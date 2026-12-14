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
1. Önce her bir kartın (düz veya ters gelmesine dikkat ederek) bu sorudaki anlamını kısaca açıkla.
2. Ardından tüm kartları bir bütün olarak birleştirip soruya net, yol gösterici ve derin bir genel yorum yap.
Akıcı, anlaşılır ve sıcak bir dil kullan.`;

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
