import { App } from "aws-cdk-lib";
import { PortfolioStack } from "../lib/portfolio-stack.ts";

const app = new App();
new PortfolioStack(app, "Portfolio");
