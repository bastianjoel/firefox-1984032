# PoC Firefox bug 1984032

This is a PoC for the firefox bug https://bugzilla.mozilla.org/show_bug.cgi?id=1984032

To set this up you need Go >=1.24.0.


To run this do the following steps:

Generate Certificates for SSL
```sh
go generate
```

Run the server
```sh
go run main.go
```

A server will start on `https://localhost:8080`.

The server will now output the number of connections open to the console every time a client connects or disconnects. 
