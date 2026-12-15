# Study Tracker API

REST API และหน้าเว็บ UI สำหรับจัดการรายการอ่านหนังสือและงานเรียน สร้างด้วย **Node.js** และ **Express** โดยแยกโครงสร้างแบบ `routes`, `controllers`, `services` และ `middleware` พร้อมบันทึกข้อมูลลงไฟล์ JSON (`data/tasks.json`) และมี Automated Tests ตรวจสอบการทำงาน

## Features

- จัดการรายการงานเรียน (สร้าง / ดูทั้งหมด / ดูรายตัว / อัปเดตสถานะ / ลบ) ผ่าน REST API
- หน้าเว็บ UI แบบเบา ๆ ที่ `http://localhost:3000/` สำหรับทดลองใช้งานจริงในเบราว์เซอร์
- ตรวจสอบความถูกต้องของข้อมูลและจัดการ Error แบบรวมศูนย์ (`errorHandler`)
- Endpoint `/health` สำหรับตรวจสอบสถานะเซิร์ฟเวอร์
- Automated Tests ด้วย `node --test`

## Project Structure

- `data/tasks.json` — ที่เก็บข้อมูลรายการงาน
- `public/index.html` — หน้าเว็บ UI สำหรับใช้งานผ่านเบราว์เซอร์
- `src/app.js` — จุดเริ่มต้นของ Express app และ middleware
- `src/routes/` — กำหนดเส้นทาง (routes)
- `src/controllers/` — รับ request และส่ง response
- `src/services/` — ตรรกะหลักและการอ่าน/เขียนข้อมูล
- `src/middleware/` — จัดการ error และ middleware กลาง
- `tests/` — ชุดทดสอบอัตโนมัติ
- `.env.example` — ตัวอย่างตัวแปรสภาพแวดล้อม
- `.gitignore` / `package.json`

## Getting Started

1. ติดตั้ง dependencies:
   `npm install`

2. ตั้งค่า environment variables (ถ้ามี):
   `cp .env.example .env`

3. รัน Automated Tests:
   `node --test`

4. เปิดใช้งานเซิร์ฟเวอร์:
   `npm start`

5. เปิดเบราว์เซอร์ไปที่ `http://localhost:3000/` เพื่อใช้งานหน้าเว็บ หรือเรียก API ที่ `http://localhost:3000/api/tasks`

## API Endpoints

- `GET /health` — ตรวจสอบสถานะการทำงานของเซิร์ฟเวอร์
- `GET /api/tasks` — ดึงรายการงานทั้งหมด
- `GET /api/tasks/:id` — ดึงรายการงานตาม ID
- `POST /api/tasks` — สร้างรายการงานใหม่ (`title`, `category`, `status`)
- `PATCH /api/tasks/:id` — อัปเดตข้อมูลหรือสถานะของรายการงาน
- `DELETE /api/tasks/:id` — ลบรายการงานตาม ID

## Portfolio Notes

โปรเจกต์นี้พัฒนาเพื่อฝึกออกแบบ Backend API ให้เป็นสัดส่วน อ่านง่าย ทดสอบได้ และเชื่อมกับหน้าเว็บจริง รวมถึงฝึกใช้งาน Git/GitHub ในการจัดการเวอร์ชันโค้ด