# Study Tracker API

REST API สำหรับจัดการรายการงานและการทบทวนบทเรียน พัฒนาด้วย **Node.js** และ **Express** โดยแยกโครงสร้างโค้ดเป็นชั้น `routes`, `controllers`, `services` และ `middleware` เพื่อให้อ่านง่ายและดูแลรักษาต่อได้

## ฟีเจอร์หลัก
- ดูรายการงานทั้งหมด (`GET /api/tasks`) พร้อมตัวกรอง `status` และ `category`
- ดูรายละเอียดงานตาม ID (`GET /api/tasks/:id`)
- สร้างรายการใหม่พร้อมตรวจสอบความถูกต้องของข้อมูล (`POST /api/tasks`)
- แก้ไขสถานะหรือรายละเอียด (`PATCH /api/tasks/:id`) และลบรายการ (`DELETE /api/tasks/:id`)
- ตรวจสอบสถานะเซิร์ฟเวอร์ (`GET /health`)

## วิธีติดตั้งและรัน
```bash
cd study-tracker-api
npm install
cp .env.example .env
npm start