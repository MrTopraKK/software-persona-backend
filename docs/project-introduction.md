# TaskFlow — Görev ve Proje Yönetim API’si

## Amaç

TaskFlow, bir yazılım ekibinin projelerdeki görevleri kaydetmesi, çalışanlara ataması, önceliklendirmesi ve tamamlanma durumlarını takip etmesi için hazırlanmış bir REST API’dir. Proje, Node.js ve Express.js ile backend geliştirme eğitiminin temel kazanımlarını uygulamalı olarak gösterir.

## Senaryo

Bir yazılım şirketi, birden fazla çalışma akışındaki işleri tek yerde izlemek ister. Ekip lideri her görev için başlık ve açıklama girer, proje adını ve sorumlu ekip üyesini belirtir, öncelik ve son tarih belirleyebilir. Ekip görevleri listeler, ayrıntısını görüntüler, sorumluyu veya durumu günceller ve tamamlanan ya da iptal edilen kaydı siler.

## Temel özellikler

- Görev oluşturma, listeleme, detay görüntüleme, güncelleme ve silme (CRUD)
- Görevleri projeye ve sorumlu çalışana bağlama
- `pending`, `in_progress` ve `completed` durum takibi
- `low`, `medium` ve `high` öncelikleri
- Durum, öncelik, proje, sorumlu ve metin arama filtreleri; sıralama ve sayfalama
- Hatalı veya eksik istekler için açıklayıcı `400 Bad Request` yanıtları
- Her istekte zaman damgası, HTTP yöntemi, yol ve sonuç kodunu kaydeden logger middleware’i
- Swagger/OpenAPI ve temel CRUD akışını çalıştıran Postman koleksiyonu
- Demo için aynı Express sunucusunda sunulan görev panosu

## Veri modeli

Görev; UUID, başlık, açıklama, proje adı, sorumlu, öncelik, durum ve zaman damgalarını taşır. Ayrıntılı alan tanımları [`data-model.md`](data-model.md) içindedir.

## Teknolojiler ve kapsam

Node.js, Express.js ve Zod kullanılır. Bu eğitim demosu tek süreçli kullanım için JSON dosyalarına yazar; veritabanı, oturum açma ve rol bazlı erişim içermez. Üretim kullanımına geçerken ilişkisel bir veritabanı ve erişim kontrolleri eklenmelidir.
