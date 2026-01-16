# Data Processing Addendum (DPA) - Dukat Voice AI SaaS

This Data Processing Addendum ("DPA") is entered into between Dukat Inc. ("Processor") and [CLIENT_LEGAL_ENTITY_NAME] ("Controller") and is incorporated into the Master Service Agreement (MSA).

## 1. Definitions
- **GDPR:** General Data Protection Regulation (EU 2016/679).
- **PHI:** Protected Health Information (under HIPAA).
- **Personal Data:** As defined by GDPR and other applicable data protection laws.

## 2. Roles and Responsibilities
- **Controller:** Client determines the purposes and means of processing Personal Data.
- **Processor:** Dukat Inc. processes Personal Data only on behalf of the Controller and in accordance with the Controller's documented instructions.

## 3. Details of Data Processing
- **Categories of Data Subjects:** Client's end-users, employees, customers, patients.
- **Categories of Personal Data:** Voice recordings, transcripts, user IDs, email addresses, IP addresses, PII (if provided by client).
- **Special Categories of Data:** Health data (PHI), financial data (PCI - if processed by AI).
- **Nature of Processing:** Collection, storage, transcription, analysis by AI agents, routing, deletion.
- **Purpose of Processing:** To provide Dukat Voice AI SaaS functionality, enhance AI model accuracy, compliance auditing, operational monitoring.
- **Duration of Processing:** As long as necessary for the provision of Services or until deletion request, subject to retention policies.

## 4. Processor Obligations
- **Instructions:** Processor shall only process Personal Data according to Controller's documented instructions.
- **Confidentiality:** Processor ensures personnel are bound by confidentiality obligations.
- **Security:** Processor implements appropriate technical and organizational security measures (`docs/compliance/gdpr-checklist.md`, `security/policies/data-encryption.md`).
- **Sub-processors:** Processor shall obtain Controller's prior written consent for any new sub-processors.
- **Data Subject Rights:** Processor assists Controller in responding to data subject requests (e.g., Right to Erasure: `backend/compliance-service/src/controllers/right_to_forgotten.ts`).
- **Data Breach Notification:** Processor notifies Controller without undue delay (within 24 hours) upon becoming aware of a Personal Data Breach.
- **Return/Deletion of Data:** Processor shall, at the choice of the Controller, delete or return all Personal Data upon termination of Services.

## 5. Data Residency
- **Regional Locality:** Client can choose the geographical region(s) for storing and processing their Personal Data, ensuring compliance with local data residency requirements.
    - **Evidence:** `databases/postgresql/replication/regional_locality.sql`.

## 6. Audit Rights
- Controller has the right to conduct audits or inspections, or to mandate audits by an independent third party, on Processor's data processing activities.

## 7. HIPAA Addendum
- If Client provides PHI, this DPA is supplemented by a Business Associate Agreement (BAA) as per HIPAA requirements (`legal/baa-template.md`).

**IN WITNESS WHEREOF,** the parties have executed this DPA as of the Effective Date.
