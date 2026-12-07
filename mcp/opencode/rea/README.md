# REA for OpenCode

REA provides code analysis tools through a local MCP server. See the [upstream project documentation](https://github.com/morluto/rea) (not a remote MCP endpoint).

1. **Prepare:** Install OpenCode, `npx`, and Node.js `^22.23.4 || ^24.22.1 || >=26.12.1`. The first uncached launch needs npm registry access to fetch the pinned `rea-agents@6.8.0` package. On Linux, analysis needs a procps-compatible `ps` on `PATH`.
2. **Configure:** From this repository's root, `cd mcp/opencode/rea` to use this folder's `opencode.json`. Alternatively, merge **only** its `mcp.servers.rea` entry into your project's `opencode.json` under `mcp.servers`, keeping the other servers. No environment variables or `.env` are required. OpenCode launches the pinned package itself; no setup wizard, clone, global REA installation, or separate REA process is needed to connect.
3. **Check:** In the configured directory, run `opencode mcp list` and look for `rea` marked **connected**.
4. **Use:** Run `opencode` from that directory. Try: “Using REA, statically list the modules and imports in my local JavaScript app at `/home/example/my-js-app` without running the app.” Replace the fictional path with your own app directory. This example does not need a native analysis engine.

If `rea` does not connect, check that you are in the configured directory, that `node` and `npx` are on `PATH`, that Node.js meets the version requirement, and that npm is reachable for the first download. For Linux analysis errors, check `ps` on `PATH`.

**Maintainers:** From the repository root, ask `@reviewer` to inspect the MCP and report findings. Give that report to `@mcp-configurator` to update the configuration and local variables. Give both the report and the configurator's status to `@mcp-documenter` to update this README.
