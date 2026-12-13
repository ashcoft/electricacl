// The release config (.releaserc.json) publishes through @semantic-release/github
// only, so the npm plugin is never loaded. Keeping this stub satisfies
// semantic-release's dependency without installing the npm CLI and its bundled
// tar/glob/minimatch (see SECURITY.md).
module.exports = {
  verifyConditions: function () {},
  prepare: function () {},
  publish: function () {},
  addChannel: function () {},
  success: function () {},
  fail: function () {},
};
