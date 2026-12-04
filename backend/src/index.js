const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Obtener categorías
app.get("/api/categorias", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM categorias ORDER BY id ASC");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// READ (Obtener todos los spots)
app.get("/api/spots", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, c.nombre AS categoria_nombre
      FROM spots s
      LEFT JOIN categorias c ON s.categoria_id = c.id
      ORDER BY s.id DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE (Crear un nuevo spot)
app.post("/api/spots", async (req, res) => {
  try {
    const {
      nombre,
      categoria_id,
      descripcion,
      direccion,
      referencia,
      wifi,
      enchufes,
      latitud,
      longitud,
      calificacion,
    } = req.body;
    const result = await pool.query(
      `INSERT INTO spots (nombre, categoria_id, descripcion, direccion, referencia, wifi, enchufes, latitud, longitud, calificacion)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [
        nombre,
        categoria_id,
        descripcion,
        direccion,
        referencia || "",
        wifi ?? true,
        enchufes ?? true,
        latitud,
        longitud,
        calificacion || 5,
      ],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE (Actualizar un spot)
app.put("/api/spots/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nombre,
      categoria_id,
      descripcion,
      direccion,
      referencia,
      wifi,
      enchufes,
      latitud,
      longitud,
      calificacion,
    } = req.body;
    const result = await pool.query(
      `UPDATE spots
       SET nombre=$1, categoria_id=$2, descripcion=$3, direccion=$4, referencia=$5, wifi=$6, enchufes=$7, latitud=$8, longitud=$9, calificacion=$10
       WHERE id=$11 RETURNING *`,
      [
        nombre,
        categoria_id,
        descripcion,
        direccion,
        referencia,
        wifi,
        enchufes,
        latitud,
        longitud,
        calificacion,
        id,
      ],
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE (Eliminar un spot)
app.delete("/api/spots/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM spots WHERE id = $1", [id]);
    res.json({ message: "Spot eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});