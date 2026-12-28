# state-colors

A plugin for Claude Code that shows what Claude is doing as a colored bar above the prompt. With several sessions open, you can see at a glance which one needs you.

| Color | Text | When |
| --- | --- | --- |
| Pastel green | Working | Claude is answering |
| Pastel yellow | Waiting for you | A question or a permission prompt is open |
| Pastel red | Stopped | Claude has finished, even if a background agent still runs |

The bar is drawn by Claude Code itself, so it doesn't depend on the terminal app. It shows in terminal sessions only.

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

This repository is private, so it installs only for people who can read it on GitHub and whose computer is signed in to GitHub for git (an SSH key, or `gh auth login` and then `gh auth setup-git`).

## Change the colors

They are the three entries of `LOOKS` at the top of `hooks/register.tsx`: `ground` is the bar and `words` is the text on it.

## Check a change

```
claude plugin validate .
claude plugin test .
```

Written for Claude Code 2.1.358.
