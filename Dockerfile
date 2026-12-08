# Multi-stage Dockerfile for rules-editor
# Dependencies are cached until package.json/pnpm-lock.yaml/pnpm-workspace.yaml change
# Each stage can be built independently via --target

FROM adguard/node-ssh:22.23--1 AS base
SHELL ["/bin/bash", "-lc"]

WORKDIR /rules-editor

# pnpm store directory — set once here, no need for pnpm config set in every RUN
ENV pnpm_config_store_dir=/pnpm-store

# ============================================================================
# Stage: deps
# Cached until package.json/pnpm-lock.yaml/pnpm-workspace.yaml changes
# ============================================================================
FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# --ignore-scripts: skips husky install (prepare script) which requires a git repo
RUN --mount=type=cache,target=/pnpm-store,id=rules-editor-pnpm \
    pnpm install \
        --frozen-lockfile \
        --ignore-scripts \
        --prefer-offline

# ============================================================================
# Stage: source
# Full source copy — parent for all lint/test/build stages
# ============================================================================
FROM deps AS source

COPY . /rules-editor

# ============================================================================
# Stage: test-output
# Runs lint, builds the library, and runs vitest unit tests.
# Used as the CI validation target: `docker build --target test-output .`
# fails if lint, build, or tests fail.
# ============================================================================
FROM source AS test-output

ARG BUILD_RUN_ID=""

RUN --mount=type=cache,target=/pnpm-store,id=rules-editor-pnpm \
    echo "${BUILD_RUN_ID}" > /tmp/.build-run-id && \
    pnpm lint && \
    pnpm build && \
    pnpm test

# ============================================================================
# Stage: build
# Builds the library and creates the npm package tarball for publishing
# ============================================================================
FROM source AS build

ARG BUILD_RUN_ID=""

# Optional package version for local builds. CI injects the release version
# into package.json before building the image; locally this arg is required
# because package.json has no version field and pnpm pack needs one.
ARG VERSION=""

RUN --mount=type=cache,target=/pnpm-store,id=rules-editor-pnpm \
    echo "${BUILD_RUN_ID}" > /tmp/.build-run-id && \
    if [ -n "${VERSION}" ]; then npm pkg set version="${VERSION}"; fi && \
    pnpm build && \
    pnpm pack --out rules-editor.tgz && \
    mkdir -p /out/artifacts && \
    mv rules-editor.tgz /out/artifacts/

FROM scratch AS build-output
COPY --from=build /out/artifacts/ /
