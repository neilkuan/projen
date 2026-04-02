/**
 * Options for the ts-node runner.
 */
export interface TsNodeRunnerOptions {
  /**
   * Whether to use SWC for transpilation.
   * @default false
   */
  readonly swc?: boolean;
}

/**
 * Options for the tsx runner.
 */
export interface TsxRunnerOptions {
  /**
   * Whether to run `tsc --noEmit` before executing the projenrc file.
   * @default true
   */
  readonly typeCheck?: boolean;
}

/**
 * Options for the native Node.js TypeScript runner.
 */
export interface NodeRunnerOptions {
  /**
   * Whether to enable `--experimental-strip-types`.
   * @default true
   */
  readonly stripTypes?: boolean;

  /**
   * Whether to enable `--experimental-transform-types`.
   * @default true
   */
  readonly transformTypes?: boolean;
}

/**
 * Options for generating the run command.
 */
export interface RunCommandOptions {
  /**
   * The tsconfig file path.
   */
  readonly tsconfigFile: string;

  /**
   * The projenrc file path.
   */
  readonly rcFile: string;
}

/**
 * The runner used to execute TypeScript projenrc files.
 */
export class TypeScriptRunner {
  /**
   * Use ts-node to execute TypeScript files.
   */
  public static tsNode(options: TsNodeRunnerOptions = {}): TypeScriptRunner {
    const swc = options.swc ?? false;
    const devDeps = ["ts-node"];
    if (swc) {
      devDeps.push("@swc/core");
    }
    const tsNode = swc ? "ts-node --swc" : "ts-node";
    return new TypeScriptRunner(
      (opts) => [`${tsNode} --project ${opts.tsconfigFile} ${opts.rcFile}`],
      devDeps,
    );
  }

  /**
   * Use tsx to execute TypeScript files.
   */
  public static tsx(options: TsxRunnerOptions = {}): TypeScriptRunner {
    const typeCheck = options.typeCheck ?? true;
    return new TypeScriptRunner(
      (opts) => {
        const commands: string[] = [];
        if (typeCheck) {
          commands.push(`tsc --noEmit --project ${opts.tsconfigFile}`);
        }
        commands.push(`tsx --tsconfig ${opts.tsconfigFile} ${opts.rcFile}`);
        return commands;
      },
      ["tsx"],
    );
  }

  /**
   * Use the native Node.js TypeScript support.
   * Requires Node.js 22.6.0 or later.
   */
  public static node(options: NodeRunnerOptions = {}): TypeScriptRunner {
    const flags: string[] = [];
    if (options.stripTypes ?? true) {
      flags.push("--experimental-strip-types");
    }
    if (options.transformTypes ?? true) {
      flags.push("--experimental-transform-types");
    }
    return new TypeScriptRunner(
      (opts) => [`node ${[...flags, opts.rcFile].join(" ")}`],
      [],
    );
  }

  private readonly _runCommands: (opts: RunCommandOptions) => string[];
  private readonly _devDeps: string[];

  private constructor(
    runCommands: (opts: RunCommandOptions) => string[],
    devDeps: string[],
  ) {
    this._runCommands = runCommands;
    this._devDeps = devDeps;
  }

  /**
   * Returns the commands to execute the given projenrc file.
   */
  public runCommands(opts: RunCommandOptions): string[] {
    return this._runCommands(opts);
  }

  /**
   * The dev dependencies required by this runner.
   */
  public get devDeps(): string[] {
    return [...this._devDeps];
  }
}
