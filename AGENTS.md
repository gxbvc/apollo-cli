# apollo-cli

Apollo.io prospect search, people enrichment, and lead list management.

## Commands

```bash
apollo-cli me                                              # Current user info & usage

apollo-cli people search [opts]                            # Search people
apollo-cli people enrich --email "j@acme.com"              # Enrich person by email/name
apollo-cli people bulk-enrich --emails "a@b.com,c@d.com"   # Bulk enrich (up to 10)
apollo-cli people get <id>                                 # Get person by ID

apollo-cli orgs search --name "Acme"                       # Search organizations
apollo-cli orgs enrich --domain "acme.com"                 # Enrich org by domain

apollo-cli lists                                           # List all labels/lists
apollo-cli lists create --name "Q1 Leads"                  # Create a list
apollo-cli lists contacts <list_id> [--limit 25]           # Get contacts in a list

apollo-cli contacts search --q "Jane"                      # Search saved contacts
apollo-cli contacts create --email "j@acme.com"            # Create a contact

apollo-cli sequences list                                  # List email sequences
apollo-cli sequences get <id>                              # Get sequence details
apollo-cli sequences add-contacts <seq_id> --contact-ids "id1,id2"
```

## People Search Filters

```bash
apollo-cli people search \
  --titles "Event Planner,Event Coordinator" \
  --location "Dallas, Texas" \
  --seniority "manager,director,vp" \
  --company-size "51,200" \
  --domains "acme.com" \
  --keywords "corporate events" \
  --page 1 --limit 25 \
  --reveal-personal-emails \
  --reveal-phones
```

## Options

- `--pretty` — human-readable JSON output (on any command)
- `--reveal-personal-emails` — include personal emails (people search/enrich)
- `--reveal-phones` — include phone numbers (people search/enrich)

## Output

```json
{"ok": true, "data": {"people": [...], "pagination": {...}, "credits_consumed": 5}}
{"ok": false, "error": "message"}
```

Requires `APOLLO_API_KEY` in `~/tools/.env`.
