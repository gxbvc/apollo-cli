import { apiGet, apiPost } from "../api.js";
import { outputOk, outputError } from "../output.js";

export async function listSequences() {
  try {
    const res = await apiGet("/emailer_campaigns");
    outputOk({ sequences: res.emailer_campaigns || [] });
  } catch (e: any) {
    outputError(e.message);
  }
}

export async function getSequence(id: string) {
  try {
    const res = await apiGet(`/emailer_campaigns/${id}`);
    outputOk({ sequence: res.emailer_campaign || res });
  } catch (e: any) {
    outputError(e.message);
  }
}

export async function addContactsToSequence(
  sequenceId: string,
  contactIds: string
) {
  try {
    const ids = contactIds.split(",").map((s) => s.trim());
    const res = await apiPost(`/emailer_campaigns/${sequenceId}/add_contact_ids`, {
      contact_ids: ids,
    });
    outputOk(res);
  } catch (e: any) {
    outputError(e.message);
  }
}
