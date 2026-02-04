import { base44 } from '@base44/sdk';

export default async function setAccessStatus(req, res) {
  try {
    const user = await base44.auth.me();
    
    // Verificar se é admin
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { userId, status, reason } = req.body;

    if (!userId || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid parameters' });
    }

    const now = new Date().toISOString();
    const updateData = {};

    if (status === 'approved') {
      updateData.access_status = 'approved';
      updateData.approved_by = user.email;
      updateData.approved_at = now;
      updateData.rejected_by = null;
      updateData.rejected_at = null;
      updateData.rejection_reason = null;
    } else if (status === 'rejected') {
      updateData.access_status = 'rejected';
      updateData.rejected_by = user.email;
      updateData.rejected_at = now;
      updateData.rejection_reason = reason || null;
      updateData.approved_by = null;
      updateData.approved_at = null;
    }

    await base44.asServiceRole.entities.User.update(userId, updateData);

    // Registrar no AuditLog
    await base44.asServiceRole.entities.AuditLog.create({
      action: status === 'approved' ? 'user_approved' : 'user_rejected',
      target_user_id: userId,
      action_details: { status, reason },
      timestamp: now,
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error in setAccessStatus:', error);
    res.status(500).json({ error: error.message });
  }
}