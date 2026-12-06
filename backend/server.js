import express from "express";                  //  import Express (ES module syntax)
import cors from 'cors'                         //  CORS middleware to allow cross-origin requests
import 'dotenv/config'                          //  auto-loads .env into process.env (shortcut)
import { connectDB } from "./config/db.js";     //  function to connect to DB (your file)
import userRouter from "./routes/userRoute.js"; //  router for user-related routes
import taskRouter from "./routes/taskRoute.js";

const app = express();                          //  create express app
const port = process.env.PORT || 4000;          //  use PORT from env or fallback to 4000

// Middleware
app.use(cors());                                //  enable CORS for all origins (careful in prod)
app.use(express.json());                        //  parse incoming JSON bodies
app.use(express.urlencoded({extended:true}));   //  parse urlencoded (form) bodies; extended:true allows nested objects

// DB Connect
connectDB();                                    //  call your DB connect function (may be async)

// Routes
app.use("/api/user",userRouter)                 //  all routes defined in userRouter are mounted at /api/user
app.use("/api/task",taskRouter)
app.get('/',(req,res)=>{                        //   simple root route (health-check)
    res.send('API WORKING')
})

// Start server
app.listen(port,()=>{                           //  begin listening on port
    console.log(`Server Started on http://localhost:${port}`)
})
