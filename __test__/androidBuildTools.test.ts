import { withViroAndroid } from "../plugins/withViroAndroid";

let projectGradleMod: (config: any) => Promise<any>;

jest.mock("@expo/config-plugins", () => ({
  withProjectBuildGradle: (config: any, action: any) => {
    projectGradleMod = action;
    return config;
  },
  withAndroidManifest: (config: any) => config,
  withAppBuildGradle: (config: any) => config,
  withDangerousMod: (config: any) => config,
  withGradleProperties: (config: any) => config,
  withSettingsGradle: (config: any) => config,
}));

describe("Android host build tools", () => {
  it.each([
    'classpath("com.android.tools.build:gradle")',
    'classpath("com.android.tools.build:gradle:8.12.0")',
  ])("preserves the host's %s declaration", async (declaration) => {
    withViroAndroid({ name: "Host", slug: "host" }, {});
    const contents = `buildscript { dependencies { ${declaration} } }`;
    const result = await projectGradleMod({ modResults: { contents } });
    expect(result.modResults.contents).toBe(contents);
  });
});
