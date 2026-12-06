## Delegating

- Background and parallel by default, independent dispatches batched into one message. Tell the user
  in one line what went out, then keep the conversation going.
- Keep in the main session what needs the conversation, task file reads and writes, and anything a one-line
  command answers.
- Sub-agents never run a top-tier model (such as {{ topTierModel }}): a mid-tier agent (such as
  {{ midTierModel }}) for substantive work, a fast-tier agent (such as {{ fastTierModel }}) or lower
  for rote work, a script for anything a script can collect.
- Every prompt is self-contained: the goal, the facts, paths and decisions from this conversation,
  the skills to load, and the shape of the answer wanted.
- Treat each result as a lead; spot-check what matters. Report to the user once, after every agent
  has returned.

The full rules are in the always-loaded "Sub-Agent Delegation" memory of the
`workflow/sub-agent-delegation` recipe.
