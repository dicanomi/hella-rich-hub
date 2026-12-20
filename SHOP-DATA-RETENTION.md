# HELLA.RICH shop data retention

Owner: Jeffrey Willis, California. Contact: hello@hella.rich.
Approved retention: 12 calendar months from receipt for shop availability requests and customer-care messages. Effective December 20, 2026.

## Current preview and review process

As of homepage-v1.4.5 the shop has no email form or availability submission workflow. Earlier requests and voluntary emails retain their existing 12-month rule. No new automated deletion backend was activated.

An ordinary private Google Calendar reminder runs Sundays at 7 AM America/Los_Angeles, beginning December 27, 2026. Its description contains the complete deletion checklist, so this process is independent of Codex or any LLM. The earlier Codex automation was deleted. Deletion itself remains a manual administrator task; the Formspree archive requires administrator sign-in. The portable calendar file and current process notes are in the project workspace output/shop-retention/.

## Scope and classification

- Formspree form xkoezagn is shared with the site's contact form. Only shop availability and shop customer-care submissions belong to this policy. Do not delete the whole form or indiscriminately purge all submissions by age.
- Verified availability requests contain the shop source marker or the exact HELLA.RICH / Availability request subject. Inspect source and content to confirm classification.
- Gmail label HELLA.RICH/Shop requests (Label_14) groups verified customer records and corresponding sent replies. Manually classify direct customer-care email. Use HELLA.RICH/Retention hold (Label_15) only for documented legal retention requirements.
- Supplier, factory, legal-clinic, trademark, financial, business/client and unrelated site contact records are excluded. An email address or brand name alone is never enough to classify a customer request.

## Deletion procedure

1. Calculate today's date minus 12 calendar months in America/Los_Angeles. Review individual submissions/messages received on or before the cutoff, plus those reaching their 12-month expiry within the next seven days. Schedule approaching-expiry records for deletion by their due date. Do not use a rolling 365-day approximation. Do not reset a message's expiry just because a later reply arrives.
2. In Formspree, inspect eligible shop submissions by date and source. In Gmail, check the labelled customer records and verified matching notifications/replies, including Archive, Sent and Spam. Check any customer-data exports, attachments or copies previously created. The initial connected-Gmail search found no matching availability notifications before December 20, 2025; this does not prove the Formspree archive is empty.
3. Exclude documented legal holds. Ambiguous messages require Jeffrey's review. Do not delete mixed-content threads in bulk.
4. Jeffrey confirms eligible records. Delete the individual Formspree submissions and corresponding active email records and attachments. Obtain action-time confirmation for permanent deletion. If email is moved to Trash, record that it is not yet permanently erased; follow the provider's recovery/expiry behavior. Never empty unrelated Trash or delete the form itself.
5. For customer-owned deletion requests, verify identity proportionately through the original email address and follow the request separately from the routine schedule. Do not request identification documents by default.
6. Record the run date, cutoff, counts deleted per system, counts on hold, unresolved blockers and completion status. Do not log customer emails, names, message content or full request IDs. A reminder or queued deletion is not completed cleanup.
7. If access is unavailable or any cleanup is overdue, notify Jeffrey. Do not silently mark the run successful. Provider-managed backups and security logs follow their own retention practices and should not be represented as instantly purged.

## Current status

- Google Calendar weekly review reminder: active; no LLM automation.
- Gmail classification labels: created and verified.
- Formspree unattended deletion: not configured; administrator access is required for cleanup.
- No customer messages were deleted during setup.
- Public policy states the 12-month rule and active-record scope; it does not claim automatic deletion or blanket legal certification.

## Recheck triggers

Re-audit policies and consent before adding payments, email marketing, analytics, advertising pixels, session replay or new data recipients. Review this procedure after changes in providers or applicable law, and verify the scheduled task remains active.
