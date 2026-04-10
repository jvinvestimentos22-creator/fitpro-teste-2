import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const DB_FILE = path.join(process.cwd(), "db.json");

  // Initialize DB if not exists
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({
      users: [],
      students: [],
      evaluations: [],
      workouts: []
    }, null, 2));
  }

  app.use(express.json());

  // Helper to read/write DB
  const readDB = () => JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
  const writeDB = (data: any) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

  // API Routes
  app.post("/api/signup", (req, res) => {
    const { email, password, name } = req.body;
    const db = readDB();
    if (db.users.find((u: any) => u.email === email)) {
      return res.status(400).json({ error: "Email já cadastrado" });
    }
    const newUser = { id: Date.now().toString(), email, password, name };
    db.users.push(newUser);
    writeDB(db);
    res.json({ success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email } });
  });

  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    
    // Check database users
    const user = db.users.find((u: any) => u.email === email && u.password === password);
    
    if (user) {
      res.json({ token: "mock-token", user: { id: user.id, email: user.email, name: user.name } });
    } else if (email === "admin@fitpro.com" && password === "admin123") {
      // Keep fallback for initial test
      res.json({ token: "mock-token", user: { email, name: "Personal Trainer" } });
    } else {
      res.status(401).json({ error: "Credenciais inválidas" });
    }
  });

  app.get("/api/students", (req, res) => {
    const db = readDB();
    res.json(db.students);
  });

  app.post("/api/students", (req, res) => {
    const db = readDB();
    const newStudent = { ...req.body, id: Date.now().toString() };
    db.students.push(newStudent);
    writeDB(db);
    res.json(newStudent);
  });

  app.get("/api/evaluations/:studentId", (req, res) => {
    const db = readDB();
    const evals = db.evaluations.filter((e: any) => e.studentId === req.params.studentId);
    res.json(evals);
  });

  app.post("/api/evaluations", (req, res) => {
    const db = readDB();
    const newEval = { ...req.body, id: Date.now().toString(), date: new Date().toISOString() };
    db.evaluations.push(newEval);
    writeDB(db);
    res.json(newEval);
  });

  app.get("/api/workouts/:studentId", (req, res) => {
    const db = readDB();
    const workouts = db.workouts.filter((w: any) => w.studentId === req.params.studentId);
    res.json(workouts);
  });

  app.post("/api/workouts", (req, res) => {
    const db = readDB();
    const newWorkout = { ...req.body, id: Date.now().toString(), updatedAt: new Date().toISOString() };
    db.workouts.push(newWorkout);
    writeDB(db);
    res.json(newWorkout);
  });

  app.put("/api/workouts/:id", (req, res) => {
    const db = readDB();
    const index = db.workouts.findIndex((w: any) => w.id === req.params.id);
    if (index !== -1) {
      db.workouts[index] = { ...db.workouts[index], ...req.body, updatedAt: new Date().toISOString() };
      writeDB(db);
      res.json(db.workouts[index]);
    } else {
      res.status(404).json({ error: "Workout not found" });
    }
  });

  app.delete("/api/workouts/:id", (req, res) => {
    const db = readDB();
    db.workouts = db.workouts.filter((w: any) => w.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
