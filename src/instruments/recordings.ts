type Kind = "step" | "ok" | "info" | "warn" | "stop" | "fix" | "ask";
export type Line = readonly [Kind, string];

/** What the installer prints when nothing is wrong. Recorded from the script itself and shortened. */
const RUN = {
  start: [["step", "Step 1 of 5: Checking this PC"], ["ok", "Windows: Windows 11 Home 25H2 (build 26200), AMD64, 16 GB memory"]],
  clock: [["ok", "Date and time are correct: 23 December 2026 14:05"]],
  server: [["ok", "officecdn.microsoft.com is reachable. Current Office version: 16.0.20625.20254"]],
  office: [["ok", "No other Office version is installed"]],
  saved: [["step", "Step 2 of 5: Looking for Office files that are already saved"]],
  space: [["ok", "Free space: drive C:\\ has 212.4 GB free, 10.1 GB needed"]],
  files: [
    ["step", "Step 3 of 5: Getting Microsoft's setup.exe and the Office files"],
    ["ok", "setup.exe 16.0.20527.20150 is signed by Microsoft Corporation"],
    ["ok", "All Office files are saved and checked (version 16.0.20625.20254)"],
  ],
  removal: [["step", "Step 4 of 5: Removing old Office versions"], ["ok", "Nothing has to be removed"]],
  install: [
    ["step", "Step 5 of 5: Installing Office Home 2024"],
    ["info", "Installing Office Home 2024 from C:\\OfficeHome2024 (attempt 1). This takes about 5 to 40 minutes."],
  ],
  end: [["step", "Office Home 2024 is installed"], ["ok", "Word is installed"], ["ok", "Excel is installed"], ["ok", "PowerPoint is installed"]],
} satisfies Record<string, readonly Line[]>;

export interface Problem {
  label: string;
  /** Where this PC makes the script say something else. An "ask" line is where it waits. */
  says: Partial<Record<keyof typeof RUN, readonly Line[]>>;
  /** What the reader does at the question, and what that puts on its line. */
  reply?: string;
  typed?: string;
  /** The script has ended at its question, so replying starts it again from the top. */
  ends?: boolean;
}

export const PROBLEMS: readonly Problem[] = [
  {
    label: "The drive is nearly full",
    reply: "Free up space, press Enter",
    says: {
      space: [
        ["warn", "Drive C:\\ has 7.3 GB free, but 10.1 GB are needed (still to download: 4.1 GB, installation: 6 GB)."],
        ["info", "What to do:"],
        ["fix", "1. Open Settings > System > Storage > Temporary files, tick what you do not need and click \"Remove files\"."],
        ["fix", "2. Empty the Recycle Bin and move large files (videos, old downloads) to another drive."],
        ["ask", "Press Enter when done, to check again. Type S to stop:"],
        ["ok", "Free space: drive C:\\ has 21.8 GB free, 10.1 GB needed"],
      ],
    },
  },
  {
    label: "There’s no internet",
    reply: "Reconnect, press Enter",
    says: {
      clock: [["ok", "Date and time look plausible: 23 December 2026 14:05 (no internet, so not compared)"]],
      server: [["warn", "officecdn.microsoft.com cannot be reached: the server name was not found (no internet, or a DNS problem)."]],
      space: [
        ["warn", "Microsoft's download server cannot be reached: the server name was not found (no internet, or a DNS problem)."],
        ["info", "What to do:"],
        ["fix", "1. Open any web page in a browser. If that fails too, restart the router and check the cable or Wi-Fi."],
        ["fix", "2. Turn off any VPN. At home, also open Settings > Network & internet > Proxy and set \"Use a proxy server\" to Off."],
        ["fix", "3. If you use a security program other than Windows Security (Norton, McAfee, Avast, ...), pause its firewall and web protection until the download is done."],
        ["fix", "4. Still not working? Use another connection, for example a phone hotspot (about 3.6 GB), or save the files on another PC and bring the folder on a USB drive."],
        ["ask", "Press Enter when done, to check again. Type S to stop:"],
        ["info", "Testing the connection again..."],
        ["ok", "Free space: drive C:\\ has 212.4 GB free, 10.1 GB needed"],
      ],
    },
  },
  {
    label: "The clock is three days off",
    reply: "Type Y for yes",
    typed: "Y",
    says: {
      clock: [
        ["warn", "The clock of this PC differs from the internet time by 4,320 minutes."],
        ["ask", "Shall Windows set the clock from the internet now?  Type Y for yes or N for no:"],
        ["ok", "Date and time are correct: 23 December 2026 14:05"],
      ],
    },
  },
  {
    label: "An older Office is installed",
    reply: "Type Y for yes",
    typed: "Y",
    says: {
      office: [
        ["warn", "This Office software is in the way. Office Home 2024 cannot be installed next to it:"],
        ["info", "-  Microsoft 365 - en-us, 64-bit"],
        ["info", "If you say yes, the script removes it later, after all new files are downloaded and checked. Only programs are removed, not your documents."],
        ["info", "Good to know: Office Home 2024 has Word, Excel, PowerPoint and OneNote. It has NO Outlook, Access or Publisher."],
        ["info", "If you may want the old Office back one day, write down its product key or Microsoft account first."],
        ["ask", "May the script remove the Office software listed above?  Type Y for yes or N for no:"],
      ],
      removal: [
        ["step", "Step 4 of 5: Removing old Office versions"],
        ["info", "Removing with Microsoft's setup.exe: Microsoft 365 - en-us"],
        ["ok", "The old Office software is removed"],
      ],
    },
  },
  {
    label: "Someone changed setup.exe",
    reply: "Run the script again",
    ends: true,
    says: {
      end: [
        ["stop", "setup.exe was not started because its signature is not valid (HashMismatch)."],
        ["info", "What to do:"],
        ["fix", "1. Run this script again to get a fresh copy. If this repeats, scan the PC with Windows Security."],
        ["info", "Error ID: SETUP-SIGNATURE"],
        ["ask", "Press Enter to open the log (to copy and send it). Type N to close:"],
      ],
    },
  },
  { label: "Nothing at all", says: {} },
];

/** Everything the script prints for this PC: up to its question, or the whole run once that is answered. */
export function transcript({ says, typed = "", ends }: Problem, answered: boolean): Line[] {
  if (answered && ends) return Object.values(RUN).flat();
  const lines: Line[] = Object.values({ ...RUN, ...says }).flat();
  const ask = lines.findIndex(([kind]) => kind === "ask");
  if (ask < 0) return lines;
  if (!answered) return lines.slice(0, ask + 1);
  return lines.map((line, i) => (i === ask ? ["ask", `${line[1]} ${typed}`] : line));
}
