# MediCare HIS — Vue + JSON

ระบบบริหารโรงพยาบาล (Vue 3) แปลงจากโครงสร้าง React/Vite ของ `hospital-management` มาใช้ **Vue 3 + Vite + Pinia + Vue Router** และเก็บข้อมูลหลักใน **JSON**

## โมดูล

- Dashboard
- Patients
- Appointments
- Queue
- Check In / Out
- Treatment Rooms
- Medical Records (SOAP)
- Medications
- Patient Rights
- Employees
- Accounting

ข้อมูลตั้งต้นอยู่ที่ `public/data/*.json`  
เมื่อแก้ไขในระบบ จะถูกบันทึกต่อใน `localStorage` ของเบราว์เซอร์ (ปุ่มส่งออก JSON / รีเซ็ตข้อมูลตัวอย่างอยู่ที่แถบซ้าย)

## รันโปรเจกต์

```bash
cd hospital-management-vue
npm install
npm run dev
```

เปิดที่ `http://localhost:5173`
