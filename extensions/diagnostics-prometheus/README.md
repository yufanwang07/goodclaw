# @goodclaw/diagnostics-prometheus

Official Prometheus diagnostics exporter for GoodClaw.

This plugin exposes GoodClaw Gateway runtime metrics in Prometheus text format for Prometheus, Grafana, VictoriaMetrics, and compatible scrapers.

## Install

```bash
goodclaw plugins install @goodclaw/diagnostics-prometheus
```

Restart the Gateway after installing or updating the plugin.

## Configure

Enable the plugin and set the scrape endpoint options in `plugins.entries.diagnostics-prometheus.config`.

The full config surface, metric names, and scrape examples live in the docs:

- https://docs.openclaw.ai/gateway/prometheus

## Package

- Plugin id: `diagnostics-prometheus`
- Package: `@goodclaw/diagnostics-prometheus`
- Minimum GoodClaw host: `2026.4.25`
