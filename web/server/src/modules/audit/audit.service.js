import AuditLog from "./audit.model.js";

// Audit failures must never undo a completed moderation action.
export const recordAudit = async ({ actor, action, targetType, targetId, metadata = {}, requestId = "" }) => {
  try {
    await AuditLog.create({ actor, action, targetType, targetId: String(targetId), metadata, requestId });
  } catch (error) {
    console.error(JSON.stringify({ level: "error", event: "audit_log_failed", message: error.message, requestId }));
  }
};
