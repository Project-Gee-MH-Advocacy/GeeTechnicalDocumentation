# Contribute to Project Gee

[Try the guide](https://projectgee.com/rights) · [Choose a package](../documentation/PACKAGES.md) · [Run locally](../documentation/LOCAL_DEVELOPMENT.md)

We want people who can spot a confusing sentence, test a screen with a keyboard, check a source or make a failure reproducible. You can do any of those with a fictional example.

## Describe one moment that could work better

[Open a documentation issue](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/issues/new) if the wording, source or destination is unclear. For a code change use the issue tracker or a pull request in the [package that owns it](../documentation/PACKAGES.md). If you are unsure where to start, use this repository.

> **Example**
> I searched for “Can a lawyer help with my hearing?” I’d look for representation first, then the application form. Can we test that both appear in that order?

Include the phrase, the result you got, what you expected and why. For a change to rights information, link the official source and identify the passage and any exception that matters. If a label or interaction is the problem, describe the device and the last step that worked.

**Use fictional examples in public issues.** Leave out real cases, personal records, identifying details, credentials and private links. For personal help use [Find an advocate](https://projectgee.com/get-help).

## Submit a small change

1. Fork the relevant repository. Branch from its current default branch. The [local guide](../documentation/LOCAL_DEVELOPMENT.md) walks through a search regression from start to finish.
2. Show the existing result with a failing test or reproducible steps. Add a passing comparison so a fix for one phrase cannot silently break the other.
3. Change the smallest piece that explains the difference. Update the example, contract or diagram if its meaning changed.
4. Run the [checks for the affected package](../documentation/LOCAL_DEVELOPMENT.md#test-a-package). For a dependency change, the [assembled page check](../documentation/LOCAL_DEVELOPMENT.md#check-several-repositories-together) uses the prompts and privacy repositories. If you have only the frontend checkout, include your [public search test results](../documentation/LOCAL_DEVELOPMENT.md#preview-the-source-finder) and ask a maintainer to run that check. For a website change, check [the built readers](../documentation/LOCAL_DEVELOPMENT.md#test-both-rights-readers). For Java or shell changes, include the [repository checks](../documentation/LOCAL_DEVELOPMENT.md#verify-shell-scripts-and-java-coverage).
5. Open a pull request against the upstream repository. Show the before and after, the revision, commands and results, and any checks you could not run. GitHub Actions is paused.

A useful review answers two questions. What can the reader do now? What remains available if that step fails?

[Review standard](../documentation/standards/review-and-release.md) · [Documentation checks](../documentation/LOCAL_DEVELOPMENT.md#check-the-documentation)
