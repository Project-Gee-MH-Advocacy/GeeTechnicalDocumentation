# [Replace with the exact Gee package name]

[ProjectGee.com](https://projectgee.com/) · [How Gee works](https://projectgee.com/rights/how-it-works) · [Technical documentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation#readme)

[Add a link to the relevant chapter and short links to the local example and tests.]

[Replace with one sentence naming the consumer, the task and the visible result. State the boundary this package owns.]

[Identify the owning team, support channel and current status. Label the design separately from verified behaviour.
Remove template instructions and illustrative examples before publishing.]

> **Local verification** · [Give the shortest useful command, prerequisites and expected result.]
>
> GitHub Actions is paused. Record the revision, commands and results in your review.
> Keep Actions disabled until the owner explicitly resumes it.

## 1. Run locally

### 1.1 Prerequisites

[Give supported runtime versions, dependency tools and required access. Link to the files that pin versions.
Name the repository, tested revision, working directory and synthetic fixture. Explain any network calls or costs.]

### 1.2 Quick start

[Replace the block with commands tested from a clean checkout. Use the package’s actual shell and omit unnecessary steps.]

```text
[Install dependencies from the lockfile]
[Start the local process or invoke the package with the fixture]
[Check the observable result]
```

[Replace with expected output, where to inspect it, how to stop or reset the example and the first fix if it fails.]

## 2. How it works

[Identify the entry point, main modules and external boundaries. Link to their source paths.
Explain what leaves the process, who receives it, what requires confirmation and when stored state expires.]

### 2.1 One request from start to finish

**Example only.** Replace this diagram and explanation with a real task, including one failure path.
For responsive SVGs, supply alternative text and link to the editable source or generator.

In this example the browser loads a public index once.
Search terms stay in the browser. If the index fails to load, the reader can still open the static directory.

```mermaid
sequenceDiagram
    accTitle: Local search and fallback
    accDescr: The browser downloads a public index or offers a static directory. Search terms stay local.
    actor Reader
    participant Web as Browser
    participant Host as Static host
    Reader->>Web: Open search
    Web->>Host: Request public index
    alt Index available
        Host-->>Web: Return index
        Reader->>Web: Enter search terms
        Web-->>Reader: Show local matches
    else Index unavailable
        Host-->>Web: Report failure
        Web-->>Reader: Offer static directory
    end
```

## 3. Consumer contract

[Replace with the public function, command, event or endpoint. Link to the authoritative schema or interface.
Show one copyable, synthetic input and its exact output. Include required fields, types, defaults and units where relevant.]

[Replace with access rules, side effects, compatibility guarantees and any migration steps for existing consumers.]

### 3.1 Failure behaviour

[Replace with one likely failure. Give the trigger, observable error, what state remains, whether retry is safe and
the recovery action. Distinguish an empty result from an unavailable dependency.]

## 4. Verify a change

[Give the fastest focused check and the full test command. State the expected result for success and one failure.
Include a side effect that must never occur, such as sending a search term to the host. Explain which dependencies
the test simulates and what still needs verification in a running environment.]

## 5. Operate and recover

[Explain how to identify the shipped version, check health safely and restore the previous working version.
Link to the runbook. For libraries, explain how consumers verify and revert an upgrade. For documentation,
describe how to correct an inaccurate instruction and recheck the published page.]

## 6. Make a common change

[Replace with a task a new contributor is likely to perform.]

1. [Locate the source of truth and identify any generated outputs.]
2. [Edit the relevant module, update its contract or example and regenerate outputs if needed.]
3. [Run the focused regression check and confirm the user-visible result.]
