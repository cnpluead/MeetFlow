import { Hono } from 'hono'
import mariaPool from '../config/mariadb'
import pgSql from '../config/database'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { authMiddleware } from '../middleware/auth'

const auth = new Hono()

auth.post('/login', async (c) => {
    const { username, password } = await c.req.json()

    if (!username || !password) {
        return c.json({ error: 'Username and password are required' }, 400)
    }

    try {
        // ========================================
        // Step 1: Authenticate with MariaDB (hr.personnel)
        // ========================================
        const [personnelRows]: any = await mariaPool.query(
            'SELECT * FROM personnel WHERE username = ?',
            [username]
        )

        if (personnelRows.length === 0) {
            return c.json({ error: 'Invalid credentials' }, 401)
        }

        const personnel = personnelRows[0]

        // ========================================
        // Step 2: Verify password (MD5 hash)
        // ========================================
        const hashedPassword = crypto.createHash('md5').update(password).digest('hex')

        if (hashedPassword !== personnel.password) {
            return c.json({ error: 'Invalid credentials' }, 401)
        }

        // ========================================
        // Step 3: Get role from PostgreSQL (meeting_mgmt.users)
        // If user not found in PostgreSQL → assign role "user"
        // ========================================
        const pgUsers = await pgSql`
            SELECT id, username, role, department, is_active 
            FROM users 
            WHERE username = ${username} AND is_active = TRUE
        `

        // Determine role: use from DB if exists, otherwise default to 'user'
        let userRole = 'user'
        let userId = null
        let userDepartment = personnel.department || null

        if (pgUsers.length > 0) {
            const pgUser = pgUsers[0]
            userRole = pgUser.role
            userId = pgUser.id
            userDepartment = pgUser.department || userDepartment
        }

        // ========================================
        // Step 4: Generate JWT token
        // ========================================
        const tokenPayload = {
            id: userId,
            username: username,
            prefix: personnel.prefix || '',
            fname: personnel.fname || '',
            lname: personnel.lname || '',
            role: userRole,
            department: userDepartment
        }

        const token = jwt.sign(
            tokenPayload,
            process.env.JWT_SECRET!,
            { expiresIn: '24h' }
        )

        return c.json({
            token,
            user: {
                id: userId,
                username: username,
                prefix: personnel.prefix || '',
                fname: personnel.fname || '',
                lname: personnel.lname || '',
                role: userRole,
                department: userDepartment
            }
        })

    } catch (error) {
        console.error('Login error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

auth.post('/logout', async (c) => {
    // JWT is stateless, so logout is handled client-side by removing token
    // This endpoint exists for audit logging purposes
    return c.json({ message: 'Logged out successfully' })
})

auth.get('/verify', authMiddleware, async (c) => {
    const user = c.get('user')
    return c.json({ 
        valid: true, 
        user: user 
    })
})

auth.get('/me', authMiddleware, async (c) => {
    const user = c.get('user')
    return c.json(user)
})

export default auth

