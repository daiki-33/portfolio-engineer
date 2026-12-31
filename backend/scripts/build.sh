#!/usr/bin/env bash
# Lambda(Linux arm64)向けに依存とソースを dist/ へまとめる。
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf dist
mkdir -p dist/lambda
uv export --frozen --no-dev --no-emit-project --quiet --output-file dist/requirements.txt
uv pip install --quiet \
  --target dist/lambda \
  --python-platform aarch64-manylinux2014 \
  --python-version 3.14 \
  --only-binary :all: \
  --require-hashes \
  --requirement dist/requirements.txt
cp -R src/portfolio_api dist/lambda/
find dist/lambda -type d -name __pycache__ -prune -exec rm -rf {} +
