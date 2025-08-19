const fs = require("fs");

exports.helloGCS = () => {
  fs.rm("./public", { recursive: true }, (err) => {
    if (err) {
      // File deletion failed
      console.error(err.message);
      return;
    }
    console.log("File deleted successfully");
  });
};
