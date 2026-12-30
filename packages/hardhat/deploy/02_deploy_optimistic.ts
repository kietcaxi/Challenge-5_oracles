import { artifacts, deployScript } from "../rocketh/deploy.js";
import { waitForRpc } from "../scripts/waitForRpc.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    // The oracle and the decider need each other's address. Deploy the oracle with the deployer as a
    // temporary decider, then hand the role over. Unlike predicting the decider address from the nonce,
    // this can be safely rerun if a live deployment stops halfway.
    console.log("Deploying OptimisticOracle...");
    const optimisticOracle = await env.deploy("OptimisticOracle", {
      account: deployer,
      artifact: artifacts.OptimisticOracle,
      args: [deployer],
    });
    if (optimisticOracle.newlyDeployed) await waitForRpc(env.name);

    const decider = await env.deploy("Decider", {
      account: deployer,
      artifact: artifacts.Decider,
      args: [optimisticOracle.address],
    });
    if (decider.newlyDeployed) await waitForRpc(env.name);

    const currentDecider = (await env.read(optimisticOracle, { functionName: "decider", args: [] })) as `0x${string}`;
    if (currentDecider.toLowerCase() === decider.address.toLowerCase()) {
      console.log("Decider already set, skipping...");
    } else {
      console.log("Setting Decider on OptimisticOracle...");
      await env.execute(optimisticOracle, {
        functionName: "setDecider",
        args: [decider.address],
        account: deployer,
      });
    }

    console.log("OptimisticOracle deployed to:", optimisticOracle.address);
    console.log("Decider deployed to:", decider.address);
  },
  { tags: ["OptimisticOracle"] },
);
