import dns from "dns/promises";
import net from "net";

dns.setDefaultResultOrder("ipv4first");

const host = process.argv[2] || "ep-wispy-pond-bd90jbdu-pooler.c-8.us-east-2.aws.neon.tech";

try {
  const v4 = await dns.lookup(host, { family: 4 });
  console.log("lookup_v4", v4);
  await new Promise((resolve, reject) => {
    const socket = net.connect({ host: v4.address, port: 5432 }, () => {
      console.log("tcp_ok", v4.address);
      socket.end();
      resolve();
    });
    socket.setTimeout(5000, () => {
      socket.destroy();
      reject(new Error("tcp timeout"));
    });
    socket.on("error", reject);
  });
} catch (error) {
  console.log("lookup_or_tcp_fail", error.code || "", error.message);
}

try {
  const all = await dns.resolve4(host);
  console.log("resolve4", all);
} catch (error) {
  console.log("resolve4_fail", error.code || "", error.message);
}
