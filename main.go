// Go and Server Sent Events for HTTP/1.1 and HTTP/2.0
//go:generate go run $GOROOT/src/crypto/tls/generate_cert.go -host localhost

package main

import (
	"fmt"
	"io"
	"log"
	"net/http"
)

func main() {
	openConnCounter := 0
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		io.WriteString(w, html)
	})

	http.HandleFunc("/sse", func(w http.ResponseWriter, r *http.Request) {
		openConnCounter++
		log.Printf("Connection opened. Active: %d", openConnCounter)
		defer func() {
			openConnCounter--
			log.Printf("Connection closed. Active: %d", openConnCounter)
		}()

		conn, ok := w.(http.Flusher)
		if !ok {
			http.Error(w, "Oops", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "text/event-stream")
		w.WriteHeader(http.StatusOK)
		_, err := fmt.Fprint(w, "data: hello world\n\n")
		if err != nil {
			return
		}
		conn.Flush()

		<-r.Context().Done()
	})

	fs := http.FileServer(http.Dir("./static"))
	http.Handle("/static/", http.StripPrefix("/static/", fs))

	s := http.Server{Addr: ":8080"}
	err := s.ListenAndServeTLS("cert.pem", "key.pem")
	if err != nil {
		log.Fatal(err)
	}
}

var html = `<html>
<body>
<p id="ev"></p>
<button id="start" style="display: none">Start</button>
<button id="stop" style="display: none">Stop</button>
<script src="static/script.js"></script>
</body>
</html>`
