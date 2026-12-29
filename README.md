# Ramazan Asistanı 👋

Bu proje, [`create-expo-app`](https://www.npmjs.com/package/create-expo-app) ile oluşturulmuş bir [Expo](https://expo.dev) projesidir. Modern teknolojiler kullanılarak geliştirilmiş, kapsamlı bir Ramazan ve ibadet takip uygulamasıdır.

## 📸 Ekran Görüntüleri

<div style="display: flex; flex-direction: row; overflow-x: auto; gap: 10px;">
  <img src="./assets/screenshots/onboarding-1.png" alt="Karşılama" height="400" />
  <img src="./assets/screenshots/onboarding-2.png" alt="AI Asistanı" height="400" />
  <img src="./assets/screenshots/onboarding-3.png" alt="Organizasyon" height="400" />
  <img src="./assets/screenshots/dashboard.png" alt="Dashboard" height="400" />
</div>

## 🚀 Özellikler

- **Namaz Vakitleri**: `adhan` kütüphanesi ile hassas namaz vakti hesaplamaları.
- **Konum Bazlı Hizmetler**: Bulunduğunuz konuma göre özelleştirilmiş veriler.
- **Bildirimler**: İftar ve sahur vakti hatırlatmaları.
- **Veri Depolama** — Profil, konum, tercihler, favoriler, zikir sayacı ve manevi rehber kayıtları cihazda saklanır. Profil ekranından bu kayıtları silebilirsiniz.
- **Modern Arayüz**: `nativewind` (Tailwind CSS) ile şık ve kullanıcı dostu tasarım.
- **Harita Entegrasyonu**: Cami ve kıble bulma özellikleri için harita desteği.
- **Durum Yönetimi**: `zustand` ile performanslı state yönetimi.

## 🛠 Kullanılan Teknolojiler

- **Core**: React Native, Expo, TypeScript
- **Styling**: NativeWind (Tailwind CSS)
- **State Management**: Zustand
- **Yerel depolama** — SQLite ve AsyncStorage
- **Navigation**: Expo Router (Dosya tabanlı yönlendirme)

## 🏁 Başlangıç

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin.

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Uygulamayı Başlatın

```bash
npx expo start
```

Komut çalıştıktan sonra terminal çıktısında şu seçenekleri göreceksiniz:

- [Development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), hızlı denemeler için sandbox ortamı.

## 📱 Geliştirme

Geliştirmeye başlamak için **app** dizinindeki dosyaları düzenleyebilirsiniz. Bu proje [dosya tabanlı yönlendirme (file-based routing)](https://docs.expo.dev/router/introduction) kullanmaktadır.

### Testleri çalıştırma

```bash
npx playwright install chromium
npm run typecheck
npm run lint
npm test
npm run test:e2e
```

E2E komutu web çıktısını oluşturur ve Playwright senaryolarını Chromium'da çalıştırır. Senaryolar İstanbul saat dilimini ve kontrollü tarihleri kullanır. Testler harici içerik isteklerini engeller ve Firebase'e istek gönderilirse hata verir.

## ♻️ Projeyi Sıfırlama

Hazır olduğunuzda, örnek kodları temizleyip sıfırdan başlamak için:

```bash
npm run reset-project
```

Bu komut, başlangıç kodlarını **app-example** dizinine taşıyacak ve geliştirme yapmanız için boş bir **app** dizini oluşturacaktır.

## 📚 Daha Fazla Bilgi

Expo ile geliştirme hakkında daha fazla bilgi için:

- [Expo dokümantasyonu](https://docs.expo.dev/): Temel bilgileri öğrenin veya ileri düzey konulara göz atın.
- [Expo Tutorial](https://docs.expo.dev/tutorial/introduction/): Android, iOS ve web üzerinde çalışan bir proje oluşturmak için adım adım rehberi takip edin.

## 🤝 Topluluk

- [Github'da Expo](https://github.com/expo/expo): Açık kaynak platformumuzu inceleyin ve katkıda bulunun.
- [Discord Topluluğu](https://chat.expo.dev): Diğer geliştiricilerle sohbet edin ve sorularınızı sorun.
