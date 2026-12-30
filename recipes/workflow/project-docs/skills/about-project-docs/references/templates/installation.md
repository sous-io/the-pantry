# Installation

Table of contents: [README.md](README.md)

## Prerequisites

1. Sous, which builds the instructions that AI coding agents read: `npm install -g @sous-io/sous`
2. Node.js 22
3. <<Anything else, with its version>>

## Setup

1. Clone the repo and open its folder:

   ```bash
   git clone <<repo URL>>
   cd <<repo folder>>
   ```

2. <<Install the dependencies>>:

   ```bash
   <<command>>
   ```

<<When the repo has a setup script that installs, runs `sous build` and turns on the git hooks, give its
command as step 2 and delete step 3.>>

3. Build the agent instructions, and turn on the repo's git hooks <<delete the second command, and these
   words, when the repo tracks no `.githooks/` folder or another tool manages it>>:

   ```bash
   sous build
   git config core.hooksPath .githooks
   ```

To run and test the project locally, see [development.md](development.md).
