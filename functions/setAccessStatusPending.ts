export default async function setAccessStatusPending(event, { base44 }) {
  try {
    const userId = event.data?.id || event.id;
    
    if (!userId) {
      console.error('No user ID found in event:', event);
      return { success: false, error: 'No user ID' };
    }
    
    // Marca novo usuário como pending
    await base44.asServiceRole.entities.User.update(userId, {
      access_status: 'pending'
    });
    
    console.log(`User ${userId} marked as pending`);
    return { success: true };
  } catch (error) {
    console.error('Error setting user as pending:', error);
    return { success: false, error: error.message };
  }
}