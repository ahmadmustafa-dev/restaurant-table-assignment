const mongoose = require("mongoose");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

// User Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["admin", "staff"],
    default: "staff",
  },
});

// User Model
const User = mongoose.model("User", userSchema);

// Table Schema
const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: String,
    required: true,
    unique: true,
  },
  capacity: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["Available", "Occupied", "Reserved", "Needs Cleaning"],
    default: "Available",
  },
});

// Table Model
const Table = mongoose.model("Table", tableSchema);

// Setup function
const setupDB = async () => {
  try {
    await connectDB();

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: "admin@gmail.com" });
    if (existingAdmin) {
      console.log("Admin user already exists.");
    } else {
      // Create admin user
      const adminUser = new User({
        name: "Admin",
        email: "admin@gmail.com",
        password: "12345678",
        phone: "1234567890",
        role: "admin",
      });
      await adminUser.save();
      console.log("Admin user created successfully.");
    }

    // Check if any tables exist
    const tableCount = await Table.countDocuments();
    if (tableCount === 0) {
      const initialTables = [
        { tableNumber: "1", capacity: 2, status: "Available" },
        { tableNumber: "2", capacity: 4, status: "Available" },
        { tableNumber: "3", capacity: 4, status: "Available" },
        { tableNumber: "4", capacity: 6, status: "Available" },
        { tableNumber: "5", capacity: 8, status: "Available" },
      ];
      await Table.insertMany(initialTables);
      console.log("Initial tables created successfully.");
    } else {
      console.log("Tables already exist.");
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log("Database setup complete.");
  } catch (error) {
    console.error("Error setting up database:", error.message);
    process.exit(1);
  }
};

// Run the setup
setupDB();
