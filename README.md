# Mitchell Thomas

Senior full-stack & AI engineer in Nashville.

I let coding agents work on real projects overnight, review what they did in the morning, and publish the numbers. Two questions interest me: is the code still clean a month later, and is the setup safe to leave running. So far the answer to both is the same. Not without someone checking.

## Work

Repos show up as they ship, not before.

| Repo | What it is | Status |
|---|---|---|
| [pq-tracker](https://github.com/mitthoma/pq-tracker) | A daily scan of well-known websites: which ones accept a post-quantum key exchange, by name. Live at [pq.mitchell-codes.com](https://pq.mitchell-codes.com). | Running |
| [nightshift](https://github.com/mitthoma/nightshift) | The runner. One agent per issue, pull requests only, every run logged with what it cost and what a merged change ends up costing. | Running |
| [datacentersnearme](https://github.com/mitthoma/datacentersnearme) | A map of every mapped U.S. data center, and how the counties around them compare with the rest on sixteen measures from federal sources. Live at [datacentersnearme.mitchell-codes.com](https://datacentersnearme.mitchell-codes.com). | Running |
| [grounded](https://github.com/mitthoma/grounded) | Ask a question about the repos in this table. The answer is made only of exact quotes from their own docs, each shown in its source, and it declines when the docs do not say. Scored on questions it was never tuned on. Live at [grounded.mitchell-codes.com](https://grounded.mitchell-codes.com). | Running |
| [platform](https://github.com/mitthoma/platform) | One Postgres database and one read API behind the rest. It holds the tracker's full scan history so far. The others move onto it one at a time. | Running |
| [agent-access-audit](https://github.com/mitthoma/agent-access-audit) | Reads a repository's workflow files and says where text written by an outsider can reach a coding agent, and what that agent is holding when it does. Runs over every repo in this table each morning and fails on anything high. | Running |

## Background

Node and TypeScript first. React/Next and Vue/Nuxt on the front end, PostgreSQL and MySQL underneath, AWS to run it. Python when the job calls for it.

B.S. Computer Science, Indiana University Bloomington. Six articles in *Becoming Human: AI Magazine*, 2019 to 2022.

[LinkedIn](https://linkedin.com/in/mitchellthecoder) · [mitchell-codes.com](https://mitchell-codes.com)
