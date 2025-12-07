-- MariaDB Grant Permissions Script
-- สำหรับ user 'ha' ที่ใช้กับ MeetFlow Backend

-- ============================================
-- Grant permissions สำหรับ user 'ha'
-- ให้สามารถเชื่อมต่อจากทุก IP address
-- ============================================

-- 1. สร้าง user 'ha' ที่สามารถเชื่อมต่อจากทุก IP (%)
CREATE USER IF NOT EXISTS 'ha'@'%' IDENTIFIED BY 'Lee11142';

-- 2. Grant สิทธิ์ทั้งหมดบน database 'hr'
GRANT ALL PRIVILEGES ON hr.* TO 'ha'@'%';

-- 3. Grant สิทธิ์ SELECT บน mysql.user (ถ้าต้องการ query user info)
GRANT SELECT ON mysql.user TO 'ha'@'%';

-- 4. Flush privileges เพื่อให้การเปลี่ยนแปลงมีผล
FLUSH PRIVILEGES;

-- ============================================
-- ตรวจสอบสิทธิ์ที่ได้รับ
-- ============================================
SHOW GRANTS FOR 'ha'@'%';

-- ============================================
-- ตรวจสอบ user ทั้งหมดที่ชื่อ 'ha'
-- ============================================
SELECT user, host, authentication_string FROM mysql.user WHERE user = 'ha';
