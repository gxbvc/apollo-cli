import { Command } from "commander";
import { setPretty } from "./output.js";

const program = new Command();

program
  .name("apollo-cli")
  .description("CLI for Apollo.io prospect search, enrichment, and lead management")
  .version("0.1.0")
  .option("--pretty", "Human-readable formatted output")
  .hook("preAction", () => {
    if (program.opts().pretty) setPretty(true);
  });

// --- me ---
program
  .command("me")
  .description("Current user info and usage")
  .action(async () => {
    const { me } = await import("./commands/me.js");
    await me();
  });

// --- people ---
const people = program.command("people").description("Search and enrich people");

people
  .command("search")
  .description("Search people by title, location, company, etc.")
  .option("--titles <titles>", "Comma-separated job titles")
  .option("--location <location>", "Comma-separated locations")
  .option("--industries <industries>", "Comma-separated industry tag IDs")
  .option("--company-size <ranges>", "Employee count ranges (e.g. '1,10')")
  .option("--seniority <levels>", "Comma-separated seniority levels")
  .option("--domains <domains>", "Organization domains")
  .option("--keywords <keywords>", "Keyword search")
  .option("--page <n>", "Page number", "1")
  .option("--limit <n>", "Results per page (max 100)", "25")
  .option("--reveal-personal-emails", "Include personal emails")
  .option("--reveal-phones", "Include phone numbers")
  .action(async (opts) => {
    const { searchPeople } = await import("./commands/people.js");
    await searchPeople(opts);
  });

people
  .command("enrich")
  .description("Enrich a person by email/name/domain")
  .option("--email <email>", "Email address")
  .option("--first-name <name>", "First name")
  .option("--last-name <name>", "Last name")
  .option("--domain <domain>", "Organization domain")
  .option("--reveal-personal-emails", "Include personal emails")
  .option("--reveal-phones", "Include phone numbers")
  .action(async (opts) => {
    const { enrichPerson } = await import("./commands/people.js");
    await enrichPerson(opts);
  });

people
  .command("bulk-enrich")
  .description("Enrich up to 10 people by email")
  .requiredOption("--emails <emails>", "Comma-separated email addresses")
  .option("--reveal-personal-emails", "Include personal emails")
  .option("--reveal-phones", "Include phone numbers")
  .action(async (opts) => {
    const { bulkEnrichPeople } = await import("./commands/people.js");
    await bulkEnrichPeople(opts.emails, opts);
  });

people
  .command("get <id>")
  .description("Get a person by Apollo ID")
  .action(async (id) => {
    const { getPerson } = await import("./commands/people.js");
    await getPerson(id);
  });

// --- orgs ---
const orgs = program.command("orgs").description("Search and enrich organizations");

orgs
  .command("search")
  .description("Search organizations")
  .option("--name <name>", "Organization name")
  .option("--location <location>", "Comma-separated locations")
  .option("--domains <domains>", "Organization domains")
  .option("--page <n>", "Page number", "1")
  .option("--limit <n>", "Results per page (max 100)", "25")
  .action(async (opts) => {
    const { searchOrgs } = await import("./commands/orgs.js");
    await searchOrgs(opts);
  });

orgs
  .command("enrich")
  .description("Enrich an organization by domain")
  .requiredOption("--domain <domain>", "Organization domain")
  .action(async (opts) => {
    const { enrichOrg } = await import("./commands/orgs.js");
    await enrichOrg(opts.domain);
  });

// --- lists ---
const lists = program.command("lists").description("Manage labels/lists");

lists
  .command("list", { isDefault: true })
  .description("List all labels")
  .action(async () => {
    const { listLists } = await import("./commands/lists.js");
    await listLists();
  });

lists
  .command("create")
  .description("Create a new list")
  .requiredOption("--name <name>", "List name")
  .action(async (opts) => {
    const { createList } = await import("./commands/lists.js");
    await createList(opts.name);
  });

lists
  .command("contacts <listId>")
  .description("Get contacts in a list")
  .option("--limit <n>", "Results per page", "25")
  .option("--page <n>", "Page number", "1")
  .action(async (listId, opts) => {
    const { listContacts } = await import("./commands/lists.js");
    await listContacts(listId, opts);
  });

// --- contacts ---
const contacts = program.command("contacts").description("Manage CRM contacts");

contacts
  .command("search")
  .description("Search saved contacts")
  .option("--q <query>", "Search query")
  .option("--page <n>", "Page number", "1")
  .option("--limit <n>", "Results per page", "25")
  .action(async (opts) => {
    const { searchContacts } = await import("./commands/contacts.js");
    await searchContacts(opts);
  });

contacts
  .command("create")
  .description("Create a contact")
  .requiredOption("--email <email>", "Email address")
  .option("--first-name <name>", "First name")
  .option("--last-name <name>", "Last name")
  .option("--title <title>", "Job title")
  .option("--organization-name <name>", "Organization name")
  .action(async (opts) => {
    const { createContact } = await import("./commands/contacts.js");
    await createContact(opts);
  });

// --- sequences ---
const sequences = program.command("sequences").description("Manage email sequences");

sequences
  .command("list")
  .description("List email sequences")
  .action(async () => {
    const { listSequences } = await import("./commands/sequences.js");
    await listSequences();
  });

sequences
  .command("get <id>")
  .description("Get sequence details")
  .action(async (id) => {
    const { getSequence } = await import("./commands/sequences.js");
    await getSequence(id);
  });

sequences
  .command("add-contacts <sequenceId>")
  .description("Add contacts to a sequence")
  .requiredOption("--contact-ids <ids>", "Comma-separated contact IDs")
  .action(async (sequenceId, opts) => {
    const { addContactsToSequence } = await import("./commands/sequences.js");
    await addContactsToSequence(sequenceId, opts.contactIds);
  });

program.parse();
