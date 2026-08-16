export { GoodClawContainer } from "./container.js";

interface ContainerStub {
  fetch(request: Request): Promise<Response>;
}

interface ContainerNamespace {
  getByName(name: string): ContainerStub;
}

interface WorkerEnv {
  GOODCLAW_CONTAINER: ContainerNamespace;
}

interface WorkerHandler {
  fetch(request: Request, env: WorkerEnv): Promise<Response>;
}

// One stable name gives the installation one globally unique Durable Object.
// That object is the outer single-writer fence for the Litestream replica.
const INSTALLATION_INSTANCE = "goodclaw-installation";

const worker: WorkerHandler = {
  async fetch(request, env) {
    return env.GOODCLAW_CONTAINER.getByName(INSTALLATION_INSTANCE).fetch(request);
  },
};

export default worker;
