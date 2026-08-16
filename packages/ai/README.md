# `@goodclaw/ai`

Reusable model API contracts, provider adapters, and streaming primitives from
GoodClaw. The package supports isolated runtime instances; importing it does not
register providers globally.

```ts
import { createLlmRuntime } from "@goodclaw/ai";
import { registerBuiltInApiProviders } from "@goodclaw/ai/providers";

const runtime = createLlmRuntime();
registerBuiltInApiProviders(runtime.registry);
```

Provider-neutral contracts, validation, diagnostics, and event streams are
available from the package root and focused subpaths such as
`@goodclaw/ai/event-stream`, `@goodclaw/ai/transports`, and
`@goodclaw/ai/validation`. No second GoodClaw runtime package is required.

Provider ids, credentials, model catalogs, retries, and failover remain
application concerns. GoodClaw supplies those policies around this package.
Host policy (request fetch guarding, secret redaction, strict-tool defaults,
provider plugin hooks, and diagnostics logging) can be injected with
`configureAiTransportHost`; the defaults are inert.

The explicit `@goodclaw/ai/internal/anthropic`, `openai`, `retry-after`,
`runtime`, and `shared` subpaths exist for the GoodClaw application itself.
They carry no semver guarantee and can change or disappear in any release; do
not depend on them outside GoodClaw.
