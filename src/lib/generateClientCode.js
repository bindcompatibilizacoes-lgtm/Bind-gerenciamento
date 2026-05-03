import { base44 } from "@/api/base44Client";

/**
 * Gera o próximo código de cliente no formato BD XXXX
 * Ex: BD 0001, BD 0002, ..., BD 0061, BD 0062
 */
export async function generateNextClientCode() {
  const clients = await base44.entities.Client.list();
  
  let maxNum = 0;
  for (const client of clients) {
    const code = client.client_code || "";
    const match = code.match(/BD\s*(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }

  const nextNum = maxNum + 1;
  return `BD ${String(nextNum).padStart(4, "0")}`;
}