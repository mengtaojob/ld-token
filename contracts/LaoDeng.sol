// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract LaoDeng is ERC20 {
    error ZeroSupply();

    /// @param initialSupply Amount in base units (1 LD = 10 ** 18 units).
    constructor(address recipient, uint256 initialSupply) ERC20("LaoDeng", "LD") {
        if (initialSupply == 0) revert ZeroSupply();
        _mint(recipient, initialSupply);
    }
}
