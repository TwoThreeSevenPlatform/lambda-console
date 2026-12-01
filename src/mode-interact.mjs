import chalk from "chalk";
import Prompt from "./prompt.mjs";

class ModeInteract {
  constructor(lambda) {
    this.lambda = lambda;
  }

  async invoke() {
    const prompt = new Prompt("interact");
    while (true) {
      const command = await prompt.ask();
      if (command === "exit") {
        prompt.close();
        break;
      }
      const event = this.event(command);
      const { body, statusCode } = await this.lambda.invoke(event);
      if (statusCode === 200) {
        console.log(body);
      } else {
        console.log(chalk.red(body));
      }
    }
  }

  event(command) {
    return { X_LAMBDA_CONSOLE: { interact: command } };
  }
}

export default ModeInteract;
