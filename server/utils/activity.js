import ActivityLog from "../models/ActivityLog.js";
export async function logActivity(user,action,metadata={}){
  try{ await ActivityLog.create({user:user?._id||user,action,metadata}); }catch(e){ console.error("Activity log failed:",e.message); }
}
