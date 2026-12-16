---
order: 3
title: 'Cloud security testing'
label: 'Cloud infrastructure'
description: 'Find out who can access sensitive cloud resources and which configuration changes will reduce risk.'
report: 'cloud'
finding: 'Public file access'
impact: 'A storage folder intended for project staff allowed anyone with a link to read its files.'
fix: 'Remove public sharing and limit access to the project group. Check the effective permissions again.'
question: 'Which cloud environments can you review?'
answer: 'We scope reviews for AWS, Microsoft Azure and Google Cloud. We agree on accounts, subscriptions or projects and the access needed before the review begins.'
---

Changes to an identity policy or a shared storage rule can affect multiple environments. We review how permissions and configuration work together across the accounts and services you select.

## What we cover

### Identity and access

Review user roles, service accounts and the permissions they inherit.

### Data protection

Check storage access and sharing settings against the intended audience for each dataset.

### Infrastructure

Review network boundaries, logging and configuration across the selected environments.
