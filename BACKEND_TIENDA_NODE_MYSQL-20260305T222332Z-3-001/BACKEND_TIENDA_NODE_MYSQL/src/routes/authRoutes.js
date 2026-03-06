const express = require("express")
const { login, registro } = require("../controllers/authController")

const router = express.Router()

// POST /api/login
router.post("/login", login)

// POST /api/registro
router.post("/registro", registro)

module.exports = router
