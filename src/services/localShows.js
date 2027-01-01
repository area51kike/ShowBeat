import { db } from "../db/showbeatDb";

const STORAGE_KEY = "showbeat_state_v1";

// Quita un show solo de este dispositivo (borrado en otro, o préstamo terminado)
export async function removeShowLocally(showId) {
  await db.shows.delete(showId);
  await db.syncQueue
    .where("targetId")
    .equals(showId)
    .and(t => t.type === "save_show_meta")
    .delete();

  const state = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (!state?.profiles?.some(p => p?.profile?.id === showId)) return;
  state.profiles = state.profiles.filter(p => p?.profile?.id !== showId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new CustomEvent("showbeat:cloud-shows-updated"));
}
