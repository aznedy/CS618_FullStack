// io instance for the backend

let io = null
export function handleSocket(socketServer) {
  io = socketServer
  io.on('connection', (socket) => {
    console.log('user connected:', socket.id)
    socket.on('disconnect', () => {
      console.log('user disconnected:', socket.id)
    })
  })
}

// sends event to every connected client
export function broadcast(event, payload) {
  if (io) io.emit(event, payload)
}
