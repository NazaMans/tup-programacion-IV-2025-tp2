import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { query, body } from "express-validator";

const router = express.Router();

const validarAlumno = [
  body("nombre").isAlpha("es-ES",{ignore: " "}).isLength({max: 45}).withMessage("El nombre debe existir y ser caracteres"),
  body("materia_id").isInt({min:1}).withMessage("Debe existir materia_id y ser un numero mayor a 0"),
  body("nota1").isFloat({min:0,max:10}).withMessage("nota1 debe existir y ser minimo 0 y maximo 10"),
  body("nota2").isFloat({min:0,max:10}).withMessage("nota2 debe existir y ser minimo 0 y maximo 10"),
  body("nota3").isFloat({min:0,max:10}).withMessage("nota3 debe existir y ser minimo 0 y maximo 10")
]

//GET
router.get("/", async (req, res) => {

let sql =
    "SELECT a.id, a.nombre, m.nombre AS materia, a.nota1, a.nota2, a.nota3  " +
    "FROM `ej3-alumnos` a " +
    "JOIN `ej3-materias` m ON a.materia_id = m.id ";

  const [rows] = await db.execute(sql);

  res.json({ success: true, data: rows });
  
});


//GET con id
router.get("/:id",validarId,verificarValidaciones, async (req, res) => {

  const id = req.params.id;

  const [verificarExistencia] = await db.execute("SELECT * FROM `ej3-alumnos` WHERE id = ?", [id]);

  if (verificarExistencia.length === 0){
    return res.status(404).json({success: false, message: "El alumno no existe"});
  }

  const [rows] = await db.execute("SELECT * FROM `ej3-alumnos` WHERE id = ?", [id]);
  res.json({ success: true, data: rows });
  
});


//POST
router.post("/",validarAlumno,verificarValidaciones, async (req, res) => {
   
  const {nombre,materia_id , nota1, nota2, nota3} = req.body;

  const [validarMateria] = await db.execute("SELECT * FROM `ej3-materias` WHERE id = ?", [materia_id]);

  if (validarMateria.length === 0){
    return res.status(400).json({sucess: false, message: "La materia no existe"});
  }

  // const [validarNombre] = await db.execute("SELECT * FROM `ej3-alumnos` WHERE nombre = ?", [nombre])

  // if (validarNombre.length > 0){
  //   return res.status(400).json({sucess: false, message: "El alumno ya existe"})
  // }

  const [validarMatYAlumno] = await db.execute("SELECT * FROM `ej3-alumnos` WHERE nombre = ? AND materia_id = ?",[nombre,materia_id]);

  if (validarMatYAlumno.length > 0){
    return res.status(400).json({success: false, message: "El alumno ya tiene esa materia"});
  }

  const [result] = await db.execute(
    "INSERT INTO `ej3-alumnos` (nombre, materia_id, nota1, nota2, nota3) VALUES (?,?,?,?,?)",
    [nombre, materia_id, nota1, nota2, nota3]
  );
  res.status(201).json({
    success: true,
    data: { id: result.insertId, nombre, materia_id, nota1, nota2, nota3 },
  });

});



//PUT
router.put("/:id",validarId,validarAlumno,verificarValidaciones, async (req, res) => {
   
  const id = req.params.id;

  const {nombre,materia_id, nota1, nota2, nota3} = req.body;

  const [validarAlumno] = await db.execute("SELECT * FROM `ej3-alumnos` WHERE id= ?",[id]);

  if (validarAlumno.lenght === 0){
    return res.status(404).json({success: false, message: "Alumno no encontrada"});
  }

  const [validarMateria] = await db.execute("SELECT * FROM `ej3-materias` WHERE id = ?", [materia_id]);

  if (validarMateria.length === 0){
    return res.status(400).json({sucess: false, message: "La materia no existe"});
  }

  const [validarMatYAlumno] = await db.execute("SELECT * FROM `ej3-alumnos` WHERE nombre = ? AND materia_id = ? AND id != ?",[nombre, materia_id, id]);

  if (validarMatYAlumno.length > 0){
    return res.status(400).json({success: false, message: "El alumno ya esta en esa materia"});
  }

  const [result] = await db.execute("UPDATE `ej3-alumnos` SET nombre= ?, materia_id=?, nota1=?, nota2=?, nota3=? WHERE id = ?",[nombre,materia_id, nota1, nota2, nota3,id]);

  res.json({success: true, data: {id, nombre, materia_id, nota1, nota2, nota3}});

});



//DELETE
router.delete("/:id",validarId, verificarValidaciones, async (req, res) => {
  
  const id = req.params.id;

  const [validarExistencia] = await db.execute("SELECT * FROM `ej3-alumnos` WHERE id=?", [id]);

  if (validarExistencia.length === 0){
    return res.status(404).json({success: false, message: "El alumno no existe"});
  }

  await db.execute("DELETE FROM `ej3-alumnos` WHERE id=?", [id]);

  res.json({ success: true, data: id });
});

export default router;