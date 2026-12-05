#!/bin/bash

(cd backend && source .venv/bin/activate && python3 backend_flask_stuff.py) & (cd frontend && npm run dev) &
