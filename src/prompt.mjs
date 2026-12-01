import readline from "node:readline/promises";

// Prompt with in-session command history (Up/Down arrows). History lives
// only in memory and is discarded when the console exits; nothing is
// written to disk, so commands containing secrets are never persisted.
class Prompt {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      historySize: 1000,
      removeHistoryDuplicates: true,
    });
    this.rl.on("close", () => process.exit(0)); // Ctrl+D / Ctrl+C
  }

  async ask() {
    let command = "";
    while (!command.trim()) {
      command = await this.rl.question("> ");
    }
    return command.trim();
  }

  close() {
    this.rl.removeAllListeners("close");
    this.rl.close();
  }
}

export default Prompt;
