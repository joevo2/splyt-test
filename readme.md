# Server Sent Event implementation for Real Time Driver Location.

## Getting started

1. `npm i`
2. `npm start`

## How to connect

`curl -H Accept:text/event-stream http://localhost/event/driver_001`
`curl -H Accept:text/event-stream http://localhost/event/driver_002?since=2025-09-26T04:00:03Z`

Support multiple concurrent connection
