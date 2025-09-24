# Logitech Lighthouse Sales Analytics

Next.js 14 + MongoDB tabanlı satış ve pazar payı raporlama aracı.

## Başlangıç

```bash
pnpm install
pnpm dev
```

## Seed

```bash
SEED_ADMIN_PASSWORD=ChangeMe pnpm seed
```

## Özellikler
- Kimlik doğrulama (Credentials, admin/analyst rolleri)
- C&P / GAMING satış yönetimi, haftalık dilimler + aylık toplam
- Rakip marka veri girişi ve pazar payı grafikleri
- Kategori, segment, marka ve kullanıcı yönetimi
- MongoDB Atlas bağlantısı (`MONGODB_URI`)

