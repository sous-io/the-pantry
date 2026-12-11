```text
> node knowledge-stores.mjs where change this-project
```

```text
You ran: `knowledge-stores.mjs where change this-project`

# Your search

From the 2 labels you passed, this script assumes the following about the information you want to store or find:
- `#change`: The information is a change: an account of what was changed in a project, and why.
- `#this-project`: The information applies to this project.

If either of those 2 assumptions is wrong, change the labels and search again.

# 4 stores matched

## Store 1: "Changelog" (key: `changelog`)

Examples: a `CHANGELOG.md` file, GitHub Releases, GitLab Releases.

This is a running list of the notable changes to a project, grouped by release. It is often a markdown file named `CHANGELOG.md` in the project's root folder, and is usually stored within the version control system.

What this store is:
- This store holds changes: accounts of what was changed in a project, and why. (from `#change`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that is written mainly for the people who use the product. (from `#for-users`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has both of the labels you passed: `#change`, `#this-project`.

This store might be ideal when:
- The people who use the product must do something differently because of the information. (from `#for-users`)
- The change adds, removes or alters something that the people who use the product can see. (from this store)

This store is not ideal when:
- The people who use the product would not understand the information, or would have no use for the information. (from `#for-users`)
- The change alters only how the project's files are organized, and the people who use the product would notice nothing. (from this store)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)
- The information is temporary: the information stops mattering when the current work ends. (from exclusion: `#temporary`)

If you write to this store, follow these rules:
- Say why the change was made, not only what was changed. (from `#change`)
- Write the information in words that the people who use the product would use themselves. (from `#for-users`)
- Add each entry under the release that the change will ship in. (from this store)
- When a change removes something, say in the entry what replaces the removed thing. (from this store)

## Store 2: "Commit Messages" (key: `commit-messages`)

Examples: Git commit messages, Mercurial commit messages, Subversion log messages.

This is the text that is saved with each commit and says what that commit changed and why. It is often a short summary line followed by a longer body, written at the moment the commit is made in the version control system.

What this store is:
- This store holds changes: accounts of what was changed in a project, and why. (from `#change`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that is written mainly for the people who maintain the project's files. (from `#for-maintainers`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has both of the labels you passed: `#change`, `#this-project`.

How this store relates to other stores:
- "Commit Messages" describes each commit for whoever reads the project's history later, and "Pull Request Descriptions" describes a whole proposed change for whoever reviews that change. A change that goes through a pull request is written down in both. (from relationship: paired)
- Every message written in "Commit Messages" becomes part of "Version History" automatically. Nobody writes to "Version History" directly. (from relationship: appears-in)

This store might be ideal when:
- The people who maintain the project's files will later ask why the files are the way they are, and the information answers that question. (from `#for-maintainers`)
- The information explains one commit: what that commit changed and why. (from this store)

This store is not ideal when:
- The information is needed by people who do not maintain the project's files. Those people do not read this store. (from `#for-maintainers`)
- The information says how the product works now. A commit message describes one change, and a commit message is not updated when a later change undoes that change. (from this store)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)

If you write to this store, follow these rules:
- Say why the change was made, not only what was changed. (from `#change`)
- Write a short summary line first, then a blank line, then the detail. (from this store)
- Check a commit message before you share the commit. A commit message cannot be corrected quietly after other people have the commit. (from this store)

## Store 3: "Pull Request Descriptions" (key: `pr-descriptions`)

Examples: GitHub pull requests, GitLab merge requests, Bitbucket pull requests.

This is the title and text of a request to merge a set of commits into a project. It is often a title and a Markdown body on the page of the request, in the service that hosts the project's repository.

What this store is:
- This store holds changes: accounts of what was changed in a project, and why. (from `#change`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that is written mainly for the people who decide whether a change is accepted. (from `#for-reviewers`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has both of the labels you passed: `#change`, `#this-project`.

How this store relates to other stores:
- "Commit Messages" describes each commit for whoever reads the project's history later, and "Pull Request Descriptions" describes a whole proposed change for whoever reviews that change. A change that goes through a pull request is written down in both. (from relationship: paired)

This store might be ideal when:
- The people who decide whether a change is accepted need the information to make that decision. (from `#for-reviewers`)
- The information covers several commits together: what the whole set changes, how the set was tested, and what deserves a close look. (from this store)

This store is not ideal when:
- The information must be readable from the project's files alone. A pull request description is kept in the service that hosts the repository, not in the repository. (from this store)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)

If you write to this store, follow these rules:
- Say why the change was made, not only what was changed. (from `#change`)
- Describe the whole proposed change, not each commit in turn. (from this store)
- State near the top of the description anything that the change removes or breaks. (from this store)

## Store 4: "Version History" (key: `version-history`)

Examples: Git, Mercurial, Subversion.

This is the complete record of every commit made to a project, in order. It is often a Git history, kept in the project's repository and in every copy of that repository.

What this store is:
- This store holds changes: accounts of what was changed in a project, and why. (from `#change`)
- This store holds information that applies to this project. (from `#this-project`)
- This store is filled automatically from what is written elsewhere. (from `#filled-automatically`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

You cannot write to this store directly. You write to this store only through: "Commit Messages".

This store is listed because:
- This store has both of the labels you passed: `#change`, `#this-project`.

This store might be ideal when:
- You are looking for when a change was made, or for who made a change. (from this store)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)
- The information is temporary: the information stops mattering when the current work ends. (from exclusion: `#temporary`)

# Before you choose

- You make the final choice. The notes under each store are there to help you choose.
- Choose one store whenever one store is enough. Information kept in two stores drifts apart: one copy gets updated and the other copy does not.
- Some information does belong in two stores. When it does, this answer usually names the second store and gives the reason, but this answer might not list every such case.
- Store information in two places only when you have a specific reason to. Never store information in two places "just in case".
- To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
