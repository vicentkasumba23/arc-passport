// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract ArcPassport {
    struct Passport { string displayName; string bio; string avatar; uint8 theme; string skills; uint256 mintedAt; uint256 updatedAt; bool exists; }
    mapping(address => Passport) public passports;
    address[] public holders;
    uint256 public totalPassports;
    event Minted(address indexed user, string displayName);
    event Updated(address indexed user);
    function mint(string calldata displayName, string calldata bio, string calldata avatar, uint8 theme, string calldata skills) external {
        require(!passports[msg.sender].exists, "Already has passport");
        require(bytes(displayName).length > 0, "Name required");
        passports[msg.sender] = Passport(displayName, bio, avatar, theme, skills, block.timestamp, block.timestamp, true);
        holders.push(msg.sender); totalPassports++;
        emit Minted(msg.sender, displayName);
    }
    function update(string calldata displayName, string calldata bio, string calldata avatar, uint8 theme, string calldata skills) external {
        require(passports[msg.sender].exists, "No passport");
        Passport storage p = passports[msg.sender];
        p.displayName = displayName; p.bio = bio; p.avatar = avatar; p.theme = theme; p.skills = skills; p.updatedAt = block.timestamp;
        emit Updated(msg.sender);
    }
    function getPassport(address u) external view returns (Passport memory) { return passports[u]; }
    function hasPassport(address u) external view returns (bool) { return passports[u].exists; }
    function getHolders(uint256 offset, uint256 count) external view returns (address[] memory) {
        uint256 n = offset + count > holders.length ? (holders.length > offset ? holders.length - offset : 0) : count;
        address[] memory result = new address[](n);
        for (uint256 i = 0; i < n; i++) result[i] = holders[offset + i];
        return result;
    }
}