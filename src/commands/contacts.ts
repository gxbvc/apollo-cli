import { apiPost } from "../api.js";
import { outputOk, outputError } from "../output.js";

interface ContactSearchOpts {
  q?: string;
  page?: string;
  limit?: string;
}

export async function searchContacts(opts: ContactSearchOpts) {
  try {
    const body: Record<string, any> = {
      page: parseInt(opts.page || "1", 10),
      per_page: parseInt(opts.limit || "25", 10),
    };
    if (opts.q) body.q_keywords = opts.q;

    const res = await apiPost("/contacts/search", body);
    outputOk({
      contacts: res.contacts || [],
      pagination: res.pagination,
    });
  } catch (e: any) {
    outputError(e.message);
  }
}

interface ContactCreateOpts {
  email: string;
  firstName?: string;
  lastName?: string;
  title?: string;
  organizationName?: string;
}

export async function createContact(opts: ContactCreateOpts) {
  try {
    const body: Record<string, any> = { email: opts.email };
    if (opts.firstName) body.first_name = opts.firstName;
    if (opts.lastName) body.last_name = opts.lastName;
    if (opts.title) body.title = opts.title;
    if (opts.organizationName) body.organization_name = opts.organizationName;

    const res = await apiPost("/contacts", body);
    outputOk({ contact: res.contact || res });
  } catch (e: any) {
    outputError(e.message);
  }
}
