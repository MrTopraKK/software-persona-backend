module.exports = {
  openapi: '3.0.3',
  info: { title: 'TaskFlow Görev ve Proje Yönetim API', version: '1.0.0', description: 'Görev oluşturma, atama, durum takibi ve temel raporlama API’si.' },
  servers: [{ url: 'http://localhost:3000' }],
  tags: [{ name: 'Tasks', description: 'Görev CRUD ve listeleme işlemleri' }, { name: 'Reports', description: 'Görev özeti' }],
  paths: {
    '/health': { get: { summary: 'Servis sağlık kontrolü', responses: { 200: { description: 'Servis çalışıyor' } } } },
    '/api/tasks': {
      get: {
        tags: ['Tasks'], summary: 'Görevleri filtrele ve sayfala',
        parameters: ['status', 'priority', 'assignee', 'project', 'search', 'page', 'limit', 'sort', 'order'].map((name) => ({ name, in: 'query', required: false, schema: { type: 'string' } })),
        responses: { 200: { description: 'Görev listesi ve sayfalama bilgisi' }, 400: { description: 'Geçersiz filtre' } },
      },
      post: {
        tags: ['Tasks'], summary: 'Görev oluştur',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskInput' } } } },
        responses: { 201: { description: 'Görev oluşturuldu' }, 400: { description: 'Alan doğrulama hatası' } },
      },
    },
    '/api/tasks/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      get: { tags: ['Tasks'], summary: 'Görev detayını getir', responses: { 200: { description: 'Görev bulundu' }, 404: { description: 'Görev bulunamadı' } } },
      patch: { tags: ['Tasks'], summary: 'Görevi güncelle', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskUpdate' } } } }, responses: { 200: { description: 'Görev güncellendi' }, 400: { description: 'Alan doğrulama hatası' }, 404: { description: 'Görev bulunamadı' } } },
      delete: { tags: ['Tasks'], summary: 'Görevi sil', responses: { 204: { description: 'Görev silindi' }, 404: { description: 'Görev bulunamadı' } } },
    },
    '/api/tasks/reports/summary': { get: { tags: ['Reports'], summary: 'Durum ve öncelik özeti', responses: { 200: { description: 'Görev özeti' } } } },
  },
  components: {
    schemas: {
      TaskInput: {
        type: 'object', required: ['title', 'description', 'assignee'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 120 }, description: { type: 'string', minLength: 10, maxLength: 5000 },
          priority: { type: 'string', enum: ['low', 'medium', 'high'], default: 'medium' }, assignee: { type: 'string' },
          project: { type: 'string', default: 'Genel' }, dueDate: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      TaskUpdate: { type: 'object', description: 'Görevin kısmi güncellemesi.', properties: { title: { type: 'string' }, description: { type: 'string' }, priority: { type: 'string', enum: ['low', 'medium', 'high'] }, status: { type: 'string', enum: ['pending', 'in_progress', 'completed'] }, assignee: { type: 'string' }, project: { type: 'string' }, dueDate: { type: 'string', format: 'date-time', nullable: true } } },
    },
  },
};
