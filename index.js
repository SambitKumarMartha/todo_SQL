const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt")
const express = require("express");
require("dotenv").config();
const app = express();
const { Pool } = require('pg')
const pool = new Pool({
    connectionString: process.env.DATA_BASE_URL
})
app.use(express.json());
const { middleware } = require("./authentication");

app.post("/signup", async (req, res) => {
    const username = req.body.username;
    const emailid = req.body.emailid;
    const password = req.body.password;
    const hashedpwd = await bcrypt.hash(password, 10);
    const response = await pool.query(`INSERT INTO users (username,emailid,password) VALUES ($1, $2, $3) RETURNING*`, [username, emailid, hashedpwd]);
    res.json({
        message: "hi you have succcessfully signed up",
        userid: response.rows[0].id
    })
})
app.post("/signin", async (req, res) => {
    const emailid = req.body.emailid;
    const password = req.body.password;
    const response = await pool.query(`SELECT * FROM users WHERE emailid=$1`, [emailid])
    const userexist = response.rows[0];//this you can understand by printing the response variable ---when therre is not user found then the user row must be empty if user present the user row must have the user name email and password in that row 
    if (!userexist) {
        res.status(404).json({
            message: "users with this credentials doesn't exist"
        })
        return;
    }
    else {
        const correctpass = await bcrypt.compare(password, userexist.password);//here the compare function get the hashed salted password from data base removes the salt from the string extract the hashed password compare it with plain text password 
        if (correctpass) {
            const token = jwt.sign({
                userid: userexist.id
            }, process.env.JWT_SECRET)
            res.json({
                message: "signin successfull",
                token: token
            })
        }
        else {
            res.status(403).json({
                message: "invalid password"
            })
            return;
        }

    }

})
app.post("/addtodo", middleware, async (req, res) => {
    const userid = req.userId
    const description = req.body.description;
    const title = req.body.title;
    const status = req.body.status;
    const response = await pool.query(`INSERT INTO todos(description,title,status,userid) VALUES($1,$2,$3,$4) RETURNING *`, [description, title, status, userid])
    if (!response.rows[0]) {
        res.status(402).json({
            message: "something went wrong!"
        })
        return;
    }
    res.json({
        message: "your todo added",
        response: response.rows[0]
    })

})
app.post("/deletetodo", middleware, async (req, res) => {
    const userid = req.userId;
    const deltodo = req.body.deltodo;
    const response = await pool.query(`DELETE FROM todos WHERE id=$1 AND userid=$2 RETURNING *`, [deltodo, userid])
    if (!response.rows[0]) {//when we returnig the row from responce it consist the deleted row 
        res.status(401).json({
            message: "the todo is not deleted successfully"
        })
        return;
    }
    res.json({

        message: "the todo is deleted successfully ",
        response: response.rows

    })
})
app.get("/gettodo", middleware, async (req, res) => {
    const userid = req.userId;
    const response = await pool.query(`SELECT * FROM todos WHERE userid=$1`, [userid])
    if (!response.rows[0]) {
        res.json({
            message: "todo not found"
        })
        return;
    }
    res.json({
        message: "your todo are this",
        response: response.rows
    })

})
app.listen(5000);