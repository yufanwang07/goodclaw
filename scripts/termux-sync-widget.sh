#!/data/data/com.termux/files/usr/bin/bash
# GoodClaw OAuth Sync Widget
# Syncs Claude Code tokens to GoodClaw over SSH
# Place in ~/.shortcuts/ on phone for Termux:Widget

termux-toast "Syncing GoodClaw auth..."

# Run sync on the configured GoodClaw host.
SERVER="${GOODCLAW_SERVER:-goodclaw-host}"
RESULT=$(ssh "$SERVER" '$HOME/goodclaw/scripts/sync-claude-code-auth.sh' 2>&1)
EXIT_CODE=$?

if [ $EXIT_CODE -eq 0 ]; then
    # Extract expiry time from output
    EXPIRY=$(echo "$RESULT" | grep "Token expires:" | cut -d: -f2-)

    termux-vibrate -d 100
    termux-toast "GoodClaw synced! Expires:${EXPIRY}"

    # Optional: restart goodclaw service
    ssh "$SERVER" 'systemctl --user restart goodclaw' 2>/dev/null
else
    termux-vibrate -d 300
    termux-toast "Sync failed: ${RESULT}"
fi
