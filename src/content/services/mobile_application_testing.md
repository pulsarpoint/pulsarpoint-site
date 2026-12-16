---
order: 2
title: 'Mobile application testing'
label: 'Mobile applications'
description: 'See how your iOS or Android app protects private information on the device and in transit.'
report: 'mobile'
finding: 'Private data in app logs'
impact: 'The mobile app recorded contact details in diagnostic logs. Anyone handling a support export could see those details.'
fix: 'Remove personal data from logs and verify the contents of a fresh support export.'
question: 'Can you review both iOS and Android?'
answer: 'Yes. We identify shared features and platform-specific behavior, then record which builds and operating systems the team reviewed.'
---

Mobile devices change hands, move between networks and collect diagnostic information. An assessment follows sensitive data through the app, from the first sign-in to sign-out and local cleanup.

## What we cover

### Device storage

Review what the app saves in caches, preferences, local databases and diagnostic files.

### Sessions and privacy

Check sign-in, sign-out and how the app uses device permissions and biometric controls.

### App connections

Review data sent between the app and its services. Agree separately on the depth of any backend assessment.
