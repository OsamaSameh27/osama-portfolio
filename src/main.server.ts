import {
  bootstrapApplication,
  BootstrapContext,
} from "@angular/platform-browser";
import { provideServerRendering } from "@angular/ssr";
import { App, providers } from "./app";
export default (context: BootstrapContext) =>
  bootstrapApplication(
    App,
    { providers: [...providers, provideServerRendering()] },
    context,
  );
