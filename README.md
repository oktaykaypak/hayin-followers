# 📷 Hayın Takipçiler

> Instagram'da takip ettiğiniz kullanıcıları listeler ve seçtiğiniz kullanıcıları otomatik olarak unfollow eder.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![No Dependencies](https://img.shields.io/badge/Dependencies-None-green.svg)]()

**Hayın Takipçiler**, Instagram'da takip ettiğiniz kullanıcıları analiz etmenize ve yönetmenize yardımcı olan, tamamen açık kaynaklı bir tarayıcı uygulamasıdır. Native JavaScript ile yazılmıştır, herhangi bir framework bağımlılığı yoktur.

> 📦 **Kaynak**: Bu proje, [InstagramUnfollowers](https://github.com/davidarroyo1234/InstagramUnfollowers) projesinden esinlenilerek oluşturulmuştur. Orijinal proje TypeScript ve React kullanırken, bu versiyon tamamen **Vanilla JavaScript** ile yeniden yazılmıştır ve herhangi bir build tool veya framework bağımlılığı gerektirmez.

## ⚠️ ÖNEMLİ UYARILAR

- **Instagram ToS İhlali**: Bu uygulama Instagram'ın Kullanım Şartlarını ihlal edebilir
- **Hesap Askıya Alınma Riski**: Otomatik işlemler hesabınızın askıya alınmasına neden olabilir
- **Kendi Riskinizle Kullanın**: Bu uygulamayı kullanmak tamamen sizin sorumluluğunuzdadır
- **Rate Limiting**: Uygulama rate limiting'i önlemek için gecikmeler kullanır, ancak garanti edilemez

## 📋 Özellikler

- ✅ Takip ettiğiniz tüm kullanıcıları listeleme
- ✅ Filtreleme (Non-Followers, Followers, Verified, Private, vb.)
- ✅ Arama özelliği
- ✅ Beyaz liste (whitelist) yönetimi
- ✅ Sayfalama
- ✅ Otomatik unfollow (yapılandırılabilir gecikmelerle)
- ✅ İlerleme takibi
- ✅ localStorage ile veri saklama

## ⚡ Hızlı Başlangıç

1. **Instagram'a giriş yapın**: https://www.instagram.com
2. **Developer Tools'u açın**: `F12` veya `Cmd+Option+I`
3. **Console sekmesine gidin**
4. **Kodu kopyalayın**: [`instagram-unfollowers.js`](instagram-unfollowers.js) dosyasının tüm içeriğini kopyalayın
5. **Yapıştırın ve Enter'a basın**
6. **"RUN" butonuna tıklayın** ve taramayı başlatın

> 💡 **İpucu**: Kodu bir kez yükledikten sonra, sayfayı yenilemeden kullanabilirsiniz.

## 🚀 Kurulum ve Kullanım

### Yöntem 1: Browser Console (En Kolay) ⭐ Önerilen

1. Instagram'a giriş yapın: https://www.instagram.com
2. Tarayıcınızın Developer Tools'unu açın (F12 veya Cmd+Option+I)
3. Console sekmesine gidin
4. [`instagram-unfollowers.js`](instagram-unfollowers.js) dosyasının içeriğini kopyalayıp yapıştırın
5. Enter'a basın

### Yöntem 2: Bookmarklet

1. Yeni bir bookmark oluşturun
2. URL kısmına şunu yapıştırın:
```javascript
javascript:(function(){var s=document.createElement('script');s.src='https://your-domain.com/instagram-unfollowers.js';document.body.appendChild(s);})();
```
3. Instagram'da bookmark'a tıklayın

### Yöntem 3: Browser Extension

1. Chrome/Edge için:
   - `chrome://extensions/` adresine gidin
   - "Developer mode"u açın
   - "Load unpacked" ile klasörü seçin
   - Manifest.json ve script dosyasını ekleyin

2. Firefox için:
   - `about:debugging` adresine gidin
   - "This Firefox" sekmesine gidin
   - "Load Temporary Add-on" ile dosyayı seçin

## 📖 Kullanım Kılavuzu

### 1. Taramayı Başlatma

- Uygulama açıldığında "RUN" butonuna tıklayın
- Uygulama takip ettiğiniz tüm kullanıcıları taramaya başlar
- İlerleme çubuğu üstte görünür

### 2. Filtreleme

Sol sidebar'dan filtreleri kullanabilirsiniz:
- **Non-Followers**: Sizi takip etmeyenler
- **Followers**: Sizi takip edenler
- **Verified**: Doğrulanmış hesaplar
- **Private**: Özel hesaplar
- **Without Profile Picture**: Profil fotoğrafı olmayanlar

### 3. Arama

Üstteki arama çubuğuna kullanıcı adı veya isim yazarak arama yapabilirsiniz.

### 4. Beyaz Liste (Whitelist)

- Bir kullanıcının profil fotoğrafına tıklayarak beyaz listeye ekleyebilir/çıkarabilirsiniz
- Beyaz listedeki kullanıcılar unfollow edilmez
- "Whitelisted" tab'ından beyaz listedeki kullanıcıları görebilirsiniz

### 5. Kullanıcı Seçme

- Her kullanıcının yanındaki checkbox'ı işaretleyerek seçebilirsiniz
- Sayfa başına veya tümünü seçmek için sidebar'daki kontrolleri kullanın

### 6. Unfollow İşlemi

- Seçili kullanıcıları unfollow etmek için "UNFOLLOW" butonuna tıklayın
- Onay mesajını kabul edin
- İşlem otomatik olarak başlar
- Her 5 unfollow'ta bir 5 dakika bekler (rate limiting önlemi)

### 7. Listeyi Kopyalama

- "Listeyi Kopyala" butonuna tıklayarak kullanıcı adlarını panoya kopyalayabilirsiniz

## ⚙️ Yapılandırma

Varsayılan zamanlama ayarları `CONSTANTS.DEFAULT_TIMINGS` objesinde tanımlıdır:

```javascript
DEFAULT_TIMINGS: {
    timeBetweenSearchCycles: 1000,        // 1 saniye
    timeToWaitAfterFiveSearchCycles: 10000, // 10 saniye
    timeBetweenUnfollows: 4000,           // 4 saniye
    timeToWaitAfterFiveUnfollows: 300000  // 5 dakika
}
```

Bu değerleri kod içinde değiştirebilirsiniz.

## 🔒 Güvenlik ve Gizlilik

> 📄 **Detaylı Güvenlik Raporları**: Bu uygulamanın güvenlik analizi için [Güvenlik Raporları](docs/) klasörüne bakabilirsiniz:
> - [🔍 Güvenlik Analiz Raporu](docs/SECURITY_ANALYSIS_REPORT.md) - Kapsamlı güvenlik analizi
> - [📊 Erişilen Bilgiler (Türkçe)](docs/ERİŞİLEN_BİLGİLER_TR.md) - Hangi bilgilere erişildiği detaylı açıklama
> - [📋 Analiz Özeti (JSON)](docs/analysis_summary.json) - Makine okunabilir özet
> - [💻 Beautified Kod](docs/BEAUTIFIED_KEY_SECTIONS.js) - Analiz için beautified kod bölümleri

### 🛡️ Güvenlik Taahhüdü

**ÖNEMLİ**: Bu uygulama kullanıcıların güvenliğini tehlikeye atacak hiçbir işlem yapmaz:

- ✅ **Veri Sızıntısı Yok**: Hiçbir veri üçüncü parti sunuculara gönderilmez
- ✅ **Şifre Erişimi Yok**: Şifrelerinize veya hassas bilgilerinize erişilmez
- ✅ **Kötü Amaçlı Kod Yok**: Zararlı yazılım, virüs veya trojan içermez
- ✅ **Takip/İzleme Yok**: Kullanıcı davranışları takip edilmez veya analiz edilmez
- ✅ **Açık Kaynak**: Tüm kod görüntülenebilir ve incelenebilir
- ✅ **Yerel İşlem**: Tüm işlemler tarayıcınızda yerel olarak gerçekleşir
- ✅ **Sadece Instagram API**: Tüm ağ istekleri sadece Instagram'ın resmi API'lerine gider

**Kod İncelemesi**: Bu uygulamanın kaynak kodu tamamen açıktır. İstediğiniz zaman kodu inceleyerek ne yaptığını görebilirsiniz. Kod içinde gizli bir şey yoktur.

### Erişilen Veriler:
- Instagram oturum çerezleri (`ds_user_id`, `csrftoken`) - Sadece Instagram API istekleri için kullanılır
- Takip listeniz - Sadece uygulama içinde gösterilir ve localStorage'da saklanır
- localStorage'da beyaz liste verileri - Sadece sizin tercihlerinizi hatırlamak için

### Veri Gönderimi:
- ✅ Tüm veriler sadece Instagram API'lerine gidiyor
- ✅ Üçüncü parti sunuculara veri gönderilmiyor
- ✅ Analitik/takip servisleri yok
- ✅ Reklam ağlarına veri gönderilmiyor
- ✅ Veri toplama/takip servisleri yok

### Veri Saklama:
- ✅ Veriler sadece tarayıcınızın localStorage'ında saklanır
- ✅ Veriler sadece sizin cihazınızda kalır
- ✅ İstediğiniz zaman localStorage'ı temizleyebilirsiniz
- ✅ Sunucuya hiçbir veri gönderilmez

### Öneriler:
- Scripti sadece güvendiğiniz kaynaktan kullanın
- Kullanmadığınızda localStorage'ı temizleyin
- İşlem bittikten sonra Instagram'dan çıkış yapın (isteğe bağlı)
- Kodu inceleyerek ne yaptığını kontrol edin

## 🐛 Sorun Giderme

### "ds_user_id cookie bulunamadı" Hatası
- Instagram'a giriş yaptığınızdan emin olun
- Sayfayı yenileyin
- Çerezlerin engellenmediğinden emin olun

### "CSRF token bulunamadı" Hatası
- Sayfayı yenileyin
- Instagram'da aktif bir oturumunuz olduğundan emin olun

### Tarama Durduruldu
- Tarayıcı konsolunu kontrol edin
- Ağ bağlantınızı kontrol edin
- Instagram'ın rate limiting uygulayıp uygulamadığını kontrol edin

### Unfollow İşlemi Başarısız
- CSRF token'ın geçerli olduğundan emin olun
- Rate limiting nedeniyle beklemek gerekebilir
- Instagram'ın geçici olarak işlemleri engellemiş olabilir

## 📁 Proje Yapısı

```
.
├── instagram-unfollowers.js    # Ana uygulama dosyası
├── README.md                    # Bu dosya
├── LICENSE                      # MIT Lisansı
├── .gitignore                  # Git ignore dosyası
└── docs/                       # Dokümantasyon ve raporlar
    ├── SECURITY_ANALYSIS_REPORT.md    # Güvenlik analiz raporu
    ├── ERİŞİLEN_BİLGİLER_TR.md        # Erişilen bilgiler (TR)
    ├── analysis_summary.json          # Analiz özeti (JSON)
    └── BEAUTIFIED_KEY_SECTIONS.js     # Beautified kod bölümleri
```

## 📝 Teknik Detaylar

### Kullanılan Teknolojiler:
- Native JavaScript (ES6+)
- Fetch API
- localStorage API
- DOM API

### Mimari:
- Class-based state management
- Component-based UI rendering
- Event-driven architecture

### API Endpoints:
- GraphQL Query: `https://www.instagram.com/graphql/query/`
- Unfollow: `https://www.instagram.com/web/friendships/{userId}/unfollow/`

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.

## 🤝 Katkıda Bulunma

Katkıda bulunmak istiyorsanız, lütfen [CONTRIBUTING.md](CONTRIBUTING.md) dosyasını okuyun.

- 🐛 [Bug bildir](https://github.com/YOUR_USERNAME/hayin-takipciler/issues)
- 💡 [Özellik öner](https://github.com/YOUR_USERNAME/hayin-takipciler/issues)
- 🔧 [Pull Request gönder](https://github.com/YOUR_USERNAME/hayin-takipciler/pulls)

## 🙏 Teşekkürler ve Kaynaklar

Bu proje, [davidarroyo1234/InstagramUnfollowers](https://github.com/davidarroyo1234/InstagramUnfollowers) projesinden ilham alınarak oluşturulmuştur. Orijinal projeye ve katkıda bulunanlara teşekkürler!

**Farklar:**
- ✅ **Vanilla JavaScript**: React/TypeScript bağımlılığı kaldırıldı
- ✅ **Build Tool Yok**: Webpack, npm veya başka bir build tool gerektirmez
- ✅ **Tek Dosya**: Tüm kod tek bir JavaScript dosyasında
- ✅ **Anında Kullanım**: Kopyala-yapıştır ile hemen kullanılabilir
- ✅ **Daha Hafif**: Framework overhead'i yok

## ⚖️ Yasal Uyarı

Bu uygulama Instagram'ın resmi bir uygulaması değildir. Instagram'ın Kullanım Şartlarını ihlal edebilir. Kullanımından doğacak sorumluluk kullanıcıya aittir.

## 📚 İlgili Dokümantasyon

- [📖 Detaylı Güvenlik Raporları](docs/)
- [📝 Değişiklik Geçmişi](CHANGELOG.md)
- [🤝 Katkıda Bulunma Rehberi](CONTRIBUTING.md)
- [⚖️ Lisans](LICENSE)

---

**Not**: Bu uygulama sürekli güncellenmektedir. Instagram API değişiklikleri nedeniyle çalışmayabilir.

**⭐ Beğendiyseniz yıldız vermeyi unutmayın!**

