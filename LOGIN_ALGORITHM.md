# Login Authentication Algorithm - MeetFlow

## 🔐 ขั้นตอนการ Login (แก้ไขแล้ว)

### Step 1: รับ Credentials จาก Frontend
```
Input: { username, password }
```

### Step 2: Authenticate กับ MariaDB (hr.personnel)
```sql
SELECT * FROM personnel WHERE username = ?
```
- ตรวจสอบว่า username มีอยู่ใน table `personnel` ของ database `hr` (MariaDB)
- ถ้าไม่มี → Return 401 Unauthorized

### Step 3: Verify Password (MD5 Hash)
```javascript
hashedPassword = MD5(password)
if (hashedPassword !== personnel.password) {
  return 401 Unauthorized
}
```
- Hash password ที่ user ป้อนเข้ามาด้วย MD5
- เปรียบเทียบกับ password ที่เก็บใน database
- ถ้าไม่ตรง → Return 401 Unauthorized

### Step 4: Get Role จาก PostgreSQL (meeting_mgmt.users)
```sql
SELECT id, username, role, department, is_active 
FROM users 
WHERE username = ? AND is_active = TRUE
```
- Query จาก PostgreSQL database `meeting_mgmt` table `users`
- ดึงข้อมูล role และ permissions
- ถ้าไม่มี user หรือ is_active = FALSE → Return 403 Forbidden

### Step 5: Generate JWT Token
```javascript
token = JWT.sign({
  id: user.id,
  username: user.username,
  role: user.role,
  department: user.department
}, JWT_SECRET, { expiresIn: '24h' })
```

### Step 6: Return Response
```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "username": "533",
    "role": "manager",
    "department": "กลุ่มงานสุขภาพดิจิทัล"
  }
}
```

---

## 📊 Database Schema ที่ใช้

### MariaDB: `hr.personnel`
```sql
CREATE TABLE personnel (
  id INT PRIMARY KEY,
  username VARCHAR(50),
  password VARCHAR(32),  -- MD5 hash
  -- other fields...
)
```

### PostgreSQL: `meeting_mgmt.users`
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL,  -- 'secretary', 'manager', 'user'
  department VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
)
```

---

## ✅ การเปลี่ยนแปลงที่ทำ

| ก่อนแก้ไข | หลังแก้ไข |
|-----------|-----------|
| ❌ Query จาก `hr.users` | ✅ Query จาก `hr.personnel` |
| ❌ ไม่ได้เช็ค PostgreSQL | ✅ เช็ค role จาก PostgreSQL `users` |
| ❌ Support bcrypt | ✅ ใช้ MD5 เท่านั้น (ตาม legacy system) |
| ❌ Role จาก MariaDB | ✅ Role จาก PostgreSQL |

---

## 🔒 Security Notes

1. **MD5 is deprecated** - ใช้เพราะ legacy system เท่านั้น
2. **JWT expires in 24h** - ตาม PRD requirement
3. **is_active check** - ป้องกัน disabled users
4. **403 vs 401** - แยกระหว่าง authentication failed และ authorization failed
