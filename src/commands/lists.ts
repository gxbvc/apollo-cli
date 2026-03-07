import { apiGet, apiPost } from "../api.js";
import { outputOk, outputError } from "../output.js";

export async function listLists() {
  try {
    const res = await apiGet("/labels");
    outputOk({ labels: res.labels || [] });
  } catch (e: any) {
    outputError(e.message);
  }
}

export async function createList(name: string) {
  try {
    const res = await apiPost("/labels", { name });
    outputOk({ label: res.label || res });
  } catch (e: any) {
    outputError(e.message);
  }
}

export async function listContacts(
  listId: string,
  opts: { limit?: string; page?: string }
) {
  try {
    const body: Record<string, any> = {
      label_ids: [listId],
      page: parseInt(opts.page || "1", 10),
      per_page: parseInt(opts.limit || "25", 10),
    };
    const res = await apiPost("/contacts/search", body);
    outputOk({
      contacts: res.contacts || [],
      pagination: res.pagination,
    });
  } catch (e: any) {
    outputError(e.message);
  }
}
