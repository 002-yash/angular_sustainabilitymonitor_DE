require("dotenv").config();
// RequiredUpdates: update app path
const app = require("./app");
const http = require("http");

const server = http.createServer(app);

server.listen(process.env.PORT, process.env.HOST, (err) => {
  if (err) {
    console.log("Error while starting server. Do not forget to add env variables !!");
    return;
  }
  console.log(`index - Server is running on ${process.env.HOST}:${process.env.PORT}`);
});
