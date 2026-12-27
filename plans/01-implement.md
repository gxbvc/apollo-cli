# Plan: Build apollo-cli

## Overview

A TypeScript CLI wrapping the Apollo.io REST API for prospect searching, people enrichment, and lead list management. Auth via `x-api-key` header. Base URL: `https://api.apollo.io/api/v1`.

## Scope

Primary use case: finding and enriching corporate event planner prospects for a client's cold outreach campaigns. Searching by title, industry, company size, location. Exporting leads for use in ReachInbox campaigns.

## Architecture

Follow the TypeScript tool template from `~/tools/agent-toolkit/BEST_PRACTICES.md`:

```
apollo-cli/
├── bin/
│   └── apollo-cli.js     # #!/usr/bin/env node → import "../dist/cli.js"
├── src/
│   ├── cli.ts             # Commander program definition
│   ├── config.ts          # dotenv loading + env var validation
│   ├── client.ts          # HTTP helper with x-api-key header
│   └── commands/
│       ├── people.ts      # search, enrich, bulk-enrich, get
│       ├── orgs.ts        # search, enrich
│       ├── lists.ts       # list, create, contacts
│       ├── contacts.ts    # search, create
│       └── sequences.ts   # list, get, add-contacts
├── package.json           # "type": "module", bin field
├── tsconfig.json          # ES2022, Node16 module resolution, strict
├── .env.example
├── .gitignore             # .env, node_modules/, dist/
├── AGENTS.md
├── README.md
└── plans/
```

Global access via `npm link` which creates the `apollo-cli` command from `package.json` bin field.

## Authentication

Simple API key auth — every request includes:
```
x-api-key: {APOLLO_API_KEY}
Content-Type: application/json
```

No OAuth, no token refresh. The key is a master key with full API access.

## Environment Variables

```env
APOLLO_API_KEY=
```

## Commands to Implement

### People Search

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `people search [options]` | POST | `/mixed_people/search` | Search people by title, location, company, etc. |
| `people enrich --email "jane@acme.com"` | POST | `/people/match` | Enrich a single person by email/name/domain |
| `people bulk-enrich --emails "a@b.com,c@d.com"` | POST | `/people/bulk_match` | Enrich up to 10 people |
| `people get <id>` | GET | `/people/{id}` | Get a person by Apollo ID |

### Organization Search

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `orgs search --name "Acme" [--location "Texas"]` | POST | `/mixed_companies/search` | Search organizations |
| `orgs enrich --domain "acme.com"` | POST | `/organizations/enrich` | Enrich an organization by domain |

### Lists

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `lists` | GET | `/labels` | List all labels/lists |
| `lists create --name "Q1 Event Planners"` | POST | `/labels` | Create a new list |
| `lists contacts <list_id> [--limit 25]` | POST | `/contacts/search` | Get contacts in a list |

### Contacts (CRM)

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `contacts search --q "Jane" [--limit 25]` | POST | `/contacts/search` | Search saved contacts |
| `contacts create --email "jane@acme.com" --first-name "Jane" --last-name "Doe"` | POST | `/contacts` | Create a contact |

### Sequences

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `sequences list` | GET | `/emailer_campaigns` | List email sequences |
| `sequences get <id>` | GET | `/emailer_campaigns/{id}` | Get sequence details |
| `sequences add-contacts <id> --contact-ids "id1,id2"` | POST | `/emailer_campaigns/{id}/add_contact_ids` | Add contacts to a sequence |

### Account Info

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `me` | GET | `/users/search` | Current user info and usage |

## Search Parameters for `people search`

| Flag | Apollo Parameter | Example |
|------|-----------------|---------|
| `--titles` | `person_titles[]` | "Event Planner,Event Coordinator" |
| `--location` | `person_locations[]` | "Dallas, Texas" |
| `--industries` | `organization_industry_tag_ids[]` | Industry names (resolved to IDs) |
| `--company-size` | `organization_num_employees_ranges[]` | "1,10" "11,50" "51,200" |
| `--seniority` | `person_seniority[]` | "manager,director,vp" |
| `--domains` | `q_organization_domains` | "acme.com" |
| `--keywords` | `q_keywords` | "corporate events" |
| `--page` | `page` | 1 (default) |
| `--limit` | `per_page` | 25 (default, max 100) |

## Output Format

Standard JSON envelope per BEST_PRACTICES.md:

```json
{"ok": true, "data": {"people": [...], "pagination": {"page": 1, "per_page": 25, "total": 142}}}
{"ok": false, "error": "Invalid API key", "code": "AUTH_ERROR"}
```

`--pretty` flag for human-readable tables.

## Dependencies

```json
{
  "dependencies": {
    "commander": "^14.0.0",
    "dotenv": "^17.0.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "tsx": "^4.21.0",
    "typescript": "^5.9.0"
  }
}
```

No SDK needed — Apollo has a simple REST API. Use native `fetch` (Node 18+).

## Implementation Steps

1. **Scaffold project**: `package.json`, `tsconfig.json`, `.env.example`, `.gitignore`, `bin/apollo-cli.js`
2. **Implement `config.ts`**: Load and validate `APOLLO_API_KEY`
3. **Implement `client.ts`**: `apiGet(path)` and `apiPost(path, body)` helpers with `x-api-key` header and JSON envelope wrapping
4. **Implement `me` command**: Basic auth test
5. **Implement `people search`**: Core search with all filter flags
6. **Implement `people enrich` and `bulk-enrich`**: Person enrichment
7. **Implement `orgs search` and `orgs enrich`**: Organization endpoints
8. **Implement `lists`**: Label management
9. **Implement `contacts`**: CRM contact management
10. **Implement `sequences`**: Email sequence management
11. **Write AGENTS.md and README.md**
12. **Build, npm link, test**
13. **Register**: Add to `~/tools/sync.sh` and `~/tools/AGENTS.md`

## Testing

```bash
# After implementation, test with the client's API key:
cd ~/projects/acme

# Check auth works (free, no credits)
bin/apollo-cli me

# Search for event planners in Dallas (uses credits)
bin/apollo-cli people search --titles "Event Planner,Event Coordinator" --location "Dallas, Texas" --limit 5

# Enrich a known person (uses credits)
bin/apollo-cli people enrich --email "person@example.com"

# Search organizations (free)
bin/apollo-cli orgs search --name "Hilton" --limit 5

# List saved lists (free)
bin/apollo-cli lists
```

## Key Considerations

- **Credits**: People search and enrichment consume Apollo credits. The CLI should show `credits_consumed` in responses when available. `me`, `lists`, `orgs search` are generally free.
- **Master key required**: `people search` requires a master API key (which the client created).
- **Rate limits**: Apollo rate limits vary by plan. The API returns `429` with `Retry-After`. CLI should detect and report this clearly.
- **Pagination**: Results paginated. Max 100 per page, max 500 pages (50k records).
- **Personal emails/phones**: Disabled by default. Add `--reveal-personal-emails` and `--reveal-phones` flags.

## Reference

- API docs: https://docs.apollo.io/reference
- People search: https://docs.apollo.io/reference/people-api-search
- People enrichment: https://docs.apollo.io/reference/people-enrichment
- Organization enrichment: https://docs.apollo.io/reference/organization-enrichment
- Auth: `x-api-key: {API_KEY}` header on all requests
- Base URL: `https://api.apollo.io/api/v1`
