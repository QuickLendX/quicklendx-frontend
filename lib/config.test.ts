import { describe, it, expect, vi, afterEach } from "vitest";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("config", () => {
  it("returns the SENTRY_DSN value when the env var is set", async () => {
    vi.stubEnv("SENTRY_DSN", "https://key@o123.ingest.sentry.io/456");
    vi.resetModules();
    const { default: config } = await import("./config");
    expect(config.sentryDsn).toBe("https://key@o123.ingest.sentry.io/456");
  });

  it("defaults to an empty string when SENTRY_DSN is unset", async () => {
    vi.stubEnv("SENTRY_DSN", undefined);
    vi.resetModules();
    const { default: config } = await import("./config");
    expect(config.sentryDsn).toBe("");
  });

  it("returns the STELLAR_NETWORK value when set to a recognized network", async () => {
    vi.stubEnv("STELLAR_NETWORK", "mainnet");
    vi.resetModules();
    const { default: config } = await import("./config");
    expect(config.stellarNetwork).toBe("mainnet");
  });

  it("defaults stellarNetwork to testnet when STELLAR_NETWORK is unset", async () => {
    vi.stubEnv("STELLAR_NETWORK", undefined);
    vi.resetModules();
    const { default: config } = await import("./config");
    expect(config.stellarNetwork).toBe("testnet");
  });

  it("defaults stellarNetwork to testnet when STELLAR_NETWORK is unrecognized", async () => {
    vi.stubEnv("STELLAR_NETWORK", "devnet");
    vi.resetModules();
    const { default: config } = await import("./config");
    expect(config.stellarNetwork).toBe("testnet");
  });

  it("returns the SOROBAN_RPC_URL value when set to a valid https URL", async () => {
    vi.stubEnv("SOROBAN_RPC_URL", "https://rpc.quicklendx.example.com");
    vi.resetModules();
    const { default: config } = await import("./config");
    expect(config.sorobanRpcUrl).toBe("https://rpc.quicklendx.example.com");
  });

  it("accepts a valid http URL (e.g. local Soroban node) and trims whitespace", async () => {
    vi.stubEnv("SOROBAN_RPC_URL", "  http://localhost:8000/soroban/rpc  ");
    vi.resetModules();
    const { default: config } = await import("./config");
    expect(config.sorobanRpcUrl).toBe("http://localhost:8000/soroban/rpc");
  });

  it("defaults sorobanRpcUrl to testnet RPC when SOROBAN_RPC_URL is unset or blank", async () => {
    vi.stubEnv("SOROBAN_RPC_URL", undefined);
    vi.resetModules();
    const { default: configUnset, DEFAULT_SOROBAN_RPC_URL } = await import("./config");
    expect(configUnset.sorobanRpcUrl).toBe(DEFAULT_SOROBAN_RPC_URL);

    vi.stubEnv("SOROBAN_RPC_URL", "   ");
    vi.resetModules();
    const { default: configBlank } = await import("./config");
    expect(configBlank.sorobanRpcUrl).toBe(DEFAULT_SOROBAN_RPC_URL);
  });

  it("falls back to the default RPC URL when SOROBAN_RPC_URL is malformed or non-http(s)", async () => {
    vi.stubEnv("SOROBAN_RPC_URL", "not-a-valid-url");
    vi.resetModules();
    const { default: configMalformed, DEFAULT_SOROBAN_RPC_URL } = await import("./config");
    expect(configMalformed.sorobanRpcUrl).toBe(DEFAULT_SOROBAN_RPC_URL);

    vi.stubEnv("SOROBAN_RPC_URL", "ftp://soroban.example.com");
    vi.resetModules();
    const { default: configFtp } = await import("./config");
    expect(configFtp.sorobanRpcUrl).toBe(DEFAULT_SOROBAN_RPC_URL);
  });
});
