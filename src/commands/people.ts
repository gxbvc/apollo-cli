import { apiPost, apiGet } from "../api.js";
import { outputOk, outputError } from "../output.js";

interface PeopleSearchOpts {
  titles?: string;
  location?: string;
  industries?: string;
  companySize?: string;
  seniority?: string;
  domains?: string;
  keywords?: string;
  page?: string;
  limit?: string;
  revealPersonalEmails?: boolean;
  revealPhones?: boolean;
}

export async function searchPeople(opts: PeopleSearchOpts) {
  try {
    const body: Record<string, any> = {
      page: parseInt(opts.page || "1", 10),
      per_page: parseInt(opts.limit || "25", 10),
    };

    if (opts.titles)
      body.person_titles = opts.titles.split(",").map((s) => s.trim());
    if (opts.location)
      body.person_locations = opts.location.split(",").map((s) => s.trim());
    if (opts.industries)
      body.organization_industry_tag_ids = opts.industries
        .split(",")
        .map((s) => s.trim());
    if (opts.companySize)
      // Ranges use "min,max" format (e.g. "501,1000"). Multiple ranges separated by "|"
      // e.g. "501,1000|1001,5000" → ["501,1000", "1001,5000"]
      body.organization_num_employees_ranges = opts.companySize
        .split("|")
        .map((s) => s.trim());
    if (opts.seniority)
      body.person_seniority = opts.seniority.split(",").map((s) => s.trim());
    if (opts.domains) body.q_organization_domains = opts.domains;
    if (opts.keywords) body.q_keywords = opts.keywords;
    if (opts.revealPersonalEmails) body.reveal_personal_emails = true;
    if (opts.revealPhones) body.reveal_phone_number = true;

    const res = await apiPost("/mixed_people/api_search", body);
    outputOk({
      people: res.people || [],
      pagination: {
        page: body.page,
        per_page: body.per_page,
        total_entries: res.total_entries ?? res.pagination?.total_entries,
        ...(res.pagination || {}),
      },
      credits_consumed: res.credits_consumed,
    });
  } catch (e: any) {
    outputError(e.message);
  }
}

interface EnrichOpts {
  email?: string;
  firstName?: string;
  lastName?: string;
  domain?: string;
  revealPersonalEmails?: boolean;
  revealPhones?: boolean;
}

export async function enrichPerson(opts: EnrichOpts) {
  try {
    const body: Record<string, any> = {};
    if (opts.email) body.email = opts.email;
    if (opts.firstName) body.first_name = opts.firstName;
    if (opts.lastName) body.last_name = opts.lastName;
    if (opts.domain) body.organization_name = opts.domain;
    if (opts.revealPersonalEmails) body.reveal_personal_emails = true;
    if (opts.revealPhones) body.reveal_phone_number = true;

    const res = await apiPost("/people/match", body);
    outputOk({ person: res.person || null, credits_consumed: res.credits_consumed });
  } catch (e: any) {
    outputError(e.message);
  }
}

export async function bulkEnrichPeople(
  emails: string,
  opts: { revealPersonalEmails?: boolean; revealPhones?: boolean }
) {
  try {
    const details = emails.split(",").map((e) => ({ email: e.trim() }));
    const body: Record<string, any> = { details };
    if (opts.revealPersonalEmails) body.reveal_personal_emails = true;
    if (opts.revealPhones) body.reveal_phone_number = true;

    const res = await apiPost("/people/bulk_match", body);
    outputOk({ matches: res.matches || [], credits_consumed: res.credits_consumed });
  } catch (e: any) {
    outputError(e.message);
  }
}

export async function getPerson(id: string) {
  try {
    const res = await apiGet(`/people/${id}`);
    outputOk({ person: res.person || res });
  } catch (e: any) {
    outputError(e.message);
  }
}
