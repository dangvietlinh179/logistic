import type { AuthUser } from '../../shared/types';
import { sha256Hex } from './crypto';

export interface AuditEntryInput {
  actor: Pick<AuthUser, 'id' | 'email' | 'role'> | null;
  action: string;
  entityType: string;
  entityId: string;
  payloadDiff: unknown;
}

export async function writeAuditLog(db: D1Database, entry: AuditEntryInput): Promise<{ id: number; record_hash: string }> {
  const last = await db
    .prepare('SELECT record_hash FROM audit_logs ORDER BY id DESC LIMIT 1')
    .first<{ record_hash: string }>();

  const prevHash = last?.record_hash ?? '0000000000000000000000000000000000000000000000000000000000000000';
  const payloadJson = JSON.stringify(entry.payloadDiff ?? {});
  const createdAt = new Date().toISOString();
  const material = `${prevHash}|${entry.action}|${entry.entityType}|${entry.entityId}|${payloadJson}|${createdAt}`;
  const recordHash = await sha256Hex(material);

  const res = await db
    .prepare(
      `INSERT INTO audit_logs (actor_id, actor_email, actor_role, action, entity_type, entity_id, payload_diff, prev_hash, record_hash, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      entry.actor?.id ?? null,
      entry.actor?.email ?? 'system@vnuis.edu.vn',
      entry.actor?.role ?? 'SYSTEM',
      entry.action,
      entry.entityType,
      entry.entityId,
      payloadJson,
      prevHash,
      recordHash,
      createdAt
    )
    .run();

  return { id: Number(res.meta.last_row_id ?? 0), record_hash: recordHash };
}

export async function verifyAuditChain(db: D1Database): Promise<{
  valid: boolean;
  total_records: number;
  broken_at_id: number | null;
  message: string;
}> {
  const { results } = await db
    .prepare(
      'SELECT id, action, entity_type, entity_id, payload_diff, prev_hash, record_hash, created_at FROM audit_logs ORDER BY id ASC'
    )
    .all<{
      id: number;
      action: string;
      entity_type: string;
      entity_id: string;
      payload_diff: string;
      prev_hash: string;
      record_hash: string;
      created_at: string;
    }>();

  let expectedPrev = '0000000000000000000000000000000000000000000000000000000000000000';
  for (const row of results) {
    if (row.prev_hash !== expectedPrev) {
      return {
        valid: false,
        total_records: results.length,
        broken_at_id: row.id,
        message: `Chuỗi băm bị đứt liên kết prev_hash tại bản ghi #${row.id}.`
      };
    }
    const material = `${row.prev_hash}|${row.action}|${row.entity_type}|${row.entity_id}|${row.payload_diff}|${row.created_at}`;
    const recomputed = await sha256Hex(material);
    if (row.record_hash !== recomputed) {
      return {
        valid: false,
        total_records: results.length,
        broken_at_id: row.id,
        message: `Phát hiện dữ liệu bị thay đổi (record_hash không khớp) tại bản ghi #${row.id}.`
      };
    }
    expectedPrev = row.record_hash;
  }

  return {
    valid: true,
    total_records: results.length,
    broken_at_id: null,
    message: `Toàn vẹn chuỗi kiểm toán 100% (${results.length} bản ghi SHA-256 hợp lệ).`
  };
}
