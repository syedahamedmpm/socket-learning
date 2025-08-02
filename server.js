import express from "express";
import http from "http";
import { Server } from "socket.io";
import { v4 as uuid } from "uuid";

const app = express();
const server = http.createServer(app);

const socketIo = new Server(server, {
  cors: {
    origin: "*",
    // origin: "http://127.0.0.1:5500",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

let todoList = [];

const todoListNameSpace = socketIo.of("/todo");
todoListNameSpace.on("connection", (socket) => {
  console.log("New Connection Established");
  socket.emit("update", todoList);
  socket.on("newItem", (item) => {
    const todoItem = { id: uuid(), value: item };
    todoList.push(todoItem);
    todoListNameSpace.emit("update", todoList);
  });

  socket.on("updateItem", (itemObj) => {
    const index = todoList.findIndex((item) => item.id === itemObj.id);
    if (index !== -1) {
      todoList[index].value = itemObj.value;
      todoListNameSpace.emit("update", todoList);
    }
  });

  socket.on("deleteItem", (id) => {
    todoList = todoList.filter((item) => item.id !== id);
    todoListNameSpace.emit("update", todoList);
  });

  socket.on("disconnect", () => {
    console.log("Client Disconnected");
  });
});

server.listen(3000, () => {
  console.log("===================App Is Running================");
});
