```text
> node knowledge-stores.mjs where files shared s3 temporery
```

```text
You ran: `knowledge-stores.mjs where files shared s3 temporery`

# How your 4 words were read

- `files`: read as the label `#file`. `files` is the plural of `file`.
- `shared`: read as the label `#several-projects`. `shared` is another name for `#several-projects`.
- `s3`: not a label. `s3` is an example of the store "Archive and Object Storage" (key: `archive`). A word like this never decides which stores match. It only moves that store up the list.
- `temporery`: not read as anything, and ignored. Did you mean the label `#temporary`? If you did, run: `node knowledge-stores.mjs where files shared s3 temporary`

# Your search

From the 2 labels that your words were read as, this script assumes the following about the information you want to store or find:
- `#file`: The information is a file: something that has to be kept as a file, such as an image, a PDF or a spreadsheet.
- `#several-projects`: The information applies to several projects.

If either of those 2 assumptions is wrong, change the labels and search again.

# 2 stores matched

## Store 1: "Archive and Object Storage" (key: `archive`)

Examples: Amazon S3, Google Cloud Storage, Azure Blob Storage.

This is long-term storage for files that nobody edits any more. It is often a bucket in a cloud storage service.

What this store is:
- This store holds files: things that have to be kept as files, such as images, PDFs or spreadsheets. (from `#file`)
- This store holds information that applies to several projects. (from `#several-projects`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that is finished: nobody will edit the information again. (from `#finished`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has both of the labels that your words were read as: `#file`, `#several-projects`.
- You mentioned `s3`, which is an example of this store. That moved this store up the list.

This store might be ideal when:
- More than one project needs the information, and no single project owns the information. (from `#several-projects`)
- Nobody will edit the information again, and the information must still be kept. (from `#finished`)

This store is not ideal when:
- Somebody still edits the information. (from `#finished`)

You MUST NOT use this store when:
- The information is temporary: the information stops mattering when the current work ends. (from exclusion: `#temporary`)

If you write to this store, follow these rules:
- Link the file from every record that needs the file, so that people can find the file. (from `#file`)
- Write the information so that a reader in any of the projects understands it. (from `#several-projects`)
- Name each file so that its date and its subject can be read from the name. (from this store)

## Store 2: "Document Drive" (key: `document-drive`)

Examples: Google Drive, OneDrive, Dropbox.

This is a shared drive of office documents, spreadsheets and other files that several people open and edit in place. It is often a tree of folders in a hosted drive service.

What this store is:
- This store holds files: things that have to be kept as files, such as images, PDFs or spreadsheets. (from `#file`)
- This store holds information that applies to several projects. (from `#several-projects`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has both of the labels that your words were read as: `#file`, `#several-projects`.

This store might be ideal when:
- More than one project needs the information, and no single project owns the information. (from `#several-projects`)
- Several people need to open the file and edit the file in place. (from this store)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)

If you write to this store, follow these rules:
- Link the file from every record that needs the file, so that people can find the file. (from `#file`)
- Write the information so that a reader in any of the projects understands it. (from `#several-projects`)

# Before you choose

- You make the final choice. The notes under each store are there to help you choose.
- Choose one store whenever one store is enough. Information kept in two stores drifts apart: one copy gets updated and the other copy does not.
- Some information does belong in two stores. When it does, this answer usually names the second store and gives the reason, but this answer might not list every such case.
- Store information in two places only when you have a specific reason to. Never store information in two places "just in case".
- To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
