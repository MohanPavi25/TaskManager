import mongoose from "mongoose";

export const connectDB = async () => {
  await mongoose
    .connect(
      "mongodb+srv://pmohankumar2512:taskmanager22@cluster0.lzt2d0j.mongodb.net/TaskManager"
    )
    .then(() => console.log("DB CONNECTED"))
    .catch(()=> console.log("DB NOT CONNECTED")
    );
};


//db -> Modals -> Controllers -> Routes -> Server.js(app.js)