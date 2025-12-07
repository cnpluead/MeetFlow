import type { Context, Next } from 'hono'
import jwt from 'jsonwebtoken'

export const authMiddleware = async (c: Context, next: Next) => {
    const authHeader = c.req.header('Authorization')

    if (!authHeader) {
        return c.json({ error: 'No token provided' }, 401)
    }

    const token = authHeader.replace('Bearer ', '')

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!)
        c.set('user', decoded)
        await next()
    } catch (error) {
        return c.json({ error: 'Invalid token' }, 401)
    }
}

export const roleMiddleware = (roles: string[]) => {
    return async (c: Context, next: Next) => {
        const user = c.get('user')

        if (!user || !roles.includes(user.role)) {
            return c.json({ error: 'Unauthorized' }, 403)
        }

        await next()
    }
}

// Secretary only - Full system access
export const requireSecretary = async (c: Context, next: Next) => {
    const user = c.get('user')

    if (!user || user.role !== 'secretary') {
        return c.json({ error: 'Secretary role required' }, 403)
    }

    await next()
}

// Secretary or Manager - Can manage agendas
export const requireSecretaryOrManager = async (c: Context, next: Next) => {
    const user = c.get('user')

    if (!user || !['secretary', 'manager'].includes(user.role)) {
        return c.json({ error: 'Secretary or Manager role required' }, 403)
    }

    await next()
}

// Check if user can modify a resource (owner or secretary)
export const canModifyResource = (createdByField: string = 'created_by') => {
    return async (c: Context, next: Next) => {
        const user = c.get('user')

        // Secretary can modify anything
        if (user.role === 'secretary') {
            await next()
            return
        }

        // For other roles, need to check ownership
        // This will be checked in the route handler with the actual resource
        c.set('checkOwnership', true)
        c.set('ownerField', createdByField)
        await next()
    }
}

