import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './database/databaseSetup.js';
import authRoutes from './routes/authRoutes.js'; // Import auth routes
import itemRoutes from './routes/itemRoutes.js'; // Import item routes
import dashboardRoutes from './routes/dashboardRoutes.js'; // Import dashboard routes
import fileImportRoutes from './routes/fileImportRoutes.js'; // Import file import routes

// Initialize Database
initializeDatabase().then(() => {
  console.log('Database initialized successfully.');

  // Create Express app
  const app = express();

  // Middleware
  app.use(cors()); // Enable CORS for all routes
  app.use(express.json()); // Middleware to parse JSON bodies

  // API Routes
  app.use('/api/auth', authRoutes); // Use auth routes
  app.use('/api/items', itemRoutes); // Use item routes
  app.use('/api/dashboard', dashboardRoutes); // Use dashboard routes
  app.use('/api/import', fileImportRoutes); // Use file import routes

  // Test route
  app.get('/api/test', (req, res) => {
    res.json({ message: 'Server is working!' });
  });

  // Start server
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });

}).catch(error => {
  console.error('Failed to initialize database:', error);
  process.exit(1); // Exit if DB initialization fails
});
