const mongoose = require ("mongoose");

const connectDB = async () => {

try{
   // await mongoose.connect(process.env.MONGO_URI);
    //its connect my database to the node js 
    await mongoose.connect(process.env.MONGO_URI, {
  autoSelectFamily: false,
});
console.log("MongoDB is connect successfully!!!");
console.log("Database Name:", mongoose.connection.name);
}catch(error){

//console.log("Mongo not connect Sucessfully ", error.message);
//if my server not connected to database pls stop   the server 
 console.error("MongoDB connection failed!");
  console.error("Error name:", error.name);
  console.error("Error message:", error.message);
  console.error("Error code:", error.code);

process.exit(1);

}


};
module.exports= connectDB;
