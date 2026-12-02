# Kampüs Etkinlik API

Üniversite kampüsündeki seminer, atölye, söyleşi ve yarışma gibi etkinliklerin yönetilmesini sağlayan RESTful API servisi. Node.js, Express, MongoDB (Mongoose), `bcryptjs` ve JSON Web Token (`jsonwebtoken`) kullanılarak geliştirilmiştir.

## Proje Yapısı

```text
kampus-etkinlik/
├── backend/
│   ├── requests/
│   │   ├── Kampus API.json           # Postman test koleksiyonu
│   │   └── run-results.json          # Collection Runner / Newman test çıktısı
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js           # MongoDB bağlantı modülü
│   │   ├── controllers/
│   │   │   ├── auth-controller.js    # Kayıt, giriş ve /me işlemleri
│   │   │   └── event-controller.js   # Etkinlik CRUD ve sahiplik kontrolleri
│   │   ├── data/
│   │   │   └── seed-events.js        # Örnek başlangıç etkinlik verileri
│   │   ├── middleware/
│   │   │   └── auth.js               # Bearer JWT doğrulama ara katmanı
│   │   ├── models/
│   │   │   ├── event-model.js        # Mongoose Event şeması (owner referanslı)
│   │   │   └── user-model.js         # Mongoose User şeması (toJSON gizlemeli)
│   │   ├── routes/
│   │   │   ├── auth-routes.js        # /auth yönlendirmeleri
│   │   │   └── event-routes.js       # /events yönlendirmeleri
│   │   ├── utils/
│   │   │   └── date.js               # GG-AA-YYYY tarih dönüşüm yardımcıları
│   │   ├── app.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── README.md

Kurulum ve Çalıştırma
1. Proje dizinine geçin ve bağımlılıkları yükleyin:
   cd backend
   npm install

2..env.example dosyasını örnek alarak backend/.env dosyasını oluşturun ve ortam değişkenlerini tanımlayın (JWT_SECRET tanımlı değilse sunucu güvenlik gereği başlatılmaz):
    PORT=3000
    MONGODB_URI=mongodb://127.0.0.1:27017/kampus
    JWT_SECRET=uzun-rastgele-gizli-anahtar
    JWT_EXPIRES_IN=1h

3.Örnek verileri veritabanına yükleyin (mevcut kullanıcıları ve etkinlikleri temizler, parolası hash'lenmiş bir örnek kullanıcı oluşturur ve 6 örnek etkinliği bu kullanıcıya bağlar):
     npm run seed

4.Geliştirme sunucusunu başlatın:
     npm run dev

Kimlik Doğrulama ve Yetkilendirme
  Parola Güvenliği: Kullanıcı parolaları bcryptjs ile tuzlanıp hash'lenerek passwordHash alanında saklanır; şema üzerindeki toJSON dönüşümü sayesinde hiçbir API yanıtında dışarı sızdırılmaz.

  JWT Doğrulaması: Korumalı uç noktalara yapılan isteklerde Authorization: Bearer <token> başlığı zorunludur. Token eksik, bozuk, geçersiz imzalı veya süresi dolmuşsa 401 Unauthorized döner.

  Sahiplik (Ownership): Yeni etkinlik oluşturulurken owner alanı istek gövdesinden değil, doğrulanmış token içeriğinden (req.user.id) alınır. Bir etkinliği yalnızca oluşturan kullanıcı güncelleyebilir veya silebilir; farklı bir kullanıcı işlem yapmaya çalışırsa 403 Forbidden döner.

API Sözleşmesi
 Tüm tarih alanları API istek ve yanıtlarında GG-AA-YYYY (ör. 15-10-2026) biçimindedir.

 Hata yanıtları standart olarak { "error": { "message": "..." } } yapısında döner.

 Method   Endpoint   Yetki   Açıklama   Başarılı  HataDurum

 GET	/health	Herkese Açık	Sunucu sağlık ve öğrenci numarası kontrolü	200	-	Çalışıyor
POST	/auth/register	Herkese Açık	Yeni kullanıcı kaydı oluşturur	201	400, 409	Çalışıyor
POST	/auth/login	Herkese Açık	E-posta ve parolayı doğrular, JWT döndürür	200	401	Çalışıyor
GET	/auth/me	Bearer Token	Geçerli token sahibinin profil bilgilerini döndürür	200	401	Çalışıyor
GET	/events	Herkese Açık	Tüm etkinlikleri tarihe göre sıralı listeler	200	-	Çalışıyor
GET	/events?search=&category=	Herkese Açık	Başlıkta arama ve kategoriye göre filtreleme yapar	200	-	Çalışıyor
GET	/events/upcoming	Herkese Açık	Bugün ve sonraki etkinlikleri tarihe göre listeler	200	-	Çalışıyor
GET	/events/:id	Herkese Açık	Belirtilen ID'ye sahip tek etkinliği getirir	200	404	Çalışıyor
POST	/events	Bearer Token	Token sahibi adına yeni etkinlik oluşturur	201	400, 401	Çalışıyor
PATCH	/events/:id	Bearer Token (Sahip)	Kullanıcının kendi etkinliğini kısmi günceller	200	400, 401, 403, 404	Çalışıyor
DELETE	/events/:id	Bearer Token (Sahip)	Kullanıcının kendi etkinliğini siler (gövde dönmez)	204	401, 403, 404	Çalışıyor

Testler
Sunucu çalışırken Postman Collection Runner üzerinden backend/requests/Kampus API.json koleksiyonu ile veya terminalden Newman kullanılarak tüm uç noktalar test edilebilir:
  
    newman run [https://webdersi.vercel.app/test.json](https://webdersi.vercel.app/test.json)


