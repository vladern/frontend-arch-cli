import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution } from "../types.js";

export function generateAngularFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const angularJson = {
    $schema: "./node_modules/@angular/cli/lib/config/schema.json",
    version: 1,
    newProjectRoot: "projects",
    projects: {
      [blueprint.projectName]: {
        projectType: "application",
        root: "",
        sourceRoot: "src",
        architect: {
          build: {
            builder: "@angular-devkit/build-angular:application",
            options: {
              outputPath: "dist",
              index: "src/index.html",
              browser: "src/main.ts",
              tsConfig: "tsconfig.json",
            },
          },
        },
      },
    },
  };

  return {
    pkg: {
      scripts: {
        dev: "ng serve",
        build: "ng build",
        typecheck: "tsc --noEmit",
      },
      dependencies: {
        "@angular/common": "^19.2.0",
        "@angular/compiler": "^19.2.0",
        "@angular/core": "^19.2.0",
        "@angular/platform-browser": "^19.2.0",
        "@angular/router": "^19.2.0",
        rxjs: "^7.8.2",
      },
      devDependencies: {
        "@angular-devkit/build-angular": "^19.2.0",
        "@angular/cli": "^19.2.0",
        "@angular/compiler-cli": "^19.2.0",
      },
    },
    files: [
      {
        path: "angular.json",
        content: `${JSON.stringify(angularJson, null, 2)}\n`,
      },
      {
        path: "src/index.html",
        content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${blueprint.projectName}</title>
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>
`,
      },
      {
        path: "src/app/app.config.ts",
        content: `import type { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";

export const appConfig: ApplicationConfig = {
  providers: [provideRouter([])],
};
`,
      },
      {
        path: "src/app/app.component.ts",
        content: `import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: \`
    <main>
      <h1>{{ title() }}</h1>
      <p>Scaffolded with Angular Signals (${blueprint.architecture} architecture, ${blueprint.agenticMode} mode).</p>
    </main>
  \`,
})
export class AppComponent {
  readonly title = signal("${blueprint.projectName}");
}
`,
      },
      {
        path: "src/main.ts",
        content: `import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component.js";
import { appConfig } from "./app/app.config.js";

bootstrapApplication(AppComponent, appConfig).catch((error: unknown) => {
  console.error(error);
});
`,
      },
    ],
  };
}
