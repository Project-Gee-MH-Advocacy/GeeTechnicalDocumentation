# GeeAwsInfrastructureCDK

**Proposed package README · Public design example**

This package would define the AWS infrastructure that serves Project Gee. Its first responsibility is to make
a proposed infrastructure change understandable before it affects a visitor.

The public repository starts empty. The design and fictional resources below illustrate future work.
Build and deployment behaviour remain unverified.

## 1. Review a change

```mermaid
sequenceDiagram
    accTitle: From a proposed change to a review decision
    accDescr: A reviewer compares proposed templates with a baseline and requests revisions or records approval.
    actor Author
    participant CDK as CDK synthesis
    participant Diff as Template comparison
    actor Reviewer
    Author->>CDK: Provide source and synthetic configuration
    CDK-->>Diff: Produce candidate templates
    Author->>Diff: Supply the matching baseline
    Diff-->>Reviewer: Show changed resources and permissions
    alt Unexplained replacement or access change
        Reviewer-->>Author: Request a safer revision
    else Changes match the intended scope
        Reviewer-->>Author: Record the reviewed revision and evidence
    end
```

Synthesis converts TypeScript definitions into CloudFormation templates. Compare the result with a baseline for the
same environment. Inspect the difference even when the source edit looks cosmetic. A local comparison cannot detect
drift in deployed resources. Approval of this exercise makes no changes to AWS.

## 2. Ownership and dependencies

Infrastructure maintainers own constructs, resource policies, environment configuration and recovery design.
Application maintainers own release artifacts and compatibility. Agree on artifact versions and required interfaces
before changing either side.

- Use TypeScript for AWS CDK only. Pin a compatible Node.js runtime, CDK CLI, TypeScript compiler,
  `aws-cdk-lib` and `constructs`. Keep the dependency lockfile under review.
- Use Bash for repeatable checks. Keep template assertions close to the CDK definitions.
- Deliver native HTML, CSS and JavaScript from `GeeFrontendWebApplication`. Keep browser dependencies minimal.
- Keep Java services private. Refer to approved, versioned artifacts through a release interface.
  Exclude service source, deployment inventories and generated templates from public examples.

## 3. Proposed stack boundaries

Group resources by how they change and recover. The names below are illustrative.

| Stack           | Owns                                      | Change to review carefully                 |
| --------------- | ----------------------------------------- | ------------------------------------------ |
| GeeStorage      | Durable storage and retention policies    | Replacement, removal or loss of access     |
| GeeServices     | Runtime configuration and service access  | New permissions or incompatible interfaces |
| GeeSiteDelivery | Website delivery and public route mapping | A route exposing an unintended destination |

The service stack consumes storage references. The delivery stack consumes an approved site artifact and the public
service interface. Keep dependencies one-way so a routine website update can leave durable storage unchanged.

### 3.1 Environment isolation

Give development, test and production separate deployment roles, storage, keys and configuration.
Use synthetic fixtures outside production. Reject an unknown target or a reference to another environment.
Verify that a development identity cannot modify production resources. Distinct names alone cannot establish isolation.

## 4. Tabletop exercise

Suppose a contributor reorganises a construct to improve readability. The requirement is zero resource changes.
Use these fictional template differences on paper. No account, credentials or tools are needed.

1. The baseline contains one storage resource named `ExampleLibraryA`. The candidate removes it and adds
   `ExampleLibraryB` with identical properties.
2. Flag the change. CloudFormation tracks resources by logical ID within a stack. A construct path change can alter
   that ID, making a rename look like a removal and an addition.
3. Preserve the original identity and compare again. Expect the original logical ID, unchanged properties and no
   policy changes. Add a regression assertion for the durable resource.
4. Repeat with the same ID but a modified property. Check whether that property requires replacement.
   A stable ID alone cannot guarantee an in-place update.

## 5. Recovery and evidence

Pause an unexplained replacement. For an intentional migration, establish how to preserve writes, verify a restored
copy and keep older consumers working. Rolling back a template cannot reconstruct lost data.

Record the reviewed revision, environment class, expected difference, observed difference and recovery evidence.
Keep sensitive review material private. Treat a passing comparison, an isolated recovery exercise and live verification
as separate results.
