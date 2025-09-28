import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { query, body } from "express-validator";

const router = express.Router();

const validarMateria = [
  body("nombre").isAlpha("es-ES",{ignore: " "}).isLength({max: 45}).withMessage("El nombre debe existir y ser caracteres"),
]

//GET
router.get("/", async (req, res) => {

 const [rows] = await db.execute("SELECT * FROM `ej3-materias`");

 res.json({success: true, data: rows});

});

//GET con id
router.get("/:id",validarId,verificarValidaciones, async (req, res) => {

  const id = req.params.id;

  const [verificarExistencia] = await db.execute("SELECT * FROM `ej3-materias` WHERE id = ?", [id]);

  if (verificarExistencia.length === 0){
    return res.status(404).json({success: false, message: "La materia no existe"});
  }

 const [rows] = await db.execute("SELECT * FROM `ej3-materias` WHERE id = ?", [id]);

 res.json({success: true, data: rows});

});



//POST
router.post("/",validarMateria,verificarValidaciones, async (req, res) => {
   
  const {nombre} = req.body;

  const [validarExistencia] = await db.execute("SELECT * FROM `ej3-materias` WHERE nombre = ?", [nombre]);

  if (validarExistencia.length > 0){
    return res.status(400).json({success: false, message: "La materia ya existe"});
  }

  const [result] = await db.execute(
    "INSERT INTO `ej3-materias` (nombre) VALUES (?)",
    [nombre]
  );
  res.status(201).json({
    success: true,
    data: { id: result.insertId, nombre},
  });

});

//PUT
router.put("/:id",validarId,validarMateria,verificarValidaciones, async (req, res) => {

  const id = req.params.id;

  const [verificarExistencia] = await db.execute("SELECT * FROM `ej3-materias` WHERE id= ?", [id]);

  if (verificarExistencia.length === 0){
    return res.status(404).json({success: false, message: "La materia no existe"});
  }

  const {nombre} = req.body;

  const [validarDuplicado] = await db.execute("SELECT * FROM `ej3-materias` WHERE nombre = ? AND id != ?",[nombre, id]);

  if (validarDuplicado.length > 0){
    return res.status(400).json({success: false, message: "La materia ya existe"});
  }

  const [result] = await db.execute("UPDATE `ej3-materias` SET nombre= ? WHERE id = ?",[nombre,id]);

  res.json({success: true, data: {id, nombre}});

});

//DELETE
router.delete("/:id",validarId,verificarValidaciones, async (req, res) => {
  
  const id = req.params.id;

  const [verificarExistencia] = await db.execute("SELECT * FROM `ej3-materias` WHERE id= ?", [id]);

  if (verificarExistencia.length === 0){
    return res.status(404).json({success: false, message: "La materia no existe"});
  }

  const [validarUso] = await db.execute("SELECT * FROM `ej3-alumnos` WHERE materia_id = ?", [id]);

  if (validarUso.length > 0){
    return res.status(400).json({success: false, message: "La materia esta siendo usada por un alumno, no puede ser eliminada"})
  }

  await db.execute("DELETE FROM `ej3-materias` WHERE id=?", [id]);
  res.json({ success: true, data: id });
});

export default router;
