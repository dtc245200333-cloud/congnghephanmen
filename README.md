# FreshCare - Quan ly kho & Han su dung

Project Node.js theo mo hinh MVC, su dung `Sequelize + MySQL (XAMPP)` de ket noi database that va tu dong tao bang cho he thong quan ly kho tap trung vao han su dung san pham.

## Cong nghe

- Node.js + Express
- EJS View Engine
- Sequelize ORM
- MySQL / MariaDB (XAMPP)
- Sequelize tu dong `sync` tao bang tu model/schema
- JWT auth qua cookie `httpOnly`

## Cau truc thu muc

```text
src/
  app.js
  config/
  controllers/
  routes/
  views/
public/
  css/
```

## Chay du an

```bash
npm install
copy .env.example .env
npm run dev
```

Truy cap `http://localhost:3000/login`.

## Route da scaffold

- `/`
- `/login`
- `/system/users`
- `/system/change-password`
- `/master/categories`
- `/master/products`
- `/master/suppliers`
- `/inventory/imports/create`
- `/inventory/exports/create`
- `/inventory/transactions`
- `/inventory/batches`
- `/reporting/dashboard`
- `/reporting/stock`
- `/reporting/waste`

## Tai khoan mac dinh

- `quanly / 123456`
- `kho / 123456`
- `banhang / 123456`

## Ghi chu

- Ung dung se thu tao database `freshcaredb` neu chua ton tai, sau do `sync` model de tao bang.
- Tat ca CRUD trong giao dien dang thao tac truc tiep vao database that qua Sequelize.
- Toan bo man hinh ben trong yeu cau dang nhap bang JWT.
- Da co luong nhap kho, xuat kho FIFO co ban, dashboard HSD, danh muc va doi mat khau.
