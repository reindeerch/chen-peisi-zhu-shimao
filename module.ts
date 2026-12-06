import { appRoot } from "@prisma/composer";
import web from "./service.ts";

export default appRoot("chen-peisi-zhu-shimao", ({ provision }) => {
  provision(web);
});
