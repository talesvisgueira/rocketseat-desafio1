import fs from 'node:fs/promises';
import { URL } from 'node:url';

const databasePath = new URL('../data/db.json', import.meta.url);

export class Database {

    #database = {}

    constructor() {
        fs.readFile(databasePath, 'utf-8')
            .then(data => {
                this.#database = JSON.parse(data)
            })
            .catch(() => {
                this.#persist()
            })
    }

    #persist() {
        fs.writeFile(databasePath, JSON.stringify(this.#database))
    }

    select(table,search) {
        if (!this.#database[table]) {
            this.#database[table] = []
        }
        let data = this.#database[table]
        
        if(search){
            data = data.filter(row => {
                return Object.entries(search).some(([key, value]) => {
                    return row[key].toLowerCase().includes(value.toLowerCase())
                });
            });
        }
        return data;
    }

    insert(table, data) {
        if (Array.isArray(this.#database[table])) {
            this.#database[table].push(data)
        } else {
            this.#database[table] = [data]
        }
        this.#persist();
        return data;
    }

    delete(table, id) {
        const rowIndex = this.select(table).findIndex(item => item.id === id)
        if (rowIndex > -1) {
            this.#database[table].splice(rowIndex, 1)
            this.#persist()
        }
    }

    update(table, id, data) {
        const tableData = this.select(table)
        const index = tableData.findIndex(item => item.id === id)
        if (index !== -1) {
            tableData[index] = { ...tableData[index], ...data }
        }
    }

}