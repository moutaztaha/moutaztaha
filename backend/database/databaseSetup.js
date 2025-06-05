import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';

const DBSOURCE = './backend/database/wms.db'; // Path relative to project root

const db = new sqlite3.Database(DBSOURCE, (err) => {
  if (err) {
    // Cannot open database
    console.error('Error opening database:', err.message);
    throw err;
  } else {
    console.log('Connected to the SQLite database.');
  }
});

const createTables = async () => {
  const createRolesTableSql = `
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );
  `;

  const createUsersTableSql = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role_id INTEGER,
      FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
    );
  `;

  try {
    await new Promise((resolve, reject) => {
      db.exec(createRolesTableSql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    console.log('Roles table created or already exists.');

    await new Promise((resolve, reject) => {
      db.exec(createUsersTableSql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    console.log('Users table created or already exists.');
  } catch (err) {
    console.error('Error creating tables:', err.message);
    throw err;
  }
};

const populateRoles = async () => {
  const roles = ['admin', 'staff', 'supervisor', 'viewer'];
  const insertSql = 'INSERT OR IGNORE INTO roles (name) VALUES (?)';

  for (const roleName of roles) {
    try {
      await new Promise((resolve, reject) => {
        db.run(insertSql, [roleName], function (err) {
          if (err) {
            reject(err);
          } else {
            if (this.changes > 0) {
              console.log(`Role '${roleName}' inserted with ID ${this.lastID}`);
            } else {
              console.log(`Role '${roleName}' already exists.`);
            }
            resolve();
          }
        });
      });
    } catch (err) {
      console.error(`Error inserting role ${roleName}:`, err.message);
      // Decide if you want to throw or continue
    }
  }
};

const createDefaultAdmin = async () => {
  const adminUsername = 'admin';
  const adminPassword = 'admin123'; // Temporary password, will be hashed
  const adminRoleName = 'admin';

  try {
    // Check if admin user already exists
    const existingAdmin = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE username = ?', [adminUsername], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (existingAdmin) {
      console.log(`Admin user '${adminUsername}' already exists.`);
      return;
    }

    // Get admin role ID
    const adminRole = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM roles WHERE name = ?', [adminRoleName], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!adminRole) {
      console.error(`Role '${adminRoleName}' not found. Cannot create admin user.`);
      // This case should ideally not happen if populateRoles runs first and succeeds
      const tempAdminRoleId = await new Promise((resolve, reject) => {
        db.run('INSERT INTO roles (name) VALUES (?)', [adminRoleName], function(err) {
          if(err) reject(err);
          else resolve(this.lastID);
        });
      });
      adminRole = { id: tempAdminRoleId };
      console.log(`Role '${adminRoleName}' created with ID ${adminRole.id}.`)
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const insertUserSql = 'INSERT INTO users (username, password_hash, role_id) VALUES (?, ?, ?)';

    await new Promise((resolve, reject) => {
      db.run(insertUserSql, [adminUsername, hashedPassword, adminRole.id], function (err) {
        if (err) {
          reject(err);
        } else {
          console.log(`Default admin user '${adminUsername}' created with ID ${this.lastID}.`);
          resolve();
        }
      });
    });

  } catch (err) {
    console.error('Error creating default admin user:', err.message);
  }
};

const initializeDatabase = async () => {
  console.log('Initializing database...');
  await createTables();
  await populateRoles();
  await createDefaultAdmin();
  await createItemsTable(); // Add items table creation
  await createUpdatedAtTrigger('items'); // Add trigger for items table
  console.log('Database initialization complete.');
};

const createItemsTable = async () => {
  const createItemsTableSql = `
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      quantity INTEGER DEFAULT 0,
      min_stock INTEGER DEFAULT 0,
      max_stock INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await new Promise((resolve, reject) => {
      db.exec(createItemsTableSql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    console.log('Items table created or already exists.');
  } catch (err) {
    console.error('Error creating items table:', err.message);
    throw err;
  }
};

// Generic function to create updated_at triggers
const createUpdatedAtTrigger = async (tableName) => {
  const triggerSql = `
    CREATE TRIGGER IF NOT EXISTS set_${tableName}_updated_at
    AFTER UPDATE ON ${tableName}
    FOR EACH ROW
    BEGIN
      UPDATE ${tableName}
      SET updated_at = CURRENT_TIMESTAMP
      WHERE id = OLD.id;
    END;
  `;
  try {
    await new Promise((resolve, reject) => {
      db.exec(triggerSql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    console.log(`updated_at trigger for table '${tableName}' created or already exists.`);
  } catch (err) {
    console.error(`Error creating updated_at trigger for ${tableName}:`, err.message);
    // Not throwing error here as triggers might be considered optional
  }
};

// Export the db instance and initialization function
export { db, initializeDatabase };

// Close the database connection when the process exits
// This might be problematic for long-running servers if not handled carefully.
// For a server, you typically keep the connection open.
// process.on('exit', () => db.close());
// For now, we might call initializeDatabase() on server start and keep db open.
// db.close() will be handled explicitly if needed or on app shutdown.
// For scripts, it's fine. For a server, this immediate close is not ideal.
// Let's remove the automatic close for now.
// db.close((err) => {
//   if (err) {
//     return console.error(err.message);
//   }
//   console.log('Closed the database connection.');
// });
