export default async function setAccessStatus(event, { base44 }) {
  try {
    const me = await base44.auth.me();
    if (me.role !== "Admin") {
      throw new Error("forbidden");
    }

    const { userId, status, reason } = event;

    if (!userId || !status) {
      throw new Error("missing_params");
    }

    const now = new Date().toISOString();

    const patch =
      status === "approved"
        ? {
            access_status: "approved",
            approved_by: me.id,
            approved_at: now,
            rejected_by: null,
            rejected_at: null,
            rejection_reason: null,
          }
        : {
            access_status: "rejected",
            rejected_by: me.id,
            rejected_at: now,
            rejection_reason: reason || null,
            approved_by: null,
            approved_at: null,
          };

    const updated = await base44.asServiceRole.entities.User.update(userId, patch);

    return {
      ok: true,
      userId: updated.id,
      access_status: updated.access_status,
    };
  } catch (error) {
    console.error("Error setting access status:", error);
    throw error;
  }
}