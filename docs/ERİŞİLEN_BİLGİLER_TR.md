# Scriptin Eriştiği Bilgilerin Detaylı Listesi

## 🔐 YÜKSEK RİSKLİ BİLGİLER (Hassas Veriler)

### 1. Instagram Oturum Çerezleri (Cookies)
**Erişilen Çerezler:**
- ✅ **`ds_user_id`** - Instagram kullanıcı ID'niz
  - **Kullanım Amacı**: Instagram GraphQL API'sine kimlik doğrulama için gönderiliyor
  - **Risk Seviyesi**: 🔴 **YÜKSEK** - Hesabınızı temsil eden benzersiz kimlik
  
- ✅ **`csrftoken`** - Instagram CSRF koruma token'ı
  - **Kullanım Amacı**: Unfollow işlemleri için güvenlik token'ı olarak kullanılıyor
  - **Risk Seviyesi**: 🔴 **YÜKSEK** - Hesabınızda işlem yapmak için gerekli güvenlik anahtarı

**Nasıl Erişiyor:**
```javascript
// Script bu fonksiyonla cookie'lerinizi okuyor:
function getCookie(cookieName) {
    var cookieString = "; " + document.cookie;
    var cookieParts = cookieString.split("; " + cookieName + "=");
    return cookieParts.pop().split(";").shift();
}
```

---

## 📊 ORTA RİSKLİ BİLGİLER

### 2. Instagram Takip Listesi Verileri
**Erişilen Bilgiler:**
- ✅ **Takip ettiğiniz tüm kullanıcıların listesi**
  - Kullanıcı ID'leri
  - Kullanıcı adları (username)
  - Tam isimler (full_name)
  - Profil fotoğrafı URL'leri
  - Doğrulanmış hesap durumu (is_verified)
  - Özel hesap durumu (is_private)
  - Sizi takip edip etmediği bilgisi (follows_viewer)

**Nasıl Erişiyor:**
- Instagram GraphQL API'sine otomatik istekler göndererek tüm takip listenizi çekiyor
- Her sayfada 24 kullanıcı getiriyor, tüm listeyi alana kadar devam ediyor

**Nerede Saklanıyor:**
- Tarayıcı belleğinde (RAM) - sayfa kapatılınca silinir
- localStorage'a whitelist (beyaz liste) olarak kaydediliyor

### 3. localStorage Verileri
**Erişilen/Saklanan Veriler:**
- ✅ **Whitelisted Results** (Beyaz Listeye Eklenen Kullanıcılar)
  - **Key**: `"iu_whitelisted-results"`
  - **İçerik**: JSON formatında kullanıcı nesneleri dizisi
  - **Amaç**: Hangi kullanıcıları unfollow etmeyeceğinizi hatırlamak için

**Örnek Veri Yapısı:**
```json
[
  {
    "id": "123456789",
    "username": "ornek_kullanici",
    "full_name": "Örnek Kullanıcı",
    "profile_pic_url": "https://...",
    "is_verified": false,
    "is_private": true,
    "follows_viewer": true
  }
]
```

---

## 📋 DÜŞÜK RİSKLİ BİLGİLER

### 4. Clipboard (Pano) Erişimi
**Erişilen Bilgiler:**
- ✅ **Kullanıcı adları listesi** (sadece "Copy List" butonuna tıkladığınızda)
  - Alfabetik sıralanmış kullanıcı adları
  - Her satırda bir kullanıcı adı

**Nasıl Kullanılıyor:**
```javascript
// Sadece siz "Copy List" butonuna tıkladığınızda çalışıyor
navigator.clipboard.writeText(userListText);
```

### 5. Sayfa İçeriği
**Erişilen Bilgiler:**
- ✅ **`document.body.innerHTML`** - Instagram sayfasının tüm içeriği
  - Script çalıştığında sayfanın içeriğini tamamen temizliyor
  - Kendi arayüzünü gösteriyor

**Risk:** Sayfa bozulursa Instagram'ı kullanamayabilirsiniz

### 6. Kullanıcı Girdileri
**Erişilen Bilgiler:**
- ✅ **Arama çubuğuna yazdığınız metin**
- ✅ **Filtre checkbox'larındaki seçimleriniz**
  - Non-Followers göster/gizle
  - Followers göster/gizle
  - Verified göster/gizle
  - Private göster/gizle
  - Profil fotoğrafı olmayanları göster/gizle

---

## 🚫 ERİŞMEDİĞİ BİLGİLER (İyi Haberler)

### ✅ Scriptin Erişmediği Bilgiler:
- ❌ **Şifreniz** - Hiçbir şekilde erişmiyor
- ❌ **E-posta adresiniz** - Erişmiyor
- ❌ **Telefon numaranız** - Erişmiyor
- ❌ **Kişisel mesajlarınız** - Erişmiyor
- ❌ **Gönderileriniz** - Erişmiyor
- ❌ **Hikayeleriniz** - Erişmiyor
- ❌ **Tarayıcı geçmişi** - Erişmiyor
- ❌ **Diğer web sitelerindeki verileriniz** - Erişmiyor
- ❌ **Cihaz bilgileriniz** (fingerprinting) - Erişmiyor
- ❌ **Konum bilgileriniz** - Erişmiyor

---

## 📤 VERİLERİN NEREYE GİTTİĞİ

### ✅ Güvenli Yönler:
1. **Instagram API'leri** - Tüm veriler sadece Instagram'a gidiyor
   - GraphQL endpoint: `https://www.instagram.com/graphql/query/`
   - Unfollow endpoint: `https://www.instagram.com/web/friendships/{userId}/unfollow/`

### ❌ Veri Sızıntısı Yok:
- ✅ **Üçüncü parti sunuculara veri gönderilmiyor**
- ✅ **Analitik/takip servislerine veri gönderilmiyor**
- ✅ **Google Analytics, Facebook Pixel yok**
- ✅ **Harici API'lere istek yok**

---

## 🔍 DETAYLI VERİ AKIŞI

### Veri Kaynakları (Nereden Alınıyor):

1. **Instagram Çerezleri** → Script tarafından okunuyor
   - `ds_user_id` → Instagram API isteklerinde kullanılıyor
   - `csrftoken` → Unfollow işlemlerinde kullanılıyor

2. **Instagram API Yanıtları** → Script tarafından alınıyor
   - Takip listeniz → Uygulama içinde gösteriliyor
   - Kullanıcı bilgileri → Filtreleme ve gösterim için kullanılıyor

3. **localStorage** → Script tarafından okunuyor/yazılıyor
   - Beyaz liste → Uygulama başlatıldığında yükleniyor
   - Yeni eklemeler → localStorage'a kaydediliyor

4. **Kullanıcı Girdileri** → Sizden alınıyor
   - Arama metni → Filtreleme için
   - Checkbox seçimleri → Görüntüleme ayarları için

### Veri Çıkışları (Nereye Gidiyor):

1. **Instagram GraphQL API** (GET isteği)
   - Gönderilen: Kullanıcı ID'niz, sayfalama bilgisi
   - Alınan: Takip listeniz

2. **Instagram Unfollow Endpoint** (POST isteği)
   - Gönderilen: Unfollow edilecek kullanıcı ID'si, CSRF token
   - Alınan: İşlem başarı/hata durumu

3. **localStorage** (Tarayıcıda)
   - Saklanan: Beyaz listeye eklediğiniz kullanıcılar

4. **Clipboard** (Sistem panosu)
   - Kopyalanan: Kullanıcı adları listesi (sadece siz istediğinizde)

---

## ⚠️ RİSK DEĞERLENDİRMESİ

### 🔴 Yüksek Risk:
- **Oturum çerezleri**: Eğer script kötü niyetli birine geçerse, hesabınızda işlem yapabilir
- **Otomatik unfollow**: Instagram ToS ihlali, hesap askıya alınma riski

### 🟡 Orta Risk:
- **Takip listesi verileri**: Kişisel bilgi sayılabilir
- **localStorage**: Veriler tarayıcıda kalıcı olarak saklanıyor

### 🟢 Düşük Risk:
- **Clipboard erişimi**: Sadece siz istediğinizde
- **Kullanıcı girdileri**: Zaten siz veriyorsunuz

---

## 🛡️ KORUMA ÖNERİLERİ

1. **Scripti sadece güvendiğiniz kaynaktan kullanın**
2. **Kullanmadığınızda localStorage'ı temizleyin:**
   ```javascript
   localStorage.removeItem("iu_whitelisted-results");
   ```
3. **Instagram'dan çıkış yapın** scripti kullanmadan önce (güvenlik için)
4. **Hesap askıya alınma riskini** unutmayın (Instagram otomasyonu yasak)
5. **Scripti kullandıktan sonra tarayıcı çerezlerini temizleyin** (isteğe bağlı)

---

## 📊 ÖZET TABLO

| Bilgi Türü | Erişim Var mı? | Risk Seviyesi | Nerede Kullanılıyor |
|------------|----------------|--------------|---------------------|
| Instagram Kullanıcı ID | ✅ Evet | 🔴 Yüksek | API kimlik doğrulama |
| CSRF Token | ✅ Evet | 🔴 Yüksek | Unfollow işlemleri |
| Takip Listesi | ✅ Evet | 🟡 Orta | Listeleme ve filtreleme |
| Kullanıcı Profil Bilgileri | ✅ Evet | 🟡 Orta | Görüntüleme |
| localStorage Verileri | ✅ Evet | 🟡 Orta | Beyaz liste saklama |
| Clipboard | ✅ Evet (isteğe bağlı) | 🟢 Düşük | Liste kopyalama |
| Şifre | ❌ Hayır | - | - |
| E-posta | ❌ Hayır | - | - |
| Mesajlar | ❌ Hayır | - | - |
| Üçüncü parti veri gönderimi | ❌ Hayır | - | - |

---

**Sonuç:** Script sadece Instagram hesabınızla ilgili verilere erişiyor ve tüm işlemler Instagram'ın kendi API'lerine gidiyor. Üçüncü parti sunuculara veri gönderilmiyor, ancak oturum çerezlerinize eriştiği için dikkatli kullanılmalı.

