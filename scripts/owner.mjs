import { DatabaseSync } from 'node:sqlite'
import { readFileSync, mkdirSync } from 'node:fs'
import { randomBytes, scryptSync } from 'node:crypto'
import { resolve } from 'node:path'
const root = resolve(process.env.LITTLEVERSE_DATA || 'data')
mkdirSync(root, { recursive: true, mode: 0o700 })
const db = new DatabaseSync(resolve(root, 'littleverse.db'))
db.exec(readFileSync('migrations/001.sql', 'utf8'))
const salt = randomBytes(16).toString('hex')
const password = process.env.NEW_OWNER_PASSWORD || randomBytes(24).toString('base64url')
if (password.length < 16 || password.length > 200) throw Error('Use a password of 16–200 characters')
const hash = scryptSync(password, salt, 64).toString('hex')
db.exec('BEGIN IMMEDIATE')
db.prepare("INSERT OR REPLACE INTO owners(id,role,secret) VALUES(1,'owner',?)").run(salt + '.' + hash)
db.exec('DELETE FROM sessions; COMMIT')
if (!process.env.NEW_OWNER_PASSWORD) console.log(password)
db.close()
