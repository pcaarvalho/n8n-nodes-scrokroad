# n8n-nodes-scrokroad

Use uncensored DeepSeek, GLM, Kimi and Qwen models by API in n8n. This community node adds **Scrokroad Chat Model**, a chat model for n8n's AI Agent, Basic LLM Chain and the other AI root nodes, backed by [Scrokroad](https://scrokroad.com/?utm_source=npm&utm_medium=package&utm_campaign=n8n-node&utm_content=readme).

Scrokroad serves open-weight models, including uncensored variants, through one OpenAI-compatible API (`https://api.scrokroad.com/v1`) on prepaid USD credits. Use of uncensored models is governed by the [Acceptable Use Policy](https://scrokroad.com/acceptable-use?utm_source=npm&utm_medium=package&utm_campaign=n8n-node&utm_content=readme).

[Installation](#installation) · [Credentials](#credentials) · [Usage](#usage) · [Compatibility](#compatibility) · [What this node sends](#what-this-node-sends)

## Installation

In n8n: **Settings → Community Nodes → Install**, then enter `n8n-nodes-scrokroad`. See the n8n [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

n8n has not verified this package yet. n8n 3.x installs and loads unverified community packages only when the instance sets `N8N_UNVERIFIED_PACKAGES_ENABLED=true` (the default is false). If you cannot change that, use n8n's own OpenAI node: see [Without this node](#without-this-node).

## Credentials

1. [Create a Scrokroad account](https://scrokroad.com/signup?utm_source=npm&utm_medium=package&utm_campaign=n8n-node&utm_content=readme), then a key under [API keys](https://scrokroad.com/dashboard/keys?utm_source=npm&utm_medium=package&utm_campaign=n8n-node&utm_content=readme): it is free and shown once. A new account starts at $0, and a call without credit returns `402`: add credits, from $5, under **Billing**. A per-key spend limit is optional.
2. In n8n, add a **Scrokroad API** credential and paste the key. Leave **Base URL** as `https://api.scrokroad.com/v1`.
3. **Test** calls `GET /models`, which lists the models your key can call and runs no inference, so it costs nothing.

## Usage

1. Add an **AI Agent** (or **Basic LLM Chain**) node.
2. On its **Chat Model** input, add **Scrokroad Chat Model** and pick the credential.
3. Pick a **Model**. The list comes from your key's `GET /models`; you can also set an id with an expression.

Options:

| Option | What it does |
|---|---|
| Max Retries | Retries on transient errors (default 2). |
| Maximum Number of Tokens | Output cap; -1 leaves it to the model. Some models need at least 16. |
| Reasoning Effort | Off, Low, Medium, High, Extra High, Max, or Model Default (sends nothing). A level a model does not accept is replaced by the nearest one it does (today: Medium becomes Low on `qwen4-35b-uncensored`). |
| Sampling Temperature | 0 to 2 (default 0.7). |
| Timeout | Per request, in milliseconds. |

Tool calling works with the AI Agent's tools.

### When a reply is cut

If the reply reaches the token limit, the API still answers 200. On n8n 2.50.18, the Basic LLM Chain and the AI Agent then finish as **success** with the cut text and no warning (tested with the OpenAI Chat Model node). If the next step depends on a complete answer, ask for JSON and add a **Structured Output Parser**: a cut answer then stops the workflow with an error. The reason is also in the model node's own output, as `finish_reason: "length"`.

## Example workflow

[`examples/ai-agent-calculator.json`](https://github.com/pcaarvalho/n8n-nodes-scrokroad/blob/main/examples/ai-agent-calculator.json): Webhook → AI Agent with **Scrokroad Chat Model** (`qwen4-35b-uncensored`, Reasoning Effort Medium) and the **Calculator** tool. Import it, select your Scrokroad credential on the model node, activate it, then:

```bash
curl -G http://localhost:5678/webhook/scrokroad-agent --data-urlencode "q=Use the calculator tool to compute 1234 * 5678, then answer with just the number."
```

The agent calls the Calculator and answers `7006652`.

## Compatibility

Built with `@n8n/node-cli` 1.6.5 on the n8n AI node SDK (`aiNodeSdkVersion` 1). Tested on n8n 2.50.16: credential test, model list, a Basic LLM Chain, and an AI Agent with the Calculator tool.

## What this node sends

- Chat requests (messages, tool definitions and results, the options above) go to the credential's Base URL (`/chat/completions`) with the API key as a Bearer token, through n8n's own HTTP client. The model list request goes to `/models`.
- Nothing else: no telemetry, no other hosts. No runtime dependencies (the n8n AI node SDK is a peer dependency provided by n8n).
- Usage is billed to your Scrokroad account. Scrokroad states that it never stores your prompts or completions; see https://scrokroad.com.

## Without this node

n8n's built-in **OpenAI Chat Model** also works with Scrokroad: create an **OpenAI** credential with your Scrokroad key and set its **Base URL** to `https://api.scrokroad.com/v1`, then type the model id. This node adds the model list, reasoning effort and the Scrokroad credential.

## Support

hello@scrokroad.com · Issues: https://github.com/pcaarvalho/n8n-nodes-scrokroad/issues

## License

[MIT](LICENSE.md)
