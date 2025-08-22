/**
 * Shared worker opens a connection to `/see`
 *
 * Client can send the follogin messages:
 *  - START: Connects to the enpoint
 *  - STOP: Closes connection to endpoint
 *
 * The worker sends following messages:
 *  - ["RUNNING", status (boolean)]: Connection status
 *  - ["STOP", null]: Connection closed
 *  - ["START", null]: Connection started
 *  - ["MSG", message (string)]: Message received
 */
const ports = [];

let abortCtrl = null;
const startConn = async () => {
  for (const port of ports) {
    port.postMessage(["START", null]);
  }

  abortCtrl = new AbortController();
  const response = await fetch("/sse", {
    method: "POST",
    signal: abortCtrl.signal,
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const msg = decoder.decode(value);
    for (const port of ports) {
      port.postMessage(["MSG", msg]);
    }
  }
};

const stopConn = () => {
  abortCtrl.abort();
  abortCtrl = null;
  for (const port of ports) {
    port.postMessage(["STOP", null]);
  }
}

startConn();
onconnect = (e) => {
  const port = e.ports[0];

  port.addEventListener("message", (e) => {
    if (e.data === "START") {
      startConn();
    } else if (e.data === "STOP") {
      stopConn();
    }
  });

  port.start();
  port.postMessage(["RUNNING", abortCtrl !== null]);
  ports.push(port);
};
