export type AuditAction = "CREATION" | "UPDATE" | "DELETE";
export type AuditType = "PRODUCT";

export interface AuditLog {
  id: number;
  productName: string;
  action: AuditAction;
  auditType: AuditType;
  auditId: number;
  performedBy: {
    userName: string;
    cargo: string;
    email: string;
  };
  reason: string;
  createdAt: string;
}
