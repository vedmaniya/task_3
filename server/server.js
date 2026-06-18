import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

import Task from './models/Task.js';

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../dist');
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/task_manager_app';

app.use(cors());
app.use(express.json());

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok', service: 'task-manager-api' });
});

app.get('/api/tasks', async (request, response) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    response.json({ tasks });
  } catch (error) {
    console.error('Failed to fetch tasks:', error);
    response.status(500).json({ message: 'Unable to fetch tasks.' });
  }
});

app.post('/api/tasks', async (request, response) => {
  try {
    const title = request.body?.title?.trim();

    if (!title) {
      return response.status(400).json({ message: 'Task title is required.' });
    }

    const task = await Task.create({ title });
    return response.status(201).json({ task });
  } catch (error) {
    console.error('Failed to create task:', error);
    return response.status(500).json({ message: 'Unable to create task.' });
  }
});

app.patch('/api/tasks/:id', async (request, response) => {
  try {
    const { id } = request.params;

    if (!mongoose.isValidObjectId(id)) {
      return response.status(400).json({ message: 'Invalid task id.' });
    }

    const updates = {};

    if (typeof request.body?.title === 'string') {
      const title = request.body.title.trim();

      if (!title) {
        return response.status(400).json({ message: 'Task title cannot be empty.' });
      }

      updates.title = title;
    }

    if (typeof request.body?.completed === 'boolean') {
      updates.completed = request.body.completed;
    }

    const task = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return response.status(404).json({ message: 'Task not found.' });
    }

    return response.json({ task });
  } catch (error) {
    console.error('Failed to update task:', error);
    return response.status(500).json({ message: 'Unable to update task.' });
  }
});

app.delete('/api/tasks/:id', async (request, response) => {
  try {
    const { id } = request.params;

    if (!mongoose.isValidObjectId(id)) {
      return response.status(400).json({ message: 'Invalid task id.' });
    }

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return response.status(404).json({ message: 'Task not found.' });
    }

    return response.status(204).send();
  } catch (error) {
    console.error('Failed to delete task:', error);
    return response.status(500).json({ message: 'Unable to delete task.' });
  }
});

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (request, response) => {
    if (request.path.startsWith('/api')) {
      return response.status(404).json({ message: 'Route not found.' });
    }

    return response.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use((request, response) => {
  response.status(404).json({ message: 'Route not found.' });
});

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Task Manager API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
}

startServer();
