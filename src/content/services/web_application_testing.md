---
order: 1
title: 'Web application testing'
label: 'Web applications'
description: 'Understand how well your application keeps customer accounts, transactions and private data separate.'
report: 'web'
finding: 'Cross-account access'
impact: 'A customer could read invoices belonging to another account. Those invoices included names and billing addresses.'
fix: 'Check account ownership on every invoice request. Add an automated test that uses two separate accounts.'
question: 'Do we need to share source code?'
answer: 'No. We can assess the application from the outside, use agreed test accounts or include a source review. The report makes clear which parts each approach covered.'
---

Before releasing a new portal or changing how people sign in, check the actions available to each user role. We agree on the journeys that matter most to your business and test whether the application enforces those boundaries.

## What we cover

### Accounts and roles

Review sign-in, password recovery and the permissions available to customers, staff and administrators.

### Business workflows

Check how the application handles sensitive actions such as billing, approvals and account changes.

### APIs and data

Review the information returned by the application and its APIs across accounts and organizations.
