import { AuditLog } from '../models/auditLogModel.js'

export function authorize(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      AuditLog.create({
        event_type: 'SECURITY',
        action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        actor_id: request.user?._id || null,
        actor_email: request.user?.email || 'anonymous',
        actor_role: request.user?.role || 'NONE',
        target_resource: request.originalUrl || request.url || '',
        status: 'WARNING',
        ip_address: request.ip || '127.0.0.1'
      }).catch(() => {})
      return response.status(403).json({ success: false, message: 'You are not authorized to access this resource.' })
    }
    next()
  }
}
