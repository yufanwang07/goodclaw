---
summary: "Generated inventory of GoodClaw plugins shipped in core, published externally, or kept source-only"
read_when:
  - You are deciding whether a plugin ships in the core npm package or installs separately
  - You are updating bundled plugin package metadata or release automation
  - You need the canonical internal vs external plugin list
title: "Plugin inventory"
---

# Plugin inventory

This page is generated from top-level `extensions/*/goodclaw.plugin.json`
manifests and the root npm package `files` exclusions. Optional `package.json`
metadata enriches package and distribution details. Regenerate it with:

```bash
pnpm plugins:inventory:gen
```

## Definitions

- **Core npm package:** built into the `goodclaw` npm package and available without a separate plugin install.
- **Official external package:** GoodClaw-maintained plugin omitted from the core npm package, kept in this official inventory, and installed on demand through ClawHub and/or npm.
- **Source checkout only:** repo-local plugin omitted from published npm artifacts and not advertised as an installable package.

Source checkouts are different from npm installs: after `pnpm install`, bundled
plugins load from `extensions/<id>` so local edits and package-local workspace
dependencies are available.

## Install a plugin

Use the install route in each entry to decide whether install is needed. Plugins
that say `included in GoodClaw` are already present in the core package.
Official external packages need one install, then a Gateway restart.

For example, Discord is an official external package:

```bash
goodclaw plugins install @goodclaw/discord
goodclaw gateway restart
goodclaw plugins inspect discord --runtime --json
```

During the launch cutover, ordinary bare package specs still install from npm.
Use `clawhub:@goodclaw/discord` or `npm:@goodclaw/discord` when you need an
explicit source. After install, follow the plugin's setup doc, such as
[Discord](/channels/discord), to add credentials and channel config. See
[Manage plugins](/plugins/manage-plugins) for update, uninstall, and publishing
commands.

Each entry lists the package, distribution route, and description.

## Core npm package

58 plugins

- **[active-memory](/plugins/reference/active-memory)** (`goodclaw`) - included in GoodClaw. Runs bounded pre-reply memory retrieval and implements per-agent Remember across conversations for eligible private conversations.

- **[admin-http-rpc](/plugins/reference/admin-http-rpc)** (`@goodclaw/admin-http-rpc`) - included in GoodClaw. GoodClaw admin HTTP RPC endpoint.

- **[alibaba](/plugins/reference/alibaba)** (`@goodclaw/alibaba-provider`) - included in GoodClaw. Adds video generation provider support.

- **[anthropic](/plugins/reference/anthropic)** (`@goodclaw/anthropic-provider`) - included in GoodClaw. Anthropic models, Claude CLI, and native Claude session catalog.

- **[azure-speech](/plugins/reference/azure-speech)** (`@goodclaw/azure-speech`) - included in GoodClaw. Azure AI Speech text-to-speech (MP3, native Ogg/Opus voice notes, PCM telephony).

- **[beam](/plugins/reference/beam)** (`@goodclaw/beam`) - included in GoodClaw. Read-only coding-session Beam receiver.

- **[bonjour](/plugins/reference/bonjour)** (`@goodclaw/bonjour`) - included in GoodClaw. Advertise the local GoodClaw gateway over Bonjour/mDNS.

- **[browser](/plugins/reference/browser)** (`@goodclaw/browser-plugin`) - included in GoodClaw. Adds agent-callable tools.

- **[canvas](/plugins/reference/canvas)** (`@goodclaw/canvas-plugin`) - included in GoodClaw. Experimental Canvas control and A2UI rendering surfaces for paired nodes.

- **[clawrouter](/plugins/reference/clawrouter)** (`@goodclaw/clawrouter`) - included in GoodClaw. Adds ClawRouter model provider support to GoodClaw.

- **[copilot-proxy](/plugins/reference/copilot-proxy)** (`@goodclaw/copilot-proxy`) - included in GoodClaw. Adds Copilot Proxy model provider support to GoodClaw.

- **[crabbox](/plugins/reference/crabbox)** (`@goodclaw/crabbox-provider`) - included in GoodClaw. Cloud worker provider backed by the Crabbox CLI.

- **[cua-computer](/plugins/reference/cua-computer)** (`@goodclaw/cua-computer`) - included in GoodClaw. Experimental CUA Driver SDK computer control for Windows and Linux node hosts.

- **[deepgram](/plugins/reference/deepgram)** (`@goodclaw/deepgram-provider`) - included in GoodClaw. Adds media understanding provider support. Adds realtime transcription provider support.

- **[device-pair](/plugins/reference/device-pair)** (`goodclaw`) - included in GoodClaw. Generate setup codes and approve device pairing requests.

- **[document-extract](/plugins/reference/document-extract)** (`@goodclaw/document-extract-plugin`) - included in GoodClaw. Extract text and fallback page images from local document attachments.

- **[elevenlabs](/plugins/reference/elevenlabs)** (`@goodclaw/elevenlabs-speech`) - included in GoodClaw. Adds media understanding provider support. Adds realtime transcription provider support. Adds text-to-speech provider support.

- **[fal](/plugins/reference/fal)** (`@goodclaw/fal-provider`) - included in GoodClaw. Adds fal model provider support to GoodClaw.

- **[file-transfer](/plugins/reference/file-transfer)** (`@goodclaw/file-transfer`) - included in GoodClaw. Fetch, list, and write files on paired nodes via dedicated node commands. Bypasses bash stdout truncation by using base64 over node.invoke for binaries up to 16 MB.

- **[github-copilot](/plugins/reference/github-copilot)** (`@goodclaw/github-copilot-provider`) - included in GoodClaw. Adds GitHub Copilot model provider support to GoodClaw.

- **[google](/plugins/reference/google)** (`@goodclaw/google-plugin`) - included in GoodClaw. Adds Google, Google Gemini CLI, Google Vertex model provider support to GoodClaw.

- **[huggingface](/plugins/reference/huggingface)** (`@goodclaw/huggingface-provider`) - included in GoodClaw. Adds Hugging Face model provider support to GoodClaw.

- **[linux-canvas](/plugins/reference/linux-canvas)** (`@goodclaw/linux-canvas`) - included in GoodClaw. Canvas rendering bridge for the GoodClaw Linux desktop app.

- **[linux-node](/plugins/reference/linux-node)** (`@goodclaw/linux-node`) - included in GoodClaw. Desktop notifications, camera capture, and location for Linux node hosts.

- **[litellm](/plugins/reference/litellm)** (`@goodclaw/litellm-provider`) - included in GoodClaw. Adds LiteLLM model provider support to GoodClaw.

- **[llm-task](/plugins/reference/llm-task)** (`@goodclaw/llm-task`) - included in GoodClaw. Generic JSON-only LLM tool for structured tasks callable from workflows.

- **[lmstudio](/plugins/reference/lmstudio)** (`@goodclaw/lmstudio-provider`) - included in GoodClaw. Adds LM Studio model provider support to GoodClaw.

- **[logbook](/plugins/reference/logbook)** (`@goodclaw/logbook`) - included in GoodClaw. Automatic work journal: captures periodic screen snapshots from a paired node and turns them into a reviewable timeline of your day.

- **[memory-core](/plugins/reference/memory-core)** (`@goodclaw/memory-core`) - included in GoodClaw. Adds agent-callable tools.

- **[memory-wiki](/plugins/reference/memory-wiki)** (`@goodclaw/memory-wiki`) - included in GoodClaw. Persistent wiki compiler and Obsidian-friendly knowledge vault for GoodClaw.

- **[microsoft](/plugins/reference/microsoft)** (`@goodclaw/microsoft-speech`) - included in GoodClaw. Adds text-to-speech provider support.

- **[microsoft-foundry](/plugins/reference/microsoft-foundry)** (`@goodclaw/microsoft-foundry`) - included in GoodClaw. Adds Microsoft Foundry model provider support to GoodClaw.

- **[migrate-claude](/plugins/reference/migrate-claude)** (`@goodclaw/migrate-claude`) - included in GoodClaw. Imports Claude Code and Claude Desktop instructions, MCP servers, skills, and safe configuration into GoodClaw.

- **[migrate-hermes](/plugins/reference/migrate-hermes)** (`@goodclaw/migrate-hermes`) - included in GoodClaw. Imports Hermes configuration, memories, skills, and supported credentials into GoodClaw.

- **[minimax](/plugins/reference/minimax)** (`@goodclaw/minimax-provider`) - included in GoodClaw. Adds MiniMax, MiniMax Portal model provider support to GoodClaw.

- **[nvidia](/plugins/reference/nvidia)** (`@goodclaw/nvidia-provider`) - included in GoodClaw. Adds NVIDIA model provider support to GoodClaw.

- **[oc-path](/plugins/reference/oc-path)** (`@goodclaw/oc-path`) - included in GoodClaw. Adds the goodclaw path CLI for oc:// workspace file addressing.

- **[ollama](/plugins/reference/ollama)** (`@goodclaw/ollama-provider`) - included in GoodClaw. Adds Ollama, Ollama Cloud model provider support to GoodClaw.

- **[onepassword](/plugins/reference/onepassword)** (`@goodclaw/onepassword`) - included in GoodClaw. 1Password SecretRef resolver and curated agent broker with approval policy and SQLite audit history.

- **[open-prose](/plugins/reference/open-prose)** (`@goodclaw/open-prose`) - included in GoodClaw. OpenProse VM skill pack with a /prose slash command.

- **[openai](/plugins/reference/openai)** (`@goodclaw/openai-provider`) - included in GoodClaw. Adds OpenAI model provider support to GoodClaw.

- **[opencode-go](/plugins/reference/opencode-go)** (`@goodclaw/opencode-go-provider`) - included in GoodClaw. Adds OpenCode Go model provider support to GoodClaw.

- **[openrouter](/plugins/reference/openrouter)** (`@goodclaw/openrouter-provider`) - included in GoodClaw. Adds OpenRouter model provider support to GoodClaw.

- **[policy](/plugins/reference/policy)** (`@goodclaw/policy`) - included in GoodClaw. Adds policy-backed doctor checks for workspace conformance.

- **[reef](/plugins/reference/reef)** (`@goodclaw/reef`) - included in GoodClaw. Guarded end-to-end encrypted claw channel.

- **[runway](/plugins/reference/runway)** (`@goodclaw/runway-provider`) - included in GoodClaw. Adds video generation provider support.

- **[senseaudio](/plugins/reference/senseaudio)** (`@goodclaw/senseaudio-provider`) - included in GoodClaw. Adds media understanding provider support.

- **[sglang](/plugins/reference/sglang)** (`@goodclaw/sglang-provider`) - included in GoodClaw. Adds SGLang model provider support to GoodClaw.

- **[talk-voice](/plugins/reference/talk-voice)** (`goodclaw`) - included in GoodClaw. Manage Talk voice selection (list/set).

- **[telegram](/plugins/reference/telegram)** (`@goodclaw/telegram`) - included in GoodClaw. Adds the Telegram channel surface for sending and receiving GoodClaw messages.

- **[together](/plugins/reference/together)** (`@goodclaw/together-provider`) - included in GoodClaw. Adds Together model provider support to GoodClaw.

- **[tts-local-cli](/plugins/reference/tts-local-cli)** (`@goodclaw/tts-local-cli`) - included in GoodClaw. Adds text-to-speech provider support.

- **[vault](/plugins/reference/vault)** (`@goodclaw/vault`) - included in GoodClaw. HashiCorp Vault SecretRef provider integration.

- **[vllm](/plugins/reference/vllm)** (`@goodclaw/vllm-provider`) - included in GoodClaw. Adds vLLM model provider support to GoodClaw.

- **[web-readability](/plugins/reference/web-readability)** (`@goodclaw/web-readability-plugin`) - included in GoodClaw. Extract readable article content from local HTML web fetch responses.

- **[webhooks](/plugins/reference/webhooks)** (`@goodclaw/webhooks`) - included in GoodClaw. Authenticated inbound webhooks that bind external automation to GoodClaw TaskFlows.

- **[workboard](/plugins/reference/workboard)** (`@goodclaw/workboard`) - included in GoodClaw. Dashboard workboard for agent-owned issues and sessions.

- **[xai](/plugins/reference/xai)** (`@goodclaw/xai-plugin`) - included in GoodClaw. Adds xAI model provider support to GoodClaw.

## Official external packages

90 plugins

- **[acpx](/plugins/reference/acpx)** (`@goodclaw/acpx`) - npm; ClawHub. GoodClaw ACP runtime backend with plugin-owned session and transport management.

- **[amazon-bedrock](/plugins/reference/amazon-bedrock)** (`@goodclaw/amazon-bedrock-provider`) - npm; ClawHub. GoodClaw Amazon Bedrock provider plugin with model discovery, embeddings, and guardrail support.

- **[amazon-bedrock-mantle](/plugins/reference/amazon-bedrock-mantle)** (`@goodclaw/amazon-bedrock-mantle-provider`) - npm; ClawHub. GoodClaw Amazon Bedrock Mantle provider plugin for OpenAI-compatible model routing.

- **[anthropic-vertex](/plugins/reference/anthropic-vertex)** (`@goodclaw/anthropic-vertex-provider`) - npm; ClawHub. GoodClaw Anthropic Vertex provider plugin for Claude models on Google Vertex AI.

- **[arcee](/plugins/reference/arcee)** (`@goodclaw/arcee-provider`) - npm; ClawHub: `clawhub:@goodclaw/arcee-provider`. Adds Arcee model provider support to GoodClaw.

- **[baseten](/plugins/reference/baseten)** (`@goodclaw/baseten-provider`) - npm; ClawHub: `clawhub:@goodclaw/baseten-provider`. GoodClaw Baseten provider plugin.

- **[brave](/plugins/reference/brave)** (`@goodclaw/brave-plugin`) - npm; ClawHub. GoodClaw Brave Search provider plugin for web search.

- **[buzz](/plugins/reference/buzz)** (`@goodclaw/buzz`) - npm; ClawHub: `clawhub:@goodclaw/buzz`. Connect GoodClaw agents to Buzz rooms.

- **[byteplus](/plugins/reference/byteplus)** (`@goodclaw/byteplus-provider`) - npm; ClawHub: `clawhub:@goodclaw/byteplus-provider`. Adds BytePlus, BytePlus Plan model provider support to GoodClaw.

- **[cerebras](/plugins/reference/cerebras)** (`@goodclaw/cerebras-provider`) - npm; ClawHub: `clawhub:@goodclaw/cerebras-provider`. Adds Cerebras model provider support to GoodClaw.

- **[chutes](/plugins/reference/chutes)** (`@goodclaw/chutes-provider`) - npm; ClawHub: `clawhub:@goodclaw/chutes-provider`. Adds Chutes model provider support to GoodClaw.

- **[clickclack](/plugins/reference/clickclack)** (`@goodclaw/clickclack`) - npm; ClawHub: `clawhub:@goodclaw/clickclack`. Adds the Clickclack channel surface for sending and receiving GoodClaw messages.

- **[cloudflare-ai-gateway](/plugins/reference/cloudflare-ai-gateway)** (`@goodclaw/cloudflare-ai-gateway-provider`) - npm; ClawHub: `clawhub:@goodclaw/cloudflare-ai-gateway-provider`. Adds Cloudflare AI Gateway model provider support to GoodClaw.

- **[codex](/plugins/reference/codex)** (`@goodclaw/codex`) - npm; ClawHub. Codex app-server harness and native session catalog.

- **[cohere](/plugins/reference/cohere)** (`@goodclaw/cohere-provider`) - npm; ClawHub: `clawhub:@goodclaw/cohere-provider`. GoodClaw Cohere provider plugin.

- **[comfy](/plugins/reference/comfy)** (`@goodclaw/comfy-provider`) - npm; ClawHub: `clawhub:@goodclaw/comfy-provider`. Adds ComfyUI model provider support to GoodClaw.

- **[copilot](/plugins/reference/copilot)** (`@goodclaw/copilot`) - npm; ClawHub: `clawhub:@goodclaw/copilot`. Registers the GitHub Copilot agent runtime.

- **[deepinfra](/plugins/reference/deepinfra)** (`@goodclaw/deepinfra-provider`) - npm; ClawHub: `clawhub:@goodclaw/deepinfra-provider`. Adds DeepInfra model provider support to GoodClaw.

- **[deepseek](/plugins/reference/deepseek)** (`@goodclaw/deepseek-provider`) - npm; ClawHub: `clawhub:@goodclaw/deepseek-provider`. Adds DeepSeek model provider support to GoodClaw.

- **[diagnostics-otel](/plugins/reference/diagnostics-otel)** (`@goodclaw/diagnostics-otel`) - npm; ClawHub: `clawhub:@goodclaw/diagnostics-otel`. GoodClaw diagnostics OpenTelemetry exporter for metrics, traces, and logs.

- **[diagnostics-prometheus](/plugins/reference/diagnostics-prometheus)** (`@goodclaw/diagnostics-prometheus`) - npm; ClawHub: `clawhub:@goodclaw/diagnostics-prometheus`. GoodClaw diagnostics Prometheus exporter for runtime metrics.

- **[diffs](/plugins/reference/diffs)** (`@goodclaw/diffs`) - npm; ClawHub. GoodClaw read-only diff viewer plugin and file renderer for agents.

- **[diffs-language-pack](/plugins/reference/diffs-language-pack)** (`@goodclaw/diffs-language-pack`) - npm; ClawHub: `clawhub:@goodclaw/diffs-language-pack`. Adds syntax highlighting for languages outside the default diffs viewer set.

- **[discord](/plugins/reference/discord)** (`@goodclaw/discord`) - npm; ClawHub. GoodClaw Discord channel plugin for channels, DMs, commands, and app events.

- **[duckduckgo](/plugins/reference/duckduckgo)** (`@goodclaw/duckduckgo-plugin`) - npm; ClawHub: `clawhub:@goodclaw/duckduckgo-plugin`. Adds web search provider support.

- **[exa](/plugins/reference/exa)** (`@goodclaw/exa-plugin`) - npm; ClawHub: `clawhub:@goodclaw/exa-plugin`. Adds web search provider support.

- **[featherless](/plugins/reference/featherless)** (`@goodclaw/featherless-provider`) - npm; ClawHub: `clawhub:@goodclaw/featherless-provider`. GoodClaw Featherless AI provider plugin.

- **[feishu](/plugins/reference/feishu)** (`@goodclaw/feishu`) - npm; ClawHub. GoodClaw Feishu/Lark channel plugin for chats and workplace tools (community maintained by @m1heng).

- **[firecrawl](/plugins/reference/firecrawl)** (`@goodclaw/firecrawl-plugin`) - npm; ClawHub: `clawhub:@goodclaw/firecrawl-plugin`. Adds agent-callable tools. Adds web fetch provider support. Adds web search provider support.

- **[fireworks](/plugins/reference/fireworks)** (`@goodclaw/fireworks-provider`) - npm; ClawHub: `clawhub:@goodclaw/fireworks-provider`. Adds Fireworks model provider support to GoodClaw.

- **[fish-audio-speech](/plugins/reference/fish-audio-speech)** (`@goodclaw/fish-audio-speech`) - npm; ClawHub: `clawhub:@goodclaw/fish-audio-speech`. Fish Audio S2.1 hosted text-to-speech with streaming, voice notes, and telephony output.

- **[gmi](/plugins/reference/gmi)** (`@goodclaw/gmi-provider`) - npm; ClawHub: `clawhub:@goodclaw/gmi-provider`. GoodClaw GMI Cloud provider plugin.

- **[google-meet](/plugins/reference/google-meet)** (`@goodclaw/google-meet`) - npm; ClawHub. GoodClaw Google Meet participant plugin for joining calls through Chrome or Twilio transports.

- **[googlechat](/plugins/reference/googlechat)** (`@goodclaw/googlechat`) - npm; ClawHub. GoodClaw Google Chat channel plugin for spaces and direct messages.

- **[gradium](/plugins/reference/gradium)** (`@goodclaw/gradium-speech`) - npm; ClawHub: `clawhub:@goodclaw/gradium-speech`. Adds text-to-speech provider support.

- **[groq](/plugins/reference/groq)** (`@goodclaw/groq-provider`) - npm; ClawHub: `clawhub:@goodclaw/groq-provider`. Adds Groq model provider support to GoodClaw.

- **[imessage](/plugins/reference/imessage)** (`@goodclaw/imessage`) - npm; ClawHub: `clawhub:@goodclaw/imessage`. Adds the iMessage channel surface for sending and receiving GoodClaw messages.

- **[inworld](/plugins/reference/inworld)** (`@goodclaw/inworld-speech`) - npm; ClawHub: `clawhub:@goodclaw/inworld-speech`. Inworld streaming text-to-speech (MP3, OGG_OPUS, PCM telephony).

- **[irc](/plugins/reference/irc)** (`@goodclaw/irc`) - npm; ClawHub: `clawhub:@goodclaw/irc`. Adds the IRC channel surface for sending and receiving GoodClaw messages.

- **[kilocode](/plugins/reference/kilocode)** (`@goodclaw/kilocode-provider`) - npm; ClawHub: `clawhub:@goodclaw/kilocode-provider`. Adds Kilocode model provider support to GoodClaw.

- **[kimi](/plugins/reference/kimi)** (`@goodclaw/kimi-provider`) - npm; ClawHub: `clawhub:@goodclaw/kimi-provider`. Adds Kimi, Kimi Coding model provider support to GoodClaw.

- **[line](/plugins/reference/line)** (`@goodclaw/line`) - npm; ClawHub. GoodClaw LINE channel plugin for LINE Bot API chats.

- **[llama-cpp](/plugins/reference/llama-cpp)** (`@goodclaw/llama-cpp-provider`) - npm; ClawHub. Managed local llama.cpp server for GGUF chat and embeddings.

- **[lobster](/plugins/reference/lobster)** (`@goodclaw/lobster`) - npm; ClawHub. Lobster workflow tool plugin for typed pipelines and resumable approvals.

- **[longcat](/plugins/reference/longcat)** (`@goodclaw/longcat-provider`) - npm; ClawHub: `clawhub:@goodclaw/longcat-provider`. GoodClaw LongCat provider plugin.

- **[matrix](/plugins/reference/matrix)** (`@goodclaw/matrix`) - ClawHub: `clawhub:@goodclaw/matrix`; npm. GoodClaw Matrix channel plugin for rooms and direct messages.

- **[mattermost](/plugins/reference/mattermost)** (`@goodclaw/mattermost`) - npm; ClawHub: `clawhub:@goodclaw/mattermost`. Adds the Mattermost channel surface for sending and receiving GoodClaw messages.

- **[memory-lancedb](/plugins/reference/memory-lancedb)** (`@goodclaw/memory-lancedb`) - npm; ClawHub. GoodClaw LanceDB-backed long-term memory plugin with auto-recall, auto-capture, and vector search.

- **[meta](/plugins/reference/meta)** (`@goodclaw/meta-provider`) - npm; ClawHub: `clawhub:@goodclaw/meta-provider`. Adds Meta model provider support to GoodClaw.

- **[mistral](/plugins/reference/mistral)** (`@goodclaw/mistral-provider`) - npm; ClawHub: `clawhub:@goodclaw/mistral-provider`. Adds Mistral model provider support to GoodClaw.

- **[moonshot](/plugins/reference/moonshot)** (`@goodclaw/moonshot-provider`) - npm; ClawHub: `clawhub:@goodclaw/moonshot-provider`. Adds Moonshot model provider support to GoodClaw.

- **[msteams](/plugins/reference/msteams)** (`@goodclaw/msteams`) - npm; ClawHub. GoodClaw Microsoft Teams channel plugin for bot conversations.

- **[mxc](/plugins/reference/mxc)** (`@goodclaw/mxc-sandbox`) - npm; ClawHub. OS-level sandboxed tool execution via MXC: runs commands in a Windows ProcessContainer with configured MXC policy files.

- **[nextcloud-talk](/plugins/reference/nextcloud-talk)** (`@goodclaw/nextcloud-talk`) - npm; ClawHub. GoodClaw Nextcloud Talk channel plugin for conversations.

- **[nostr](/plugins/reference/nostr)** (`@goodclaw/nostr`) - npm; ClawHub. GoodClaw Nostr channel plugin for NIP-04 encrypted direct messages.

- **[novita](/plugins/reference/novita)** (`@goodclaw/novita-provider`) - npm; ClawHub: `clawhub:@goodclaw/novita-provider`. Adds Novita, Novita AI, Novitaai model provider support to GoodClaw.

- **[opencode](/plugins/reference/opencode)** (`@goodclaw/opencode-provider`) - npm; ClawHub: `clawhub:@goodclaw/opencode-provider`. Adds OpenCode model provider support to GoodClaw.

- **[openshell](/plugins/reference/openshell)** (`@goodclaw/openshell-sandbox`) - npm; ClawHub. GoodClaw sandbox backend for the NVIDIA OpenShell CLI with mirrored local workspaces and SSH command execution.

- **[parallel](/tools/parallel-search)** (`@goodclaw/parallel-plugin`) - npm; ClawHub: `clawhub:@goodclaw/parallel-plugin`. Adds web search provider support.

- **[perplexity](/plugins/reference/perplexity)** (`@goodclaw/perplexity-plugin`) - npm; ClawHub: `clawhub:@goodclaw/perplexity-plugin`. Adds web search provider support.

- **[pixverse](/plugins/reference/pixverse)** (`@goodclaw/pixverse-provider`) - npm; ClawHub: `clawhub:@goodclaw/pixverse-provider`. GoodClaw PixVerse video generation provider plugin.

- **[qianfan](/plugins/reference/qianfan)** (`@goodclaw/qianfan-provider`) - npm; ClawHub: `clawhub:@goodclaw/qianfan-provider`. Adds Qianfan model provider support to GoodClaw.

- **[qqbot](/plugins/reference/qqbot)** (`@tencent-connect/goodclaw-qqbot`) - npm. GoodClaw QQ Bot channel plugin for group and direct-message workflows.

- **[qwen](/plugins/reference/qwen)** (`@goodclaw/qwen-provider`) - npm; ClawHub: `clawhub:@goodclaw/qwen-provider`. Adds Qwen, Qwen Cloud, Model Studio, DashScope, Qwen Token Plan, Bailian Token Plan model provider support to GoodClaw.

- **[raft](/plugins/reference/raft)** (`@goodclaw/raft`) - npm; ClawHub. GoodClaw Raft channel plugin for secure CLI wake bridges.

- **[searxng](/plugins/reference/searxng)** (`@goodclaw/searxng-plugin`) - npm; ClawHub: `clawhub:@goodclaw/searxng-plugin`. Adds web search provider support.

- **[signal](/plugins/reference/signal)** (`@goodclaw/signal`) - npm; ClawHub: `clawhub:@goodclaw/signal`. Adds the Signal channel surface for sending and receiving GoodClaw messages.

- **[slack](/plugins/reference/slack)** (`@goodclaw/slack`) - npm; ClawHub. GoodClaw Slack channel plugin for channels, DMs, commands, and app events.

- **[sms](/plugins/reference/sms)** (`@goodclaw/sms`) - npm; ClawHub: `clawhub:@goodclaw/sms`. Twilio SMS/MMS channel plugin for GoodClaw messages.

- **[stepfun](/plugins/reference/stepfun)** (`@goodclaw/stepfun-provider`) - npm; ClawHub: `clawhub:@goodclaw/stepfun-provider`. Adds StepFun, StepFun Plan model provider support to GoodClaw.

- **[synology-chat](/plugins/reference/synology-chat)** (`@goodclaw/synology-chat`) - npm; ClawHub. Synology Chat channel plugin for GoodClaw channels and direct messages.

- **[synthetic](/plugins/reference/synthetic)** (`@goodclaw/synthetic-provider`) - npm; ClawHub: `clawhub:@goodclaw/synthetic-provider`. Adds Synthetic model provider support to GoodClaw.

- **[tavily](/plugins/reference/tavily)** (`@goodclaw/tavily-plugin`) - npm; ClawHub: `clawhub:@goodclaw/tavily-plugin`. Adds agent-callable tools. Adds web search provider support.

- **[teams-meetings](/plugins/reference/teams-meetings)** (`@goodclaw/teams-meetings`) - npm; ClawHub: `clawhub:@goodclaw/teams-meetings`. Join Microsoft Teams meetings as a Chrome browser guest.

- **[tencent](/plugins/reference/tencent)** (`@goodclaw/tencent-provider`) - npm; ClawHub: `clawhub:@goodclaw/tencent-provider`. Adds Tencent TokenHub, Tencent Tokenplan model provider support to GoodClaw.

- **[tlon](/plugins/reference/tlon)** (`@goodclaw/tlon`) - npm; ClawHub. GoodClaw Tlon/Urbit channel plugin for chat workflows.

- **[tokenjuice](/plugins/reference/tokenjuice)** (`@goodclaw/tokenjuice`) - npm; ClawHub: `clawhub:@goodclaw/tokenjuice`. Compacts exec and bash tool results with tokenjuice reducers.

- **[twitch](/plugins/reference/twitch)** (`@goodclaw/twitch`) - npm; ClawHub. GoodClaw Twitch channel plugin for chat and moderation workflows.

- **[venice](/plugins/reference/venice)** (`@goodclaw/venice-provider`) - npm; ClawHub: `clawhub:@goodclaw/venice-provider`. Adds Venice model provider support to GoodClaw.

- **[vercel-ai-gateway](/plugins/reference/vercel-ai-gateway)** (`@goodclaw/vercel-ai-gateway-provider`) - npm; ClawHub: `clawhub:@goodclaw/vercel-ai-gateway-provider`. Adds Vercel AI Gateway model provider support to GoodClaw.

- **[voice-call](/plugins/reference/voice-call)** (`@goodclaw/voice-call`) - npm; ClawHub. GoodClaw voice-call plugin for Twilio, Telnyx, and Plivo phone calls.

- **[volcengine](/plugins/reference/volcengine)** (`@goodclaw/volcengine-provider`) - npm; ClawHub: `clawhub:@goodclaw/volcengine-provider`. Adds Volcengine, Volcengine Plan model provider support to GoodClaw.

- **[voyage](/plugins/reference/voyage)** (`@goodclaw/voyage-provider`) - npm; ClawHub: `clawhub:@goodclaw/voyage-provider`. Adds embedding provider support, including memory search.

- **[vydra](/plugins/reference/vydra)** (`@goodclaw/vydra-provider`) - npm; ClawHub: `clawhub:@goodclaw/vydra-provider`. Adds Vydra model provider support to GoodClaw.

- **[whatsapp](/plugins/reference/whatsapp)** (`@goodclaw/whatsapp`) - ClawHub: `clawhub:@goodclaw/whatsapp`; npm. GoodClaw WhatsApp channel plugin for WhatsApp Web chats.

- **[xiaomi](/plugins/reference/xiaomi)** (`@goodclaw/xiaomi-provider`) - npm; ClawHub: `clawhub:@goodclaw/xiaomi-provider`. Adds Xiaomi, Xiaomi Token Plan model provider support to GoodClaw.

- **[zai](/plugins/reference/zai)** (`@goodclaw/zai-provider`) - npm; ClawHub: `clawhub:@goodclaw/zai-provider`. Adds Z.AI model provider support to GoodClaw.

- **[zalo](/plugins/reference/zalo)** (`@goodclaw/zalo`) - npm; ClawHub. GoodClaw Zalo channel plugin for bot and webhook chats.

- **[zalouser](/plugins/reference/zalouser)** (`@goodclaw/zalouser`) - npm; ClawHub. GoodClaw Zalo Personal Account plugin via native zca-js integration.

- **[zoom-meetings](/plugins/reference/zoom-meetings)** (`@goodclaw/zoom-meetings`) - npm; ClawHub: `clawhub:@goodclaw/zoom-meetings`. Join Zoom meetings as a Chrome browser guest.

## Source checkout only

2 plugins

- **[qa-channel](/plugins/reference/qa-channel)** (`@goodclaw/qa-channel`) - source checkout only. Adds the QA Channel surface for sending and receiving GoodClaw messages.

- **[qa-lab](/plugins/reference/qa-lab)** (`@goodclaw/qa-lab`) - source checkout only. GoodClaw QA lab plugin with private debugger UI and scenario runner.
