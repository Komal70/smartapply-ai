
import { json, bodyJson } from '../../lib/http.js';

const ALLOWED_STATUSES = new Set([
  'queued',
  'in_progress',
  'completed',
  'skipped',
  'failed'
]);

export async function onRequestPatch({ request, env, params }) {
  try {
    // Validate application ID
    const id = Number(params.id);

    if (!Number.isInteger(id) || id < 1) {
      return json(
        { error: 'Invalid application ID' },
        400
      );
    }

    // Read request body
    const body = await bodyJson(request);

    if (!body || typeof body !== 'object') {
      return json(
        { error: 'Invalid request body' },
        400
      );
    }

    // Validate status
    const status = body.status;

    if (typeof status !== 'string' || !ALLOWED_STATUSES.has(status)) {
      return json(
        {
          error: 'Invalid status',
          allowedStatuses: [...ALLOWED_STATUSES]
        },
        400
      );
    }

    // Check database binding
    if (!env.DB) {
      return json(
        { error: 'Database connection is not configured' },
        500
      );
    }

    // Update application status
    const result = await env.DB
      .prepare(`
        UPDATE applications
        SET
          status = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .bind(status, id)
      .run();

    // Check whether application exists
    if (!result.meta || result.meta.changes === 0) {
      return json(
        { error: 'Application not found' },
        404
      );
    }

    return json({
      ok: true,
      message: 'Application status updated successfully',
      application: {
        id,
        status
      }
    });

  } catch (error) {
    return json(
      {
        error: 'Failed to update application status',
        details: error.message
      },
      500
    );
  }
}
