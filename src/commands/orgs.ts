import { apiPost } from "../api.js";
import { outputOk, outputError } from "../output.js";

interface OrgSearchOpts {
  name?: string;
  location?: string;
  domains?: string;
  page?: string;
  limit?: string;
}

export async function searchOrgs(opts: OrgSearchOpts) {
  try {
    const body: Record<string, any> = {
      page: parseInt(opts.page || "1", 10),
      per_page: parseInt(opts.limit || "25", 10),
    };

    if (opts.name) body.q_organization_name = opts.name;
    if (opts.location)
      body.organization_locations = opts.location.split(",").map((s) => s.trim());
    if (opts.domains)
      body.q_organization_domains = opts.domains;

    const res = await apiPost("/mixed_companies/search", body);
    outputOk({
      organizations: res.organizations || res.accounts || [],
      pagination: res.pagination,
    });
  } catch (e: any) {
    outputError(e.message);
  }
}

export async function enrichOrg(domain: string) {
  try {
    const res = await apiPost("/organizations/enrich", { domain });
    outputOk({ organization: res.organization || null });
  } catch (e: any) {
    outputError(e.message);
  }
}
