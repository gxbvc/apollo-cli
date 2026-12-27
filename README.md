# apollo-cli

CLI for Apollo.io prospect search, people enrichment, and lead list management.

## Prerequisites

- Node.js 18+
- Apollo.io API key (get from [Apollo Settings → Integrations → API](https://app.apollo.io/#/settings/integrations/api))

## Setup

```bash
cd ~/tools/apollo-cli
npm install
npm run build
npm link

# Add your API key to ~/tools/.env:
echo "APOLLO_API_KEY=your-key-here" >> ~/tools/.env
```

## Usage

### Account Info

```bash
apollo-cli me
```

### People Search

```bash
# Search by title and location
apollo-cli people search --titles "Event Planner" --location "Dallas, Texas" --limit 5

# Search with multiple filters
apollo-cli people search \
  --titles "Event Planner,Event Coordinator" \
  --seniority "manager,director" \
  --company-size "501,1000" \
  --limit 25

# Multiple company size ranges (use | to separate ranges)
apollo-cli people search \
  --titles "Event Planner" \
  --company-size "501,1000|1001,5000|5001,10000" \
  --limit 25

# Include personal emails and phone numbers
apollo-cli people search --titles "CTO" --reveal-personal-emails --reveal-phones
```

#### Company Size Ranges

The `--company-size` flag uses **comma-separated min,max pairs** (not dashes). Multiple ranges are separated by the CLI's normal comma splitting, so pass them as a single string with ranges:

| Range | Format |
|-------|--------|
| 1-10 employees | `"1,10"` |
| 11-50 | `"11,50"` |
| 51-200 | `"51,200"` |
| 201-500 | `"201,500"` |
| 501-1,000 | `"501,1000"` |
| 1,001-5,000 | `"1001,5000"` |
| 5,001-10,000 | `"5001,10000"` |
| 10,001+ | `"10001,50000"` |

When calling the API directly, pass multiple ranges as an array: `"organization_num_employees_ranges": ["501,1000", "1001,5000"]`

### People Enrichment

```bash
# Enrich by email
apollo-cli people enrich --email "jane@acme.com"

# Enrich by name + domain
apollo-cli people enrich --first-name "Jane" --last-name "Doe" --domain "acme.com"

# Bulk enrich (up to 10 emails)
apollo-cli people bulk-enrich --emails "a@acme.com,b@acme.com"

# Get by Apollo ID
apollo-cli people get 60f1a2b3c4d5e6f7a8b9c0d1
```

### Organization Search & Enrichment

```bash
apollo-cli orgs search --name "Hilton" --limit 5
apollo-cli orgs enrich --domain "hilton.com"
```

### Lists

```bash
apollo-cli lists                                    # List all
apollo-cli lists create --name "Q1 Event Planners"  # Create
apollo-cli lists contacts <list_id> --limit 50      # Get contacts in list
```

### Contacts (CRM)

```bash
apollo-cli contacts search --q "Jane" --limit 10
apollo-cli contacts create --email "jane@acme.com" --first-name "Jane" --last-name "Doe"
```

### Sequences

```bash
apollo-cli sequences list
apollo-cli sequences get <sequence_id>
apollo-cli sequences add-contacts <sequence_id> --contact-ids "id1,id2,id3"
```

### Output Format

All commands output JSON to stdout:

```json
{"ok": true, "data": {"people": [...], "pagination": {...}}}
```

Use `--pretty` for formatted output. Pipe to `jq` for filtering:

```bash
apollo-cli people search --titles "CTO" --limit 5 | jq '.data.people[].name'
```

## Notes

- **Credits**: People search and enrichment consume Apollo credits. The `credits_consumed` field is included in responses when available.
- **Rate limits**: Apollo returns `429` with `Retry-After` header when rate limited. The CLI reports this in the error message.
- **Pagination**: Max 100 results per page, up to 500 pages. Use `--page` and `--limit` flags.
- **Master key**: `people search` requires a master API key. Regular keys only work for enrichment.

## Reference

- [Apollo API docs](https://docs.apollo.io/reference)
- [People search](https://docs.apollo.io/reference/people-api-search)
- [People enrichment](https://docs.apollo.io/reference/people-enrichment)
- [Organization enrichment](https://docs.apollo.io/reference/organization-enrichment)
