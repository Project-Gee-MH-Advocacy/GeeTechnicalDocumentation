# Diagram artwork

The [Project Gee shield](gee-shield.svg) comes from the [Project Gee homepage](https://projectgee.com/).
The README banner and both system maps embed the same shield and use the site's two-colour wordmark.
To update all three, run `node documentation/scripts/topology.mjs` from the repository root,
then run `node documentation/scripts/check-docs.mjs --refresh-images`.

The map uses [three AI-generated portraits](../scripts/portraits.json) of fictional adults.
The generator embeds a single JPEG strip and frames each face separately.
Keep the order of the role names and the portraits in sync.

AWS Architecture Icons © Amazon.com, Inc. or its affiliates. All rights reserved.
The unmodified PNGs come from [AWS Icons for PlantUML](https://github.com/awslabs/aws-icons-for-plantuml/tree/e26e2c05daf8b6bc4c764669fc2be04c314ccb8c/dist)
under the [Creative Commons Attribution-NoDerivatives 2.0 licence](https://creativecommons.org/licenses/by-nd/2.0/).
See [upstream terms](https://github.com/awslabs/aws-icons-for-plantuml/blob/e26e2c05daf8b6bc4c764669fc2be04c314ccb8c/LICENSE)
and the [AWS Architecture Icons page](https://aws.amazon.com/architecture/icons/).

[The local manifest](../scripts/aws-icons.json) records each original path, Git blob ID and base64 PNG.
The generator embeds the bytes so a reader can open the diagram offline. The Bedrock service icon covers
Knowledge Bases. Service Quotas uses the AWS Management and Governance category icon because this set has
no separate Service Quotas artwork. Every service has a visible text label.

The [AWS system map](../scripts/topology.mjs) reuses the AWS logo from the [existing mark](hosted-on-aws.svg)
and embeds one copy of each service icon per SVG. The AWS logo belongs to Amazon Web Services.
The separate [flow diagrams](../scripts/system-architecture.mjs) preserve the earlier walkthrough.

[System map](../../README.md#system-architecture) · [AWS inventory](../architecture/aws.md)
