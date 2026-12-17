const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const db = require("./db");
const app = express();
app.use(cors());
app.use(express.json());
//server frontend files
app.use(express.static(path.join(__dirname, "public")));
//test route
app.get("/api", (req, res)=>{
    res.json({message: "Student API is Working"});
});
//get all students
app.get("/api/students", async (req,res)=>{
    try{
        const [students] = await db.query(
            "SELECT * FROM students ORDER BY id DESC"
        );
        res.json(students);
    }catch(error){
        res.status(500).json({message: error.message});
    }
});
//add student
app.post("/api/students", async(req, res)=>{
    try{
        const{name, email, age} = req.body;
        if(!name || !email || age === undefined || age === ""){
            return res.status(400).json({
                message: "Please provide name, email and age."
            });
        }
        const [result]= await db.query(
            "INSERT INTO students(name, email, age) VALUES(?, ?, ?)",
            [name,email,Number(age)]

        );
        res.status(201).json({
            message: "Student added successsfully!",
            id: result.insertId
        });
    }catch (error){
        res.status(500).json({message: error.message});
    }
});
//update student
app.put("/api/students/:id", async(req,res)=>{
    try{
        const{name, email, age} = req.body;
        const {id} = req.params;
        if(!name || !email || age === undefined || age === ""){
            return res.status(400).json({
                message: "Please provide name, email and age."
            });
        }
        const [result] = await db.query(
            "UPDATE students SET name = ?, email = ?, age=? WHERE id = ?",
            [name,email,Number(age),id]
        );
        if(result.affectedRows=== 0){
            return res.status(404).json({
                message: "student not found"
            });
    }
    res.json({message: "student update successfully"});
    }catch(error){
        res.status(500).json({message: error.message});
    }
});
//delete a student
app.delete("/api/students/:id",async (req,res)=>{
    try{
        const{id} = req.params;
        const [result] = await db.query(
            "DELETE FROM students WHERE id = ?",
            [id]
        );
        if(result.affectedRows === 0){
            return res.status(404).json({
                message: "student not found"
            });
        }
        res.json({message: "student Deleted successfully"});
    }catch(error){
        res.status(500).json({message: error.message});
    }
    
});
//start server

async function startServer() {
    try {
        console.log("Checking database connection...");

        await db.query("SELECT 1");

        console.log("MySQL database connected!");

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed!");
        console.error("Full error:", error);
    }
}

startServer();
