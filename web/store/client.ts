import { bootstrap } from "../../src/composition/bootstrap";

let app = bootstrap();

export function getStoreApp() {
  return app;
}

/** For demos / tests in browser only — orders reset, cart is separate. */
export function resetStoreApp() {
  app = bootstrap();
}