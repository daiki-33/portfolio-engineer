import { App } from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { expect, test } from "vitest";
import { PortfolioStack } from "../lib/portfolio-stack.ts";

test("Contact Lambdaはビルドと同じPython・CPUで動く", () => {
  const template = Template.fromStack(new PortfolioStack(new App(), "Test"));

  expect(() =>
    template.hasResourceProperties("AWS::Lambda::Function", {
      Runtime: "python3.14",
      Architectures: ["arm64"],
    }),
  ).not.toThrow();
});
