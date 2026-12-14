# TaskFlow Görev ve Proje Yönetim API’si

Node.js ve Express.js ile hazırlanmış REST API. Ekip görevlerini oluşturur, çalışanlara atar, öncelik ve durumlarını izler; proje adı üzerinden filtreleyebilir.

## Özellikler

- Görev CRUD: oluşturma, listeleme, detay, güncelleme ve silme
- Durum takibi: `pending`, `in_progress`, `completed`
- Öncelikler: `low`, `medium`, `high`
- Sorumlu çalışan ve proje adı atama
- Durum/öncelik/proje/sorumlu filtreleri; metin arama, sıralama ve sayfalama
- Zod ile istek ve sorgu doğrulaması; alan bazında `400` yanıtları
- Tüm isteklerde timestamp, yöntem, yol ve HTTP durum kodu kaydı yapan logger
- Swagger UI, OpenAPI JSON, Postman koleksiyonu ve tarayıcı demo panosu
- Yeniden başlatmalar arasında korunan JSON dosya depolaması

## Kurulum ve çalıştırma

Gereksinimler: Node.js 20+ ve npm.

```bash
npm install
npm run dev
```

Sunucu `http://localhost:3000` üzerinde açılır. Demo panosu `/`, Swagger UI `/api-docs`, OpenAPI JSON `/openapi.json` adresindedir. Üretim benzeri başlatma için `npm start` kullan.

## API uç noktaları

| Yöntem | Yol | Açıklama |
| --- | --- | --- |
| GET | `/health` | Sağlık kontrolü |
| GET | `/api/tasks` | Filtrelenmiş ve sayfalanmış görev listesi |
| POST | `/api/tasks` | Görev oluşturma |
| GET | `/api/tasks/:id` | Görev detayı |
| PATCH | `/api/tasks/:id` | Görev alanlarını güncelleme |
| DELETE | `/api/tasks/:id` | Görevi silme |
| GET | `/api/tasks/reports/summary` | Durum ve öncelik özeti |

### Görev oluşturma

```json
{
  "title": "API entegrasyonunu tamamla",
  "description": "Ödeme servisi için entegrasyonu bitir ve dokümante et.",
  "assignee": "Ada Yılmaz",
  "project": "Ödeme Platformu",
  "priority": "high"
}
```

`title`, `description` ve `assignee` zorunludur. `project` belirtilmezse `Genel`, `priority` belirtilmezse `medium` olur. Yeni görev `pending` durumunda başlar.

### Filtreleme ve sayfalama

`GET /api/tasks?status=pending&priority=high&project=Ödeme%20Platformu&search=API&page=1&limit=10&sort=createdAt&order=desc`

`limit` en fazla 100’dür. `sort`: `createdAt`, `updatedAt`, `priority`, `dueDate`, `title`; `order`: `asc` veya `desc`.

## Postman ile temel test

`docs/postman_collection.json` dosyasını Postman’a içe aktar. Sunucuyu başlatıp `TaskFlow Görev Yönetimi API - Temel CRUD` koleksiyonunu Runner’da sırayla çalıştır. Koleksiyon görev oluşturma, listeleme, detay, güncelleme ve silme adımlarını doğrular. Güncel Newman çalıştırma çıktısı [`docs/postman-run.json`](docs/postman-run.json), özet rapor [`docs/test-results.html`](docs/test-results.html) içindedir.

## Dokümantasyon ve test

- Proje tanıtımı: [`docs/project-introduction.md`](docs/project-introduction.md)
- Veri modeli: [`docs/data-model.md`](docs/data-model.md)
- OpenAPI: `http://localhost:3000/openapi.json`
- Postman koleksiyonu: [`docs/postman_collection.json`](docs/postman_collection.json)
- Test raporu: [`docs/test-results.html`](docs/test-results.html)
- Newman çalıştırma çıktısı: [`docs/postman-run.json`](docs/postman-run.json)

```bash
npm run check
npm test
```

## Veri saklama ve kapsam

Görevler `src/data/tasks.json` içinde saklanır. `TASKS_DATA_FILE` ortam değişkeniyle başka bir JSON dosyası seçebilirsin. Bu eğitim demosu tek süreçli yerel kullanım içindir; kullanıcı doğrulaması, rol tabanlı erişim ve ilişkisel veritabanı içermez. Gerçek ekip verisi veya üretim kullanımı için veritabanı ve erişim kontrolleri eklenmelidir.
