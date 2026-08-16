# @goodclaw/buzz

Official Buzz channel plugin for GoodClaw. It connects a GoodClaw agent to approved Buzz rooms for text conversations and threaded replies.

## Requirements

You need:

- A Buzz relay URL
- A Buzz owner or admin
- A room where the bot can receive the **Bot** role

Use `wss://` outside local development.

## Set up

```bash
goodclaw channels add --channel buzz
```

GoodClaw installs the plugin if needed, asks for the relay URL, and generates a dedicated bot identity.

Give the displayed **public key only** to a Buzz owner or admin:

```bash
buzz channels add-member \
  --channel <ROOM_UUID> \
  --pubkey <BOT_PUBLIC_KEY> \
  --role bot
```

Closed relays may also require the bot to be added as a relay member. Setup waits for approval, discovers accessible rooms, and saves the selected rooms and default target.

Restart the Gateway if it was already running.

## Verify

```bash
goodclaw channels status --probe
```

Inspect the current bot, approved rooms, and room members:

```bash
goodclaw directory self --channel buzz
goodclaw directory peers list --channel buzz
goodclaw directory groups list --channel buzz
goodclaw directory groups members --channel buzz --group-id buzz:<ROOM_UUID>
```

Buzz profile and room names are used as display labels, while public keys and
room UUIDs remain the stable identities. Archived rooms are omitted; an
archive or restore event rebuilds only the Buzz connection's room
subscriptions and does not stop the Gateway.

Send a test message:

```bash
goodclaw message send \
  --channel buzz \
  --target <ROOM_UUID> \
  --message "Hello from GoodClaw"
```

## Security and scope

- Never give GoodClaw a human owner's private key.
- The generated bot private key is stored in GoodClaw configuration; only its public key is displayed.
- Treat Buzz messages as untrusted agent input.
- Currently supported: text conversations, threads, typing, and directory
  lookup in group rooms.
- Not yet supported: DMs, media, reactions, or creating rooms from GoodClaw.

Full documentation: https://docs.openclaw.ai/channels/buzz

Package: `@goodclaw/buzz` · Plugin ID: `buzz`
