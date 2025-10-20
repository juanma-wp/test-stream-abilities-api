# Test Stream Abilities API

A minimal WordPress plugin used to exercise the Abilities API and the WordPress MCP adapter. It registers a sample ability (`my-plugin/get-site-info`) and then calls it from an editor-side script.

## What this plugin does
- Registers a category `site-information`.
- Registers an ability `my-plugin/get-site-info` with an empty input schema and a simple object output (`name`, `description`, `url`). See `plugin.php`.
- Enqueues `index.js` in the block editor, which:
  - Lists available abilities via `wp.abilities.getAbilities()`
  - Executes `my-plugin/get-site-info` via `wp.abilities.executeAbility()`

## Prerequisites
- WordPress site.
- The Abilities API plugin installed/activated (and its `wp-abilities` script handle registered).
  - Clone https://github.com/WordPress/abilities-api under `plugins` folder
  - Run `composer install`
  - Run `npm install` and `npm run build`
- The MCP Adapter plugin installed/activated (exposes abilities as MCP tools).
  - Clone https://github.com/WordPress/mcp-adapter under `plugins` folder
  - Run `composer install`

## MCP configuration used
Cursor MCP client configuration (`/Users/juanmanuelgarrido/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "wordpress": {
      "command": "npx",
      "args": ["-y", "@automattic/mcp-wordpress-remote"],
      "env": {
        "NODE_TLS_REJECT_UNAUTHORIZED": "0",
        "WP_API_URL": "http://getting-started-block-development.local/wp-json/my-namespace/mcp",
        "WP_API_USERNAME": "admin",
        "WP_API_PASSWORD": "IYP8 ZYCf 6QYk NVlR rNwv C420",
        "LOG_FILE": "/Users/juanmanuelgarrido/Local Sites/getting-started-block-development/app/public/wp-content/mcp-debug.log"
      }
    }
  }
}
```

The MCP server is created in `plugin.php` on the `mcp_adapter_init` action:
- Namespace: `my-namespace`
- Route: `mcp`
- Tools exposed: `["my-plugin/get-site-info"]`

Resulting REST endpoint: `http://getting-started-block-development.local/wp-json/my-namespace/mcp`

## How to run
1. Activate this plugin along with Abilities API and MCP Adapter.
2. Open the admin; check the browser console. You should see logs from `index.js`:
   - The number of abilities
   - Each ability’s name/description
   - The output of `my-plugin/get-site-info` (site name, description, URL)

## Detected issues

### 1) ability_invalid_input when executing ability

![](./assets/js-error-ability_invalid_input.png)

The following line at `wp-content/plugins/test-stream-abilities-api/index.js` fails
```js
const {name, description, url} = await executeAbility("my-plugin/get-site-info", {});
```

It also fails with `executeAbility("my-plugin/get-site-info");`

Observed error:

- Message: "Ability \"my-plugin/get-site-info\" has invalid input. Reason: input is not of type object."
- Stack shows it originates from `wp.abilities/src/api.ts` when calling `executeAbility()`.

Error received on the call to + http://getting-started-block-development.local/wp-json/wp/v2/abilities/my-plugin/get-site-info/run?_locale=user`

```json
{
  "code": "ability_invalid_input",
  "message": "Ability \"my-plugin/get-site-info\" has invalid input. Reason: input is not of type object.",
  "data": {
    "status": 400
  }
}
```

### 2) MCP validation: inputSchema.properties must be an object, not an array


From MCP logs when Cursor :

- "Expected object, received array" at `tools[0].inputSchema.properties`.

```
2025-10-20 09:51:21.847 [info] Connected to stdio server, fetching offerings
2025-10-20 09:51:21.877 [error] Error listing tools: [
  {
    "code": "invalid_type",
    "expected": "object",
    "received": "array",
    "path": [
      "tools",
      0,
      "inputSchema",
      "properties"
    ],
    "message": "Expected object, received array"
  }
]
2025-10-20 09:51:21.931 [info] Found 0 tools, 0 prompts, and 0 resources
```


## Files
- `plugin.php`: registers the category and ability; creates MCP server; enqueues script.
- `index.js`: logs abilities and executes the sample ability.
