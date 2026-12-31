import { fileURLToPath } from "node:url";
import { Duration, Stack, type StackProps } from "aws-cdk-lib";
import { Architecture, Code, Function as LambdaFunction, Runtime } from "aws-cdk-lib/aws-lambda";
import { LogGroup, RetentionDays } from "aws-cdk-lib/aws-logs";
import type { Construct } from "constructs";

const backendBundle = fileURLToPath(new URL("../../backend/dist/lambda", import.meta.url));

export class PortfolioStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    new LambdaFunction(this, "ContactFunction", {
      runtime: Runtime.PYTHON_3_14,
      architecture: Architecture.ARM_64,
      handler: "portfolio_api.contact.accept_handler.handler",
      code: Code.fromAsset(backendBundle),
      memorySize: 256,
      timeout: Duration.seconds(10),
      logGroup: new LogGroup(this, "ContactLogs", { retention: RetentionDays.ONE_MONTH }),
    });
  }
}
