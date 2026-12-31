// ブラウザでだけ実行される。開発時はMSWがAPIの代わりに応答する。
if (process.env.NODE_ENV === "development") {
  void import("./mocks/browser").then(({ worker }) => worker.start({ onUnhandledFrame: "bypass" }));
}
