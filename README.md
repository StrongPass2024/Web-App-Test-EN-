# Folio English Practice

เว็บฝึกภาษาอังกฤษ Expo รองรับภาษาลาวและอังกฤษ

## เริ่มใช้งาน

ใช้ Node.js 24 ขึ้นไป แล้วรัน `npm ci` และ `npm run dev`
ตรวจสอบด้วย `npm test` และสร้างเว็บด้วย `npm run build`
บน PowerShell ที่บล็อก npm.ps1 ให้ใช้ `npm.cmd` แทน `npm`

## ฝึกฟังด้วยเสียง OpenAI

เปิดเมนู **Listening studio / ຝຶກຟັງ** มี 6 บทเรียน A1–B1 พร้อมคำถาม
เล่นซ้ำ ปรับความเร็ว แสดงข้อความ และตรวจคำตอบได้
หน้า **Speaking studio / ຝຶກເວົ້າ** ใช้เสียง OpenAI สำหรับปุ่ม Listen และ Play slowly ของทั้ง 96 ประโยคด้วย
การฝึกแยกคำและฟังคำอธิบายยังใช้เสียงอุปกรณ์ โดยมีป้ายแสดงแหล่งเสียง
เสียง OpenAI เป็นเสียง AI ที่สร้างล่วงหน้า ไม่ใช่การเชื่อมบัญชี ChatGPT
หากยังไม่มีไฟล์เสียง เว็บจะแสดงตัวเลือกเสียงจากอุปกรณ์อย่างชัดเจน
ไฟล์เสียง OpenAI ในฟีเจอร์นี้รองรับเว็บ ส่วนแอป native ใช้เสียงอุปกรณ์

สคริปต์ใช้ OpenAI Realtime API รุ่น `gpt-realtime-2.1-mini` เสียง `marin`
โดยบันทึก WAV และตรวจข้อความที่อ่านกับบทเรียนก่อนนำไปใช้
อ่าน [เอกสาร OpenAI](https://developers.openai.com/api/docs/guides/realtime-conversations)
การใช้ API มีค่าใช้จ่ายแยกจาก ChatGPT และต้องมี API key ที่ใช้งานได้
ไม่ใส่ key ในซอร์สโค้ดหรือ EXPO_PUBLIC_* และไม่ส่ง key ในแชต

สร้างเสียงในเครื่อง: ตั้ง environment variable `OPENAI_API_KEY` ผ่านระบบจัดการ secrets ของคุณ
แล้วรัน `npm run audio:generate` ตามด้วย `npm run build`
สคริปต์ใช้ไฟล์เดิมซ้ำเมื่อข้อความ รุ่นเสียง และการตั้งค่าไม่เปลี่ยน
หาก API ล้มเหลวหรืออ่านผิด สคริปต์จะหยุดพร้อมแจ้งข้อผิดพลาด ให้ตรวจการตั้งค่าแล้วลองใหม่
หากไฟล์เสียงยังไม่ครบและไม่มี `OPENAI_API_KEY` สคริปต์จะจบด้วยข้อผิดพลาดและเก็บ manifest เดิมไว้
สำหรับทดลองเว็บด้วยเสียงอุปกรณ์โดยตั้งใจ ใช้ `npm run audio:generate -- --allow-device-voice`

## Deploy ไป GitHub Pages

1. ใน repository ไปที่ **Settings → Pages → Source → GitHub Actions**
2. หากต้องการเสียง OpenAI และยังไม่มีไฟล์ครบ ให้ไป **Settings → Secrets and variables → Actions → New repository secret**
   ตั้งชื่อ `OPENAI_API_KEY` แล้วใส่ API key ของคุณเป็นค่า secret
3. Push โค้ดเข้า `main` เพื่อ deploy อัตโนมัติ หรือเปิด **Actions → Deploy Folio to GitHub Pages → Run workflow** แล้วเลือก `main`
4. เมื่อสำเร็จ เปิด https://StrongPass2024.github.io/Web-App-Test-EN-/ แล้วเลือก Listening studio

Workflow จะทดสอบ สร้างเสียงที่ยังไม่มี สร้างเว็บ และ deploy โดยไม่ส่ง API key ไปยังเบราว์เซอร์
ทั้งสองวิธีใช้ `npm run audio:generate -- --allow-device-voice` หากไม่มีคีย์ เว็บจะใช้ไฟล์ OpenAI ที่มีอยู่
และใช้เสียงอุปกรณ์เฉพาะรายการที่ขาด โดย Actions จะแจ้งเตือนและ deploy ต่อได้
หากมีคีย์ ระบบจะสร้างเสียงที่ขาดตามปกติ และจะหยุดเมื่อ API เกิดข้อผิดพลาด
ไฟล์เสียงเก็บใน GitHub Actions cache จึงอาจมีการสร้างใหม่และคิดค่า API อีกเมื่อ cache หมดอายุ
การ deploy ครั้งแรกต้องฟังตรวจคุณภาพของเสียงจริงด้วย
ถ้าเปลี่ยนชื่อ repository ให้แก้ base path ใน `app.config.js` หรือกำหนด `FOLIO_BASE_PATH`
