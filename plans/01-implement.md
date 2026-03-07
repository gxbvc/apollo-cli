# Plan: Build apollo-cli

## Overview

A Ruby CLI wrapping the Apollo.io REST API for prospect searching, people enrichment, and lead list management. Auth via `x-api-key` header. Base URL: `https://api.apollo.io/api/v1`.

## Scope

Primary use case: finding and enriching corporate event planner prospects for Trigg Watson's cold outreach campaigns. Searching by title, industry, company size, location. Exporting leads for use in ReachInbox campaigns.

## Architecture

Follow the Ruby tool template from `~/tools/agent-toolkit/BEST_PRACTICES.md`:

```
apollo-cli/
├── cli.rb              # Main executable (#!/usr/bin/env ruby)
├── Gemfile             # dotenv gem
├── Gemfile.lock
├── .env.example        # APOLLO_API_KEY=
├── .gitignore          # .env, vendor/, .bundle/
├── AGENTS.md           # LLM-facing terse command reference
├── README.md           # Human-facing docs
└── plans/              # This directory
```

Global access via wrapper in `~/bin/apollo-cli`:
```bash
#!/usr/bin/env bash
cd ~/tools/apollo-cli && bundle exec ruby cli.rb "$@"
```

## API Endpoints to Implement

All endpoints use `x-api-key: {API_KEY}` header and `Content-Type: application/json`.

### People Search

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `people search --titles "Event Planner" --location "Dallas" --limit 25` | POST | `/mixed_people/search` | Search people by title, location, company, etc. |
| `people enrich --email "jane@acme.com"` | POST | `/people/match` | Enrich a single person by email/name/domain |
| `people bulk-enrich --emails "a@b.com,c@d.com"` | POST | `/people/bulk_match` | Enrich up to 10 people |
| `people get <id>` | GET | `/people/{id}` | Get a person by Apollo ID |

### Organization Search

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `orgs search --name "Acme" --location "Texas"` | POST | `/mixed_companies/search` | Search organizations |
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
| `sequences add-contacts <sequence_id> --contact-ids "id1,id2"` | POST | `/emailer_campaigns/{id}/add_contact_ids` | Add contacts to a sequence |

### Account Info

| Command | Method | Endpoint | Description |
|---------|--------|----------|-------------|
| `me` | GET | `/users/search` | Current user info and usage |

## Output Format

Standard JSON envelope:

```json
{"ok": true, "data": {"people": [...], "pagination": {"page": 1, "per_page": 25, "total": 142}}}
{"ok": false, "error": "Invalid API key", "code": "AUTH_ERROR"}
```

## Search Parameters

The `people search` command should support these common filters:

| Flag | Apollo Parameter | Example |
|------|-----------------|---------|
| `--titles` | `person_titles[]` | "Event Planner,Event Coordinator" |
| `--location` | `person_locations[]` | "Dallas, Texas" |
| `--industries` | `organization_industry_tag_ids[]` | Resolved from industry names |
| `--company-size` | `organization_num_employees_ranges[]` | "1,10", "11,50", "51,200" |
| `--seniority` | `person_seniority[]` | "manager,director,vp" |
| `--domains` | `q_organization_domains` | "acme.com" |
| `--keywords` | `q_keywords` | "corporate events" |
| `--page` | `page` | 1 (default) |
| `--limit` | `per_page` | 25 (default, max 100) |

## Implementation Steps

1. **Scaffold files**: Create `cli.rb`, `Gemfile`, `.env.example`, `.gitignore`
2. **HTTP helpers**: `api_get`, `api_post` methods with `x-api-key` header
3. **Implement `me`**: Basic auth test — get user info
4. **Implement `people search`**: The core search endpoint with filters
5. **Implement `people enrich`**: Single person enrichment
6. **Implement `orgs search` and `orgs enrich`**: Organization endpoints
7. **Implement `lists`**: Label management
8. **Implement `contacts`**: CRM contact management
9. **Implement `sequences`**: Email sequence management
10. **Write AGENTS.md and README.md**
11. **Bundle install, create global symlink**
12. **Register**: Add to `~/tools/sync.sh` and `~/tools/AGENTS.md`

## Testing

```bash
# After implementation, test with Trigg's API key:
cd ~/projects/triggmagic

# Check auth works
bin/apollo-cli me

# Search for event planners in Dallas
bin/apollo-cli people search --titles "Event Planner,Event Coordinator" --location "Dallas, Texas" --limit 5

# Enrich a known person
bin/apollo-cli people enrich --email "trigg@triggmagic.com"

# Search organizations
bin/apollo-cli orgs search --name "Hilton" --limit 5

# List saved lists
bin/apollo-cli lists
```

## Key Considerations

- **Credits**: People search and enrichment consume Apollo credits. The CLI should show `credits_consumed` in responses when available.
- **Master key required**: `people search` requires a master API key (which Trigg created). Regular keys only work for enrichment.
- **Rate limits**: Apollo rate limits vary by plan. The API returns `429` with a `Retry-After` header. CLI should handle this gracefully.
- **Pagination**: Results are paginated. Support `--page` and `--limit` flags. Max 100 per page, max 500 pages (50k records).
- **Personal emails/phones**: Disabled by default. Add `--reveal-personal-emails` and `--reveal-phones` flags that set `reveal_personal_emails=true` / `reveal_phone_number=true`.

## Reference

- API docs: https://docs.apollo.io/reference
- People search: https://docs.apollo.io/reference/people-api-search
- People enrichment: https://docs.apollo.io/reference/people-enrichment
- Organization enrichment: https://docs.apollo.io/reference/organization-enrichment
- Auth: `x-api-key: {API_KEY}` header on all requests
- Base URL: `https://api.apollo.io/api/v1`
