import { base44 } from '@base44/sdk';

export default async function listPendingUsers(req, res) {
  try {
    const user = await base44.auth.me();
    
    // Verificar se é admin
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const pendingUsers = await base44.asServiceRole.entities.User.filter(
      { access_status: 'pending' },
      '-created_date'
    );

    res.json(pendingUsers);
  } catch (error) {
    console.error('Error in listPendingUsers:', error);
    res.status(500).json({ error: error.message });
  }
}