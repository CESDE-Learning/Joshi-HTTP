const { getPool } = require("../database/connection")
const { handleError } = require("../utils/errorHandler")

// Login de usuario
const login = async (req, res) => {
  try {
    const { usuario, contrasena } = req.body

    if (!usuario || !contrasena) {
      return res.status(400).json({ message: "Usuario y contraseña son requeridos" })
    }

    const pool = getPool()
    const connection = await pool.getConnection()
    const [rows] = await connection.query("SELECT id, rol, usuario FROM roles WHERE usuario = ? AND contrasena = ?", [
      usuario,
      contrasena,
    ])
    connection.release()

    if (rows.length > 0) {
      res.status(200).json(rows[0])
    } else {
      res.status(401).json({ message: "Credenciales incorrectas" })
    }
  } catch (error) {
    handleError(res, error, "Error al verificar el inicio de sesión")
  }
}

// Registro de usuario
const registro = async (req, res) => {
  try {
    const { usuario, contrasena, rol } = req.body

    if (!usuario || !contrasena || !rol) {
      return res.status(400).json({ message: "Usuario, contraseña y rol son requeridos" })
    }

    const rolesPermitidos = ["administrador", "vendedor"]
    if (!rolesPermitidos.includes(rol)) {
      return res.status(400).json({ message: "Rol no válido. Use: administrador o vendedor" })
    }

    const pool = getPool()
    const connection = await pool.getConnection()
    try {
      const [result] = await connection.query(
        "INSERT INTO roles (rol, usuario, contrasena) VALUES (?, ?, ?)",
        [rol, usuario, contrasena]
      )
      res.status(201).json({
        message: "Usuario registrado con éxito",
        id: result.insertId,
        usuario,
        rol,
      })
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        res.status(409).json({ message: "El nombre de usuario ya está en uso" })
      } else {
        throw err
      }
    } finally {
      connection.release()
    }
  } catch (error) {
    handleError(res, error, "Error al registrar el usuario")
  }
}

module.exports = {
  login,
  registro,
}
