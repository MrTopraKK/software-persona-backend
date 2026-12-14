# Veri Modeli

Her görev `src/data/tasks.json` içinde bir JSON nesnesidir.

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `id` | UUID | Sunucunun oluşturduğu benzersiz kimlik |
| `title` | string | 3–120 karakterlik görev başlığı |
| `description` | string | 10–5000 karakterlik görev kapsamı |
| `project` | string | Görevin bağlı olduğu proje adı; belirtilmezse `Genel` |
| `assignee` | string | Görevden sorumlu ekip üyesi |
| `priority` | enum | `low`, `medium`, `high` |
| `status` | enum | `pending`, `in_progress`, `completed` |
| `dueDate` | ISO tarih/null | İsteğe bağlı son tarih |
| `createdAt`, `updatedAt` | ISO tarih | Oluşturma ve son güncelleme zamanı |

Yeni görev `pending` durumunda oluşturulur. Görev güncellemesi `PATCH /api/tasks/:id` üzerinden gönderilir.
