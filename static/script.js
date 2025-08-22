function start() {
  const displayStopButton = async () => {
    document.getElementById("start").style.display = "none";
    document.getElementById("stop").style.display = "block";
  };

  const displayStartButton = () => {
    document.getElementById("start").style.display = "block";
    document.getElementById("stop").style.display = "none";
  }

  const myWorker = new SharedWorker("static/shared-worker.js");
  myWorker.port.onmessage = (e) => {
    if (e.data[0] === "RUNNING") {
      if (e.data[1]) {
        displayStopButton();
      } else {
        displayStartButton();
      }
    } else if (e.data[0] === "START") {
        displayStopButton();
    } else if (e.data[0] === "STOP") {
        displayStartButton();
    } else if (e.data[0] === "MSG") {
        document.getElementById("ev").innerHTML = e.data[1];
    }
  };
  myWorker.port.start();

  document.getElementById("start").addEventListener("click", () => {
    myWorker.port.postMessage("START");
  });
  document.getElementById("stop").addEventListener("click", () => {
    myWorker.port.postMessage("STOP");
  });
}

navigator.serviceWorker
    .register("static/service-worker.js").then((registration) => {
      if (registration.installing) {
        console.log("SW: installing");
      } else if (registration.waiting) {
        console.log("SW: waiting");
      } else if (registration.active) {
        console.log("SW: active");
      }

      start();
    });
