// ISRは使わない。タグ再検証とキューを無効にし、ビルド済みページはS3から読む。
export default {
  default: {
    override: {
      incrementalCache: "s3-lite",
      tagCache: "dummy",
      queue: "dummy",
    },
  },
  buildCommand: "pnpm build:next",
};
