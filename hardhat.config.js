require("dotenv").config();
require("@nomicfoundation/hardhat-ethers");
const { subtask } = require("hardhat/config");
const { TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD } = require("hardhat/builtin-tasks/task-names");

// Use the compiler pinned in package-lock.json, including for offline builds.
const version = require("solc/package.json").version;
subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD).setAction(async ({ solcVersion }, _, runSuper) => {
  if (solcVersion !== version) return runSuper();
  return {
    compilerPath: require.resolve("solc/soljson.js"),
    isSolcJs: true,
    version,
    longVersion: require("solc").version(),
  };
});

const { RPC_URL, CHAIN_ID } = process.env;
module.exports = {
  solidity: {
    version,
    settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: "paris" },
  },
  networks: RPC_URL && CHAIN_ID ? {
    target: { url: RPC_URL, chainId: Number(CHAIN_ID), accounts: [] },
  } : {},
};
