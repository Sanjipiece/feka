import fs from "fs"
import path from "path"

const DB_FILE = path.join(process.cwd(), "data", "users.json")

function ensureDataDir() {
  const dir = path.dirname(DB_FILE)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

function readDatabase(): any[] {
  ensureDataDir()
  try {
    if (!fs.existsSync(DB_FILE)) {
      return []
    }
    const data = fs.readFileSync(DB_FILE, "utf-8")
    return JSON.parse(data) || []
  } catch {
    return []
  }
}

function writeDatabase(data: any[]) {
  ensureDataDir()
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8")
}

export function initDatabase() {
  ensureDataDir()
  if (!fs.existsSync(DB_FILE)) {
    writeDatabase([])
  }
}

export function saveUser(email: string, password: string) {
  try {
    const users = readDatabase()

    // Check if email already exists
    if (users.some((u) => u.email === email)) {
      return { success: false, error: "Email already registered" }
    }

    // Add new user
    const newUser = {
      id: users.length + 1,
      email,
      password,
      created_at: new Date().toISOString(),
    }

    users.push(newUser)
    writeDatabase(users)

    return { success: true }
  } catch (error: any) {
    return { success: false, error: "Failed to save user" }
  }
}

export function getUser(email: string) {
  const users = readDatabase()
  return users.find((u) => u.email === email)
}

export function getAllUsers() {
  const users = readDatabase()
  // Return without passwords for security
  return users.map((u) => ({
    id: u.id,
    email: u.email,
    created_at: u.created_at,
  }))
}
