import mongoose from "mongoose";

// Configuración de conexión a MongoDB
export const connectDB = async () => {
  try {
    const mongodb_uri =
      process.env.MONGO_URI || "mongodb://localhost:27017/ecommerce";

    await mongoose.connect(mongodb_uri);

    console.log("✅ Conectado a MongoDB exitosamente");
  } catch (error) {
    console.error("❌ Error al conectar a MongoDB:", error.message);
    process.exit(1);
  }
};

// Desconectar de MongoDB
export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log("✅ Desconectado de MongoDB");
  } catch (error) {
    console.error("❌ Error al desconectar MongoDB:", error.message);
  }
};
