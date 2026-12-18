require("../instrument")
require("dotenv").config()
const express = require("express")
const http = require("http")
const connectDB = require("../src/config/db")
const { initializeSocket } = require("../src/config/socket")
const itemRoutes = require("../src/routes/itemRoutes")
const errorHandler = require("../src/middlewares/errorHandler")
const cors = require("cors")

const app = express()
const server = http.createServer(app)
app.use(cors({
    origin: [
        "http://localhost:5173",
        process.env.CLIENT_URL
    ].filter(Boolean)
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
const path = require("path")

app.use(express.static(path.join(__dirname)))
app.use("/api/items", itemRoutes)
app.use(errorHandler)

initializeSocket(server)


const PORT = process.env.PORT || 4000

const startServer = async () => {
    await connectDB()

    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })
}

startServer()