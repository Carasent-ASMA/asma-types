# Introduction 
TODO: Give a short introduction of your project. Let this section explain the objectives or the motivation behind this project

Releases are cut by conventional-commit subjects on master (`feat:` minor, `fix:`/`chore:` patch); Jira-only subjects do not publish.
A squash merge takes the PR title as its subject, so a PR titled `ASMA-<n> …` publishes nothing: title it `feat: ASMA-<n> …` or `fix: ASMA-<n> …` instead.

**Test note**: Testing parallel AI commit generation and push with 20 workers. ⚡

**Update 2**: All fixes applied - ready for full parallel test! 🎯

# Getting Started
TODO: Guide users through getting your code up and running on their own system. In this section you can talk about:
1.	Installation process
2.	Software dependencies
3.	Latest releases
4.	API references

# Build and Test
- `pnpm install --frozen-lockfile` restores the only dev dependency, TypeScript.
- `pnpm build` type-checks `src` and emits the committed `lib/` output.
- `pnpm test` builds, then runs the compile-time contract checks (`tests/advocaNavigation.types.ts`, through
  `tsc -p tests/tsconfig.json`) and the runtime contract tests (`tests/*.test.ts`, Node's built-in test runner
  on the built `lib/`). The runtime tests rely on Node's native TypeScript type stripping, so they need
  Node 22.18+ (or 23.6+).

# Ad Voca TabBar contract
`src/interfaces/advocaNavigation.ts` (re-exported from the package root) is the shared `version: 1`
contract for Ad Voca's configurable TabBar. On top of the destination list, Menu order and page
descriptions, `AdvocaTabBarMetadata` carries the optional `contextOrder` and `contextDescriptions`
for the customer's workspace contexts (artifact `contexts.id` lowercase UUIDs). Both are capped by
`AdvocaWorkspaceContextLimit` (50); absent, `null` and `{ en, no }` description states are
distinct, and a context id unknown to the client is ignored.

# Contribute
TODO: Explain how other users and developers can contribute to make your code better. 

If you want to learn more about creating good readme files then refer the following [guidelines](https://docs.microsoft.com/en-us/azure/devops/repos/git/create-a-readme?view=azure-devops). You can also seek inspiration from the below readme files:
- [ASP.NET Core](https://github.com/aspnet/Home)
- [Visual Studio Code](https://github.com/Microsoft/vscode)
- [Chakra Core](https://github.com/Microsoft/ChakraCore)