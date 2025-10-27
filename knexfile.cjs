require("ts-node").register({ transpileOnly: true });
module.exports = require("./src/knexfile.mts").default;
