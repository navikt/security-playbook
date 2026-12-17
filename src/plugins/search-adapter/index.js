module.exports = function searchAdapterPlugin() {
  return {
    name: "playbook-search-adapter",
    configureWebpack() {
      return {
        resolve: {
          alias: {
            "@playbook/search-adapter$": require.resolve("../../search/docusaurus-adapter"),
          },
        },
      };
    },
  };
};
