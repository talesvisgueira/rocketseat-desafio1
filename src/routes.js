import { Database } from './database.js';
import { randomUUID } from 'node:crypto';
import { createRoutePath } from './createRoutePath.js';

 

const database = new Database();

export const routes = [
    {
        method: 'GET',
        path: createRoutePath('/'),
        handler: (req, res) => {
            res.end('Tela inicial.....')
        }
    },
    {
        method: 'POST',
        path: createRoutePath('/tasks'),
        handler: (req, res) => {
            const { title, description } = req.body;
            const task = { id: randomUUID(),
                            title,
                            description,
                            completed_at: null,
                            created_at: new Date(),
                            updated_at: new Date() };
            database.insert('tasks', task);
            res.writeHead(201).end('Tarefa criada com sucesso.....');
        }
    },
    {
        method: 'GET',
        path: createRoutePath('/tasks'),
        handler: (req, res) => {
            const { search } = req.query;
            console.log('Search:', search);
            const tasks = database.select('tasks', search ? { title: search, description: search } : undefined);
            res.setHeader('Content-Type', 'application/json');
            res.writeHead(200).end(JSON.stringify(tasks));
        }
    },
    {
        method: 'PUT',
        path: createRoutePath('/tasks/:id'),
        handler: (req, res) => {
            const { id } = req.params;
            const tasks = database.select('tasks', undefined);
            let task = tasks.find(item => item.id === id);
            if (!task) {
                return res.writeHead(404).end('Tarefa não encontrada.....');
            }
            const { title, description } = req.body;
            const updated_at = new Date();
            database.update('tasks', id, { title, description, updated_at } );
            task = tasks.find(item => item.id === id);
            res.writeHead(200).end(JSON.stringify(task));
        }
    },
    {
        method: 'PATCH',
        path: createRoutePath('/tasks/:id/completea'),
        handler: (req, res) => {
            const { id } = req.params;
            const tasks = database.select('tasks', undefined);
            let task = tasks.find(item => item.id === id);
            if (!task) {
                return res.writeHead(404).end('Tarefa não encontrada.....');
            }

            const completed_at = task.completed_at ? null : new Date();
            const updated_at = new Date();
            database.update('tasks', id, { completed_at,updated_at } );
            task = tasks.find(item => item.id === id);
            res.writeHead(200).end(JSON.stringify(task));
        }
    },
    {
        method: 'DELETE',
        path: createRoutePath('/tasks/:id'),
        handler: (req, res) => {
            const { id } = req.params;
            database.delete('tasks', id);
            res.writeHead(204).end();
        }
    },
    {
        method: 'POST',
        path: createRoutePath('/tasks/import'),
        handler: (req, res) => {
            const result = [];
            const lines = req.body.split('\n').filter(line => line.trim() !== '');
            const headers = lines[0].split(',');
            for (let i = 1; i < lines.length; i++) {
                const obj = {};
                const currentline = lines[i].split(",");
                for (let j = 0; j < headers.length; j++) {
                    const key = headers[j].trim();
                    const value = currentline[j] ? currentline[j].trim() : "";
                    obj[key] = value;
                }
                result.push(obj);
            }
            result.forEach(item => {
                const task = { id: randomUUID(),
                            title: item.title,
                            description: item.description,
                            completed_at: null,
                            created_at: new Date(),
                            updated_at: new Date() };
                database.insert('tasks', task);
            });
            res.writeHead(201).end();
        }
    }
];