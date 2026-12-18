const { Server } = require("socket.io")

let io

const initializeSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST", "DELETE"]
        }
    })

    io.on("connection", (socket) => {
        console.log("User Connected:", socket.id)

        // Send online users count
        io.emit("online_users", io.engine.clientsCount)

        socket.on("disconnect", () => {
            console.log("User Disconnected:", socket.id)

            // Update online users count
            io.emit("online_users", io.engine.clientsCount)
        })
    })

    return io
}

const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO is not initialized")
    }

    return io
}

module.exports = { initializeSocket, getIO }
