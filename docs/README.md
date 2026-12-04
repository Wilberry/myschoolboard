# Documentation Index

Phase 10: [engineering analysis, architecture and next work packages](quality/PHASE10_ENGINEERING_ANALYSIS_20261106.md) — analysis only, not implementation acceptance.

Published integration candidate and evidence: [Phase 10–12 publication review](quality/PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md). PR #114 merged the candidate at `33e391014c9bc7b6600501267fcb753c10285247`; its GitHub Actions job did not start because of an account billing lock. PR #116 merged the finance request-body hardening; current `main` is `f142a68657731a5ee51f60524858f52161793fc8`. Actions did not run and are not required for MVP Deployment. Phases 10–11 remain partial and Phase 12 is not production-ready.

MVP UAT readiness and role-based plan: [MVP UAT plan](quality/MVP_USER_ACCEPTANCE_TEST_PLAN_20261203.md). It remains proposed and unexecuted; MVP Deployment is not provisioned and no user-accessible URL is available.

This folder is the canonical documentation set for the MySchoolBoard project.

## Documentation map

### Project and governance

- [project/REPOSITORY_BASELINE.md](project/REPOSITORY_BASELINE.md) — verified repository baseline and current state
- [project/PRODUCT_CHARTER.md](project/PRODUCT_CHARTER.md) — product vision, business goals, and principles
- [project/SCOPE_AND_NON_GOALS.md](project/SCOPE_AND_NON_GOALS.md) — in-scope and out-of-scope statements
- [project/GLOSSARY.md](project/GLOSSARY.md) — common terminology
- [project/ASSUMPTIONS_AND_CONSTRAINTS.md](project/ASSUMPTIONS_AND_CONSTRAINTS.md) — assumptions, constraints, and explicit decisions
- [project/DECISION_LOG.md](project/DECISION_LOG.md) — material decisions and unresolved matters
- [project/STANDING_DEVELOPMENT_MANDATE.md](project/STANDING_DEVELOPMENT_MANDATE.md) — D-023 standing authority for roadmap-led development and narrow approval exceptions
- [project/PRODUCT_DECISIONS_FOR_APPROVAL.md](project/PRODUCT_DECISIONS_FOR_APPROVAL.md) — development policy defaults, configurable choices, and decisions reserved for owner review
- [project/RISK_REGISTER.md](project/RISK_REGISTER.md) — product, technical, security, and delivery risks

### Requirements and quality

- [quality/PHASE2_ACCEPTANCE_MATRIX.md](quality/PHASE2_ACCEPTANCE_MATRIX.md) — Phase 2 tenant, identity, and session security acceptance gates and evidence plan
- [quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md](quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md) — Phase 10 source-event recipient contracts, verification controls, browser evidence and D-064 pending audiences
- [quality/PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md](quality/PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md) — final local candidate, verification, source-recipient audit, and remaining business/operational approvals
- [quality/MVP_USER_ACCEPTANCE_TEST_PLAN_20261203.md](quality/MVP_USER_ACCEPTANCE_TEST_PLAN_20261203.md) — non-production MVP readiness gates, synthetic accounts, role-based UAT scenarios, and deferred requirements; proposed, not executed
- [quality/PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md](quality/PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md) — Phase 11 retention deployment, monitoring, restart and safe-operator requirements; no production schedule approved
- [quality/PHASE11_RETENTION_TELEMETRY_CANDIDATE_20261113.md](quality/PHASE11_RETENTION_TELEMETRY_CANDIDATE_20261113.md) — verified local-only structured retention run outcomes; not production monitoring or a scheduler
- [quality/PHASE11_RETENTION_OPERATOR_CLI_E2E_CANDIDATE_20261113.md](quality/PHASE11_RETENTION_OPERATOR_CLI_E2E_CANDIDATE_20261113.md) — authenticated local disposable-database operator CLI acceptance; production scheduling and operations remain unverified
- [quality/PHASE11_RETENTION_CLI_FAILURE_RETRY_CANDIDATE_20261114.md](quality/PHASE11_RETENTION_CLI_FAILURE_RETRY_CANDIDATE_20261114.md) — local disposable-database transactional failure, fresh-process retry and replay evidence; not production crash/restart acceptance

- [requirements/FUNCTIONAL_REQUIREMENTS.md](requirements/FUNCTIONAL_REQUIREMENTS.md) — functional requirement catalog
- [requirements/NON_FUNCTIONAL_REQUIREMENTS.md](requirements/NON_FUNCTIONAL_REQUIREMENTS.md) — measurable quality and platform targets
- [requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md](requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md) — requirement-to-implementation traceability
- [requirements/ACCEPTANCE_CRITERIA.md](requirements/ACCEPTANCE_CRITERIA.md) — acceptance-focused criteria
- [requirements/CONFIGURATION_CATALOG.md](requirements/CONFIGURATION_CATALOG.md) — configurable policies and defaults

### Product and user experience

- [product/USER_PERSONAS.md](product/USER_PERSONAS.md) — people, roles, expectations, and operating context
- [product/USER_JOURNEYS.md](product/USER_JOURNEYS.md) — major business workflows
- [product/FEATURE_CATALOG.md](product/FEATURE_CATALOG.md) — feature and module list
- [product/NAVIGATION_AND_DASHBOARDS.md](product/NAVIGATION_AND_DASHBOARDS.md) — dashboard and navigation requirements
- [product/NOTIFICATIONS_AND_EVENTS.md](product/NOTIFICATIONS_AND_EVENTS.md) — notification model
- [product/REPORTING_AND_EXPORTS.md](product/REPORTING_AND_EXPORTS.md) — reporting and export expectations
- [product/ACCESSIBILITY_AND_RESPONSIVE_UX.md](product/ACCESSIBILITY_AND_RESPONSIVE_UX.md) — usability and accessibility standards

### Authorization and governance

- [authorization/ROLES_AND_RESPONSIBILITIES.md](authorization/ROLES_AND_RESPONSIBILITIES.md) — role definitions
- [authorization/PERMISSIONS_MATRIX.md](authorization/PERMISSIONS_MATRIX.md) — matrix covering sensitive operations
- [authorization/AUTHORIZATION_RULES.md](authorization/AUTHORIZATION_RULES.md) — precedence and conflict resolution
- [authorization/APPROVAL_AND_PUBLICATION_WORKFLOWS.md](authorization/APPROVAL_AND_PUBLICATION_WORKFLOWS.md) — review and approval flows

### Architecture and operations

- [architecture/SYSTEM_OVERVIEW.md](architecture/SYSTEM_OVERVIEW.md) — system context and module layout
- [architecture/ARCHITECTURE_DECISION_RECORDS.md](architecture/ARCHITECTURE_DECISION_RECORDS.md) — architecture decisions and unresolved choices
- [architecture/PHASE_1_ENGINEERING_PLAN.md](architecture/PHASE_1_ENGINEERING_PLAN.md) — approved local foundation, implementation evidence, and remaining Phase 1 gates
- [architecture/MULTI_TENANCY.md](architecture/MULTI_TENANCY.md) — tenant boundary model and isolation controls
- [architecture/MODULE_BOUNDARIES.md](architecture/MODULE_BOUNDARIES.md) — module boundaries and responsibilities
- [architecture/DATA_FLOW_DIAGRAMS.md](architecture/DATA_FLOW_DIAGRAMS.md) — key flow diagrams
- [architecture/INTEGRATIONS.md](architecture/INTEGRATIONS.md) — third-party integrations
- [architecture/DEPLOYMENT_AND_ENVIRONMENTS.md](architecture/DEPLOYMENT_AND_ENVIRONMENTS.md) — deployment model and environment boundaries
- [architecture/SCALABILITY_AND_RELIABILITY.md](architecture/SCALABILITY_AND_RELIABILITY.md) — platform scaling and reliability model

### Data model and persistence

- [database/DATA_MODEL.md](database/DATA_MODEL.md) — logical model overview
- [database/ENTITY_RELATIONSHIP_DIAGRAM.md](database/ENTITY_RELATIONSHIP_DIAGRAM.md) — ER diagram
- [database/DATA_DICTIONARY.md](database/DATA_DICTIONARY.md) — entity and field dictionary
- [database/CONSTRAINTS_AND_INVARIANTS.md](database/CONSTRAINTS_AND_INVARIANTS.md) — required invariants
- [database/MIGRATION_AND_SEEDING_POLICY.md](database/MIGRATION_AND_SEEDING_POLICY.md) — migration rules and seed policy
- [database/RETENTION_AND_DELETION_POLICY.md](database/RETENTION_AND_DELETION_POLICY.md) — retention and deletion lifecycle
- [database/BACKUP_AND_RECOVERY.md](database/BACKUP_AND_RECOVERY.md) — backup and restore strategy

### Functional modules

- [modules/PLATFORM_ADMINISTRATION.md](modules/PLATFORM_ADMINISTRATION.md)
- [modules/TENANTS_AND_SUBSCRIPTIONS.md](modules/TENANTS_AND_SUBSCRIPTIONS.md)
- [modules/SCHOOL_SETUP_AND_ACADEMIC_STRUCTURE.md](modules/SCHOOL_SETUP_AND_ACADEMIC_STRUCTURE.md)
- [modules/ADMISSIONS_AND_STUDENT_RECORDS.md](modules/ADMISSIONS_AND_STUDENT_RECORDS.md)
- [modules/STAFF_AND_TEACHER_ASSIGNMENTS.md](modules/STAFF_AND_TEACHER_ASSIGNMENTS.md)
- [modules/ATTENDANCE.md](modules/ATTENDANCE.md)
- [modules/LESSON_NOTES_AND_SCHEMES_OF_WORK.md](modules/LESSON_NOTES_AND_SCHEMES_OF_WORK.md)
- [modules/ASSIGNMENTS_AND_E_LIBRARY.md](modules/ASSIGNMENTS_AND_E_LIBRARY.md)
- [modules/ASSESSMENTS_AND_CBT.md](modules/ASSESSMENTS_AND_CBT.md)
- [modules/RESULTS_AND_REPORT_CARDS.md](modules/RESULTS_AND_REPORT_CARDS.md)
- [modules/TIMETABLES_AND_CALENDAR.md](modules/TIMETABLES_AND_CALENDAR.md)
- [modules/FEES_AND_PAYMENTS.md](modules/FEES_AND_PAYMENTS.md)
- [modules/ANNOUNCEMENTS_AND_COMMUNICATION.md](modules/ANNOUNCEMENTS_AND_COMMUNICATION.md)
- [modules/PARENT_AND_STUDENT_PORTALS.md](modules/PARENT_AND_STUDENT_PORTALS.md)
- [modules/TRASH_AND_RECOVERY.md](modules/TRASH_AND_RECOVERY.md)
- [modules/AUDIT_AND_NOTIFICATIONS.md](modules/AUDIT_AND_NOTIFICATIONS.md)

### Security and quality

- [security/DEPENDENCY_ADVISORY_ASSESSMENT.md](security/DEPENDENCY_ADVISORY_ASSESSMENT.md) — current dependency advisory evidence, exposure assessment, and remediation decision
- [security/SECURITY_REQUIREMENTS.md](security/SECURITY_REQUIREMENTS.md)
- [security/THREAT_MODEL.md](security/THREAT_MODEL.md)
- [security/PRIVACY_AND_DATA_PROTECTION.md](security/PRIVACY_AND_DATA_PROTECTION.md)
- [security/AUTHENTICATION_AND_SESSION_MANAGEMENT.md](security/AUTHENTICATION_AND_SESSION_MANAGEMENT.md)
- [security/FILE_UPLOAD_AND_STORAGE_SECURITY.md](security/FILE_UPLOAD_AND_STORAGE_SECURITY.md)
- [security/QR_VERIFICATION_SECURITY.md](security/QR_VERIFICATION_SECURITY.md)
- [security/SECRETS_AND_CONFIGURATION.md](security/SECRETS_AND_CONFIGURATION.md)
- [security/INCIDENT_RESPONSE.md](security/INCIDENT_RESPONSE.md)

- [quality/LOCAL_CI_RUNBOOK.md](quality/LOCAL_CI_RUNBOOK.md) — locally execute the unchanged GitHub CI workflow using the disposable test database when hosted runners are unavailable
- [quality/PHASE8_PR65_AUTHENTICATED_BROWSER_ACCEPTANCE.md](quality/PHASE8_PR65_AUTHENTICATED_BROWSER_ACCEPTANCE.md) — Phase 8 authenticated-browser matrix and dated execution evidence
- [quality/TEST_STRATEGY.md](quality/TEST_STRATEGY.md)
- [quality/TEST_CASE_CATALOG.md](quality/TEST_CASE_CATALOG.md)
- [quality/SECURITY_TESTING.md](quality/SECURITY_TESTING.md)
- [quality/PERFORMANCE_AND_LOAD_TESTING.md](quality/PERFORMANCE_AND_LOAD_TESTING.md)
- [quality/DEFINITION_OF_DONE.md](quality/DEFINITION_OF_DONE.md)
- [quality/RELEASE_CHECKLIST.md](quality/RELEASE_CHECKLIST.md)
- [quality/DOCUMENTATION_AND_REQUIREMENTS_AUDIT.md](quality/DOCUMENTATION_AND_REQUIREMENTS_AUDIT.md)

### Engineering and roadmap

- [engineering/TECHNOLOGY_DECISIONS.md](engineering/TECHNOLOGY_DECISIONS.md)
- [engineering/CODING_AND_REPOSITORY_STANDARDS.md](engineering/CODING_AND_REPOSITORY_STANDARDS.md)
- [engineering/API_AND_CONTRACT_STANDARDS.md](engineering/API_AND_CONTRACT_STANDARDS.md)
- [engineering/ERROR_HANDLING_AND_LOGGING.md](engineering/ERROR_HANDLING_AND_LOGGING.md)
- [engineering/DEVELOPMENT_WORKFLOW.md](engineering/DEVELOPMENT_WORKFLOW.md)
- [engineering/CODE_AGENT_PROTOCOL.md](engineering/CODE_AGENT_PROTOCOL.md)

- [roadmap/IMPLEMENTATION_ROADMAP.md](roadmap/IMPLEMENTATION_ROADMAP.md)
- [roadmap/PHASE_DEPENDENCIES.md](roadmap/PHASE_DEPENDENCIES.md)
- [roadmap/MILESTONE_CHECKLIST.md](roadmap/MILESTONE_CHECKLIST.md)
- [roadmap/CURRENT_STATUS.md](roadmap/CURRENT_STATUS.md)
- [roadmap/BLOCKERS_AND_OPEN_QUESTIONS.md](roadmap/BLOCKERS_AND_OPEN_QUESTIONS.md)

## Canonical source policy

- [requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md](requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md) is the canonical requirement ledger.
- [project/DECISION_LOG.md](project/DECISION_LOG.md) is the canonical decision record.
- [architecture/ARCHITECTURE_DECISION_RECORDS.md](architecture/ARCHITECTURE_DECISION_RECORDS.md) is the technical architecture decision record.
- [authorization/PERMISSIONS_MATRIX.md](authorization/PERMISSIONS_MATRIX.md) is the canonical permission map.
- [database/DATA_MODEL.md](database/DATA_MODEL.md) is the canonical logical data model.
