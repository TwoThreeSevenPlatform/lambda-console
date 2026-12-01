import readline from "node:readline/promises";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HISTORY_SIZE = 1000;

// Prompt with persistent command history (Up/Down arrows), stored per mode
// in ~/.lambda_console_history_<mode>. Commands starting with a space are
// not saved, like bash's HISTCONTROL=ignorespace.
class Prompt {
  constructor(mode) {
    this.file =
      process.env.LAMBDA_CONSOLE_HISTFILE ||
      path.join(os.homedir(), `.lambda_console_history_${mode}`);
    const history = this.load();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      history: [...history].reverse(), // readline expects newest first
      historySize: HISTORY_SIZE,
      removeHistoryDuplicates: true,
    });
    this.rl.on("close", () => process.exit(0)); // Ctrl+D / Ctrl+C
  }

  async ask() {
    let command = "";
    while (!command.trim()) {
      command = await this.rl.question("> ");
    }
    if (!command.startsWith(" ") && command.trim() !== "exit") this.save(command);
    return command.trim();
  }

  close() {
    this.rl.removeAllListeners("close");
    this.rl.close();
  }

  load() {
    try {
      const lines = fs.readFileSync(this.file, "utf8").split("\n").filter(Boolean);
      if (lines.length > HISTORY_SIZE) {
        const kept = lines.slice(-HISTORY_SIZE);
        fs.writeFileSync(this.file, kept.join("\n") + "\n", { mode: 0o600 });
        return kept;
      }
      return lines;
    } catch {
      return [];
    }
  }

  save(command) {
    try {
      fs.appendFileSync(this.file, command + "\n", { mode: 0o600 });
    } catch {
      // History is a convenience; never break the console over it.
    }
  }
}

export default Prompt;
