const { ethers, network } = require("hardhat");

function required(key) {
  const value = process.env[key]?.trim();
  if (!value) throw new Error(`Missing ${key} in .env`);
  return value;
}

async function main() {
  const local = network.name === "hardhat";
  if (!local && network.name !== "target") throw new Error("Unsupported network");
  const { chainId } = await ethers.provider.getNetwork();
  if (!local && chainId !== BigInt(required("CHAIN_ID"))) throw new Error("Wrong chain ID");

  const deployer = local
    ? (await ethers.getSigners())[0]
    : new ethers.Wallet(required("PRIVATE_KEY"), ethers.provider);
  const recipient = local ? deployer.address : ethers.getAddress(required("RECIPIENT"));
  const supply = ethers.parseUnits(local ? "1000000" : required("INITIAL_SUPPLY"), 18);
  if (recipient === ethers.ZeroAddress || supply <= 0n || supply > ethers.MaxUint256) {
    throw new Error("Invalid recipient or initial supply");
  }

  console.log("Chain ID:", chainId.toString());
  console.log("Deployer:", deployer.address);
  console.log("Recipient:", recipient);
  console.log("Supply:", ethers.formatUnits(supply, 18), "LD");

  const factory = await ethers.getContractFactory("LaoDeng", deployer);
  const token = await factory.deploy(recipient, supply);
  console.log("Transaction:", token.deploymentTransaction().hash);
  console.log("Contract:", await token.getAddress());
  const receipt = await token.deploymentTransaction().wait();
  const atDeployment = { blockTag: receipt.blockNumber };
  if (await token.name() !== "LaoDeng" || await token.symbol() !== "LD" ||
      await token.decimals() !== 18n || await token.totalSupply(atDeployment) !== supply ||
      await token.balanceOf(recipient, atDeployment) !== supply) {
    throw new Error("Deployed contract failed verification");
  }
  console.log("Deployment verified at block", receipt.blockNumber);
}

main().catch((error) => {
  console.error(error.shortMessage || error.message);
  process.exitCode = 1;
});
