export default async function listPendingUsers(event, { base44 }) {
  try {
    const me = await base44.auth.me();
    if (me.role !== "Admin") {
      throw new Error("forbidden");
    }

    const pending = await base44.asServiceRole.entities.User.filter(
      { access_status: "pending" },
      "-created_date"
    );

    return { pending: pending || [] };
  } catch (error) {
    console.error("Error listing pending users:", error);
    throw error;
  }
}