import crypto from "crypto"
import express from "express"
import fs from "fs"
import { title } from "process"

const app = express()

app.use(express.json())

const time = () => new Date().toISOString()

app.post("/newnote", (req, res) => {
    const {title, content} = req.body

    if(!content){
        return res.status(400).json('Note can not be created')
    }

    if(!fs.existsSync("db.json")){
        fs.writeFileSync("db.json", "[]")
    }

    const notes = JSON.parse(fs.readFileSync("db.json", "utf-8"))

   const note = {
        id: crypto.randomBytes(5).toString("hex"),
        title,
        content,
        createdAt: time(),
        updatedAt: null
    }

    notes.push(note)

    fs.writeFileSync("db.json", JSON.stringify(notes, null, 2))

    res.json('Your note has been created successfully')
})

app.patch("/updatenote/:id", (req, res) => {
    const id = req.params.id
    const { title, content } = req.body

    const notes = JSON.parse(fs.readFileSync("db.json", "utf-8"))

    const reqNote = notes.find((note) => note.id == id)

    if(!reqNote){
        return res.status(404).send('Sorry, cant find that')
    }

    if (title) reqNote.title = title
    if (content) reqNote.content = content

    reqNote.updatedAt = time()
    
    fs.writeFileSync("db.json", JSON.stringify(notes, null, 2))
    
    res.json('Your note has been updated successfully')
})

app.get("/sort/:order", (req, res) => {
    const order = req.params.order

    const notes = JSON.parse(fs.readFileSync("db.json", "utf-8"))

    notes.sort((a, b) => {
        return order === "descending"
        ? new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
        : new Date(a.updatedAt ||a.createdAt) - new Date(b.updatedAt || b.createdAt)
    })
        
    return res.json(notes)
})

app.get("/note/:id", (req, res) => {
     const id = req.params.id

    const notes = JSON.parse(fs.readFileSync("db.json", "utf-8"))

    const reqNote = notes.find((note) => note.id == id)

    res.json(reqNote)
})

app.delete("/deletenote/:id", (req, res) => {
    const id = req.params.id

    let notes = JSON.parse(fs.readFileSync("db.json", "utf-8"))

    const reqNote = notes.find((note) => note.id == id)

    if(!reqNote){
        return res.status(404).send('Sorry, cant find that')
    }

    notes = notes.filter((note) => note.id !== id)

    fs.writeFileSync("db.json", JSON.stringify(notes, null, 2))
    
    res.json('Your note has been deleted successfully')
})

app.listen(3000, () => {
    console.log("Server is running");
})