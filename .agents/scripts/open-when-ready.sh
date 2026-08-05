#!/bin/sh
# Usage: open-when-ready.sh <port>
port=$1
until nc -z localhost "$port" 2>/dev/null; do sleep 1; done
open "http://localhost:$port"
