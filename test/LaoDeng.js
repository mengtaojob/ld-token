const assert = require("node:assert/strict");
const { ethers } = require("hardhat");

describe("LaoDeng", function () {
  const supply = ethers.parseUnits("123.45", 18);
  let factory, deployer, holder, spender;

  before(async function () {
    [deployer, holder, spender] = await ethers.getSigners();
    factory = await ethers.getContractFactory("LaoDeng", deployer);
  });

  it("issues the full supply to the specified recipient", async function () {
    const token = await factory.deploy(holder.address, supply);
    assert.equal(await token.name(), "LaoDeng");
    assert.equal(await token.symbol(), "LD");
    assert.equal(await token.decimals(), 18n);
    assert.equal(await token.totalSupply(), supply);
    assert.equal(await token.balanceOf(holder.address), supply);
    assert.equal(await token.balanceOf(deployer.address), 0n);
  });

  it("supports transfers and allowances without changing supply", async function () {
    const token = await factory.deploy(holder.address, supply);
    await token.connect(holder).transfer(spender.address, 10n);
    await token.connect(holder).approve(spender.address, 20n);
    await token.connect(spender).transferFrom(holder.address, deployer.address, 20n);
    assert.equal(await token.allowance(holder.address, spender.address), 0n);
    assert.equal(await token.balanceOf(holder.address), supply - 30n);
    assert.equal(await token.balanceOf(spender.address), 10n);
    assert.equal(await token.balanceOf(deployer.address), 20n);
    assert.equal(await token.totalSupply(), supply);
  });

  it("rejects zero supply", async function () {
    await assert.rejects(factory.deploy(holder.address, 0n), /ZeroSupply/);
  });

  it("rejects the zero address", async function () {
    await assert.rejects(factory.deploy(ethers.ZeroAddress, supply), /ERC20InvalidReceiver/);
  });
});
