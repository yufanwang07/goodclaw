/**
 * Help examples shown by the Browser CLI root command.
 */
/** Core Browser CLI examples for lifecycle and inspection commands. */
export const browserCoreExamples = [
  "goodclaw browser status",
  "goodclaw browser start",
  "goodclaw browser start --headless",
  "goodclaw browser stop",
  "goodclaw browser tabs",
  "goodclaw browser open https://example.com",
  "goodclaw browser focus abcd1234",
  "goodclaw browser close abcd1234",
  "goodclaw browser screenshot",
  "goodclaw browser screenshot --full-page",
  "goodclaw browser screenshot --ref 12",
  "goodclaw browser snapshot",
  "goodclaw browser snapshot --format aria --limit 200",
  "goodclaw browser snapshot --efficient",
  "goodclaw browser snapshot --labels",
];

/** Browser CLI examples for interaction/action commands. */
export const browserActionExamples = [
  "goodclaw browser navigate https://example.com",
  "goodclaw browser resize 1280 720",
  "goodclaw browser click 12 --double",
  "goodclaw browser click-coords 120 340",
  'goodclaw browser type 23 "hello" --submit',
  "goodclaw browser press Enter",
  "goodclaw browser hover 44",
  "goodclaw browser drag 10 11",
  "goodclaw browser select 9 OptionA OptionB",
  "goodclaw browser upload /tmp/goodclaw/uploads/file.pdf",
  "goodclaw browser upload media://inbound/file.pdf",
  'goodclaw browser fill --fields \'[{"ref":"1","value":"Ada"}]\'',
  "goodclaw browser dialog --accept",
  'goodclaw browser wait --text "Done"',
  "goodclaw browser evaluate --fn '(el) => el.textContent' --ref 7",
  "goodclaw browser evaluate --fn 'const title = document.title; return title;'",
  "goodclaw browser console --level error",
  "goodclaw browser pdf",
  "goodclaw browser batch --actions-file plan.json",
  'goodclaw browser batch --actions \'[{"kind":"wait","timeMs":500},{"kind":"click","ref":"12"},{"kind":"type","ref":"23","text":"hello"}]\'',
  "goodclaw browser batch --actions-file plan.json --continue",
];
