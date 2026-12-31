# GeeAwsInfrastructureCDK

<!-- Project Gee navigation -->
<p align="center">
  <a href="../README.md#system-architecture">Overview</a> &nbsp;·&nbsp;
  <a href="../architecture/web-experience.md">Website</a> &nbsp;·&nbsp;
  <a href="../README.md#amazon-bedrock-and-oracle">Answer checks</a> &nbsp;·&nbsp;
  <a href="../quality/acceptance-cases.md">Testing</a> &nbsp;·&nbsp;
  <a href="../architecture/data-boundaries.md">Privacy</a> &nbsp;·&nbsp;
  <a href="../architecture/sources-and-search.md">Sources</a> &nbsp;·&nbsp;
  <a href="../README.md#packages">Packages</a>
</p>

**Isolated DEV stack** · [TypeScript source](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/165d68e6672bac81e4d7f57c948a32f3ae6418e9/lib/dev-stack.ts) · [Operator guide](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/165d68e6672bac81e4d7f57c948a32f3ae6418e9/README.md)

`GeeAgentPipelineDev` defines one private Java 17 Lambda in `ca-central-1` for fictional library scenarios.
It has no public URL, API Gateway, model permission or patient data store. The
[website architecture](../README.md#target-architecture) is a separate design.

**Verify locally**

From the package checkout, use Node.js 24, npm, Bash, OpenSSL and jq.

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm test
bash scripts/test-dev.sh
```

Installation may need network access. [Template tests](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/165d68e6672bac81e4d7f57c948a32f3ae6418e9/test/dev.test.ts) check
the function, permissions, logging and absence of public routes. [Operator tests](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/165d68e6672bac81e4d7f57c948a32f3ae6418e9/scripts/test-dev.sh)
use fake commands to exercise identity checks, digest changes and failures. Neither suite deploys to AWS.

## 1. Review a change

```mermaid
flowchart TD
    accTitle: Review the isolated DEV stack
    accDescr: Check the tested archive, environment and proposed changes before verifying a DEV deployment.
    A["Tested Java archive"] --> B{"Digest and DEV identity match?"}
    B -->|Yes| C["Review template diff"]
    C --> D{"Expected changes only?"}
    D -->|Approved| E["Deploy to DEV"]
    E --> F{"Deployed digest matches?"}
    F -->|Yes| G["Check three synthetic replies"]
    B -->|No| H["Stop and investigate"]
    D -->|No| H
    F -->|No| H
```

Synthesis converts TypeScript definitions into CloudFormation templates. Compare the result with a baseline for the
same environment. A local comparison cannot detect drift in deployed resources. The operator checks the deployed
archive and runs `map`, `unsupported` and `cancel` after a DEV deployment. Expect a cited map answer,
an unavailable result and a cancellation, respectively. Keep all three cases aligned with the
[agent contract](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/056e97e195c6c00dbe879ad7891f6b4c1d100ce5/agent/README.md).

## 2. Ownership and dependencies

Infrastructure maintainers own constructs, resource policies, environment configuration and recovery design.
Application maintainers own release artifacts and compatibility. Agree on artifact versions and required interfaces
before changing either side.

- Use TypeScript for AWS CDK only. Pin a compatible Node.js runtime, CDK CLI, TypeScript compiler,
  `aws-cdk-lib` and `constructs`. Keep the dependency lockfile under review.
- Use Bash for repeatable checks. Keep template assertions close to the CDK definitions.
- Keep the tested Java archive in the private release process. Exclude it, deployment inventories and generated
  templates from public examples. The DEV stack grants the function write access to its log group.
  Logs expire after seven days and stack deletion removes the group.

## 3. Proposed stack boundaries

For the proposed website, group resources by how they change and recover. These illustrative stacks are
outside the DEV implementation.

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

If a smoke check fails after a successful DEV update, rollback requires operator action. Restore the last
verified CDK revision and matching archive, review the diff and repeat the smoke checks. Keep a failed first
deployment isolated while investigating.

For the proposed website, pause an unexplained replacement. For an intentional migration, establish how to preserve writes, verify a restored
copy and keep older consumers working. Rolling back a template cannot reconstruct lost data.

Record the reviewed revision, environment class, expected difference, observed difference and recovery evidence.
Keep sensitive review material private. Treat a passing comparison, an isolated recovery exercise and live verification
as separate results.

---

[← Packages](../README.md#packages) &nbsp;·&nbsp; [Testing platform →](GeeTestingPlatform.md)
