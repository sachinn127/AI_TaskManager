# Backend - FastAPI + AI

## Setup
```bash
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your credentials
python main.py
```

## API Endpoints
- `GET /tasks` - Get all tasks
- `POST /tasks` - Create task (AI analyzes)
- `PATCH /tasks/{id}` - Update task
- `DELETE /tasks/{id}` - Delete task
- `GET /projects` - Get projects
- `POST /projects` - Create project
- `GET /users` - Get users