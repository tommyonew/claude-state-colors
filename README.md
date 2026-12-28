# state-colors

A plugin for Claude Code that shows what Claude is doing as a colored bar right under the prompt. With several sessions open, you can see at a glance which one needs you.

| Color | Text | When |
| --- | --- | --- |
| Pastel green | Working | Claude is answering |
| Pastel green | Waiting for an agent | Claude has ended its turn, and a background agent still runs |
| Pastel blue | Shell running | Claude has finished, and a background command such as a build or a server still runs |
| Pastel yellow | Waiting for you | A question or a permission prompt is open |
| Pastel red | Stopped | Claude has finished, and no agent or shell runs |

The bar is drawn by Claude Code itself, so it doesn't depend on the terminal app. It shows in terminal sessions only. A status line of your own and rows of other plugins stay below it, and a question or a permission prompt gets a yellow bar of its own on top.

## Install

At the prompt of a terminal session:

```
/plugin install state-colors --marketplace tommyonew/claude-state-colors
```

Answer `y` to add the marketplace, then choose the user scope to have the bar in every session.

From a shell:

```
claude plugin install state-colors --marketplace tommyonew/claude-state-colors
```

## Change the colors

They are the five entries of `LOOKS` at the top of `hooks/register.tsx`: `ground` is the bar and `words` is the text on it.

## Check a change

```
claude plugin validate .
claude plugin test .
```

Written for Claude Code 2.1.358.

## License

MIT, see [LICENSE](LICENSE).
