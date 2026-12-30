// Public RPC nodes can lag a few seconds behind the latest block, so wait between
// dependent transactions on live networks. Local chains don't need it.
export const isLocalNetwork = (name: string) => name === "default" || name === "localhost";

export const waitForRpc = (networkName: string) =>
  new Promise<void>(resolve => setTimeout(resolve, isLocalNetwork(networkName) ? 0 : 20_000));
