/** merged pull requests only, in projects that are not mine */
export const MERGED_URL =
  "https://github.com/search?q=is%3Apr+is%3Amerged+author%3Afazal-bhinder+-user%3Afazal-bhinder&type=pullrequests";

export const openSource: { project: string; what: string; repo: string; pr: number }[] = [
  {
    project: "Compiler Explorer",
    what: "the right source files in dart assembly",
    repo: "compiler-explorer/compiler-explorer",
    pr: 10369,
  },
  {
    project: "Orval",
    what: "fixed values kept in generated zod schemas",
    repo: "orval-labs/orval",
    pr: 4834,
  },
  {
    project: "vfox",
    what: "no download bar in logs, and no_color respected",
    repo: "version-fox/vfox",
    pr: 1105,
  },
  {
    project: "OpenLIT",
    what: "llm costs that no longer read as zero",
    repo: "openlit/openlit",
    pr: 2359,
  },
  {
    project: "Sequelize",
    what: "sqlite string defaults read correctly",
    repo: "sequelize/sequelize",
    pr: 18690,
  },
  {
    project: "Gortex",
    what: "c# partial classes that stay whole after a save",
    repo: "zzet/gortex",
    pr: 2739,
  },
];
