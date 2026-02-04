import { base44 } from '@base44/sdk';

export default async function setAccessStatusPending(req, res) {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId required' });
    }

    await base44.asServiceRole.entities.User.update(userId, {
      access_status: 'pending',
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error in setAccessStatusPending:', error);
    res.status(500).json({ error: error.message });
  }
}