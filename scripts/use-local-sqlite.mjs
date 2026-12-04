import fs from "fs";

const LOCAL_URL = 'DATABASE_URL="file:./prisma/dev.db"';

function updateEnv(path) {
  if (!fs.existsSync(path)) {
    fs.writeFileSync(path, LOCAL_URL + "\n");
    console.log("created", path);
    return;
  }
  let text = fs.readFileSync(path, "utf8");
  if (!/^DATABASE_URL_NEON=/m.test(text) && /^DATABASE_URL=/m.test(text)) {
    text = text.replace(/^DATABASE_URL=(.*)$/m, "DATABASE_URL_NEON=$1\n" + LOCAL_URL);
  } else if (/^DATABASE_URL=/m.test(text)) {
    text = text.replace(/^DATABASE_URL=.*$/m, LOCAL_URL);
  } else {
    text += (text.endsWith("\n") ? "" : "\n") + LOCAL_URL + "\n";
  }
  fs.writeFileSync(path, text);
  console.log("updated", path);
}

updateEnv(".env");
updateEnv(".env.local");
