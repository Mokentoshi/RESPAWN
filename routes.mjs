import fs from "node:fs";
import path from "node:path";
for (const name of fs.readdirSync("out", { recursive: true })) {
  if (name.endsWith(path.join("__next.$oc$slug", "__PAGE__.txt"))) {
    const file = path.join("out", name);
    fs.copyFileSync(
      file,
      path.join(
        path.dirname(path.dirname(file)),
        "__next.$oc$slug.__PAGE__.txt",
      ),
    );
  }
}
