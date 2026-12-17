# MySchoolBoard synthetic MVP acceptance, 17 December 2026

Tested committed frontend revision: 390d295967b5293f63e2b3488164cf412f7959ce. No source files or authorization policies were changed for the integration run. The database was a freshly initialized, password-protected PostgreSQL 17.12 cluster bound to loopback, with synthetic data only. The unchanged repository's read-only nonce attestation passed, and all 90 exact migration checksums were verified. The cluster and temporary fixture credentials are disposable; nothing was deployed or tested against the live host.

| MVP area | Local automated evidence |
|---|---|
| Attendance corrections (UAT-04) | Correction suite passed, including exact Form Teacher and independently verified section reviewer; request/return/approve, stale and concurrent revision handling, immutable original and reviewer history, and permitted/current access. |
| Report publication (UAT-06) | Assessment/result suite passed, including report publication from independently approved source, guardian acknowledgment, student release, guardian and student denied after relationship revocation, withdrawal or lost eligibility, and incompatible cross-school access. |
| Notice delivery (notice component of UAT-08) | Notices suite passed, including independent review, pinned revision, explicit audience, outbox and retry behavior, no duplicate delivery, read/unread, withdrawal/suppression, and ordinary actor/tenant boundaries. |
| Totals | 3 suites; 48 passed. |

## Browser journeys

- **Attendance correction: PASS.** The assigned Form Teacher signed in through the UI, selected an approved register and submitted a new, reasoned correction through the form. A separate authorized section reviewer signed in and approved through the real review screen. The effective mark changed while the original remained intact; a foreign-school actor's ordinary read was denied.
- **Report publication and withdrawal: PASS.** The owner published a staged independently approved report from the UI using the parent-first policy. The guardian acknowledged through the report page; the pupil could then view the specific report, unavailable to the pupil before acknowledgment. Owner withdrawal through the UI removed the guardian and pupil's access and the pupil's card no longer rendered.
- **Notice delivery: PASS.** The synthetic school administrator submitted a notice, and a separate owner independently approved and published it using the real application HTTP endpoints. Repeated worker calls yielded exactly one inbox item without embedding source content. The synthetic student followed the actual inbox deep link in the browser and saw the released notice. Foreign access was denied, and owner withdrawal cut off the direct notice URL.

Browser setup used local headless Chromium and authenticated synthetic accounts. This is not shared UAT approval. The tests did not exercise every role-matrix row (including catalog and broader operational scenarios), dedicated HTTPS tester access, shared test-account handoff, or any production/live action.
