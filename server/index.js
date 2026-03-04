const express = require("express");
const app = express();
 app.get("/", (req, res) => {
res.send("Backend is running");
});
app.post("/chat", (req, res) => {
    const userMessage = req.body.message;
    res.json({
        reply: "Hey i heared you say: " + userMessage
    })
})
app.listen(5000, () => {
console.log("Server started on port 5000");
});
