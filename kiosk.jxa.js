#!/usr/bin/osascript -l JavaScript
// Launch Chrome in kiosk mode for an arbitrary URL using the shared /tmp/kiosk profile.
const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profileDir = "/tmp/kiosk";

const app = Application.currentApplication();
app.includeStandardAdditions = true;

const escape = (val) => `'${String(val).replace(/'/g, `'\\''`)}'`;

const normalizeUrl = (val) => {
  const trimmed = (val || "").trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const promptForUrl = () => {
  try {
    const response = app.displayDialog("Enter a URL to open in a Chrome kiosk window:", {
      defaultAnswer: "https://",
      buttons: ["Cancel", "Open"],
      defaultButton: "Open",
    });
    return response.textReturned;
  } catch (e) {
    return "";
  }
};

const launch = (url) => {
  const cmd = [
    escape(chromePath),
    "--kiosk",
    `--app=${escape(url)}`,
    "--no-first-run",
    "--disable-restore-session-state",
    `--user-data-dir=${escape(profileDir)}`,
  ].join(" ");
  app.doShellScript(`[ -x ${escape(chromePath)} ]`);
  // Detach Chrome so the script (and dialog) can exit immediately.
  app.doShellScript(`${cmd} >/dev/null 2>&1 &`);
};

function main(argv) {
  const candidate = argv && argv.length ? String(argv[0]) : promptForUrl();
  const url = normalizeUrl(candidate);
  if (!url) return;
  launch(url);
}

// Entry points for Script Editor / osascript.
function run(argv) {
  return main(argv);
}

// Handles `open -a Kiosk https://example.com`
function open(paths) {
  const items = (paths || []).map(String);
  return main(items);
}
