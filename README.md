# TypeScript Tutorial - Standalone Project

A beginner-friendly TypeScript tutorial project to learn TypeScript from scratch. This project demonstrates TypeScript fundamentals and different ways to compile and run TypeScript code.

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (v18 or higher recommended)
  - Download from [nodejs.org](https://nodejs.org/)
  - Verify installation: `node --version`
- **npm** (comes with Node.js)
  - Verify installation: `npm --version`

## 🚀 Installation

### Step 1: Clone or Navigate to the Project

```bash
cd typescript-tutorial
```

### Step 2: Install Dependencies

Install all required dependencies (TypeScript and ts-node):

```bash
npm install
```

This will install:
- `typescript` - The TypeScript compiler
- `ts-node` - TypeScript execution environment for Node.js

### Step 3: Verify Installation

Check that TypeScript is installed correctly:

```bash
npx tsc --version
```

You should see the TypeScript version (e.g., `Version 5.9.3`)

## 📁 Project Structure

```
typescript-tutorial/
├── src/              # TypeScript source files
│   └── index.ts      # Main TypeScript file
├── dist/             # Compiled JavaScript output (generated)
├── node_modules/     # Dependencies (generated)
├── package.json      # Project configuration and dependencies
├── tsconfig.json     # TypeScript compiler configuration
└── README.md         # This file
```

## 🎯 Running TypeScript Code

There are several ways to run TypeScript code. Here are the most common methods:

### Method 1: Using ts-node (Recommended for Development)

Run TypeScript files directly without compilation:

```bash
npx ts-node src/index.ts
```

Or use the npm script:

```bash
npm run dev
```

### Method 2: Compile then Run (Traditional Method)

**Step 1:** Compile TypeScript to JavaScript:

```bash
npx tsc
```

This will:
- Read `tsconfig.json` configuration
- Compile all `.ts` files from `src/` directory
- Output compiled `.js` files to `dist/` directory
- Generate source maps and declaration files

**Step 2:** Run the compiled JavaScript:

```bash
node dist/index.js
```

### Method 3: Watch Mode (Auto-compile on Changes)

Compile TypeScript files automatically when you save changes:

```bash
npx tsc --watch
```

Or:

```bash
npx tsc -w
```

This will:
- Watch for file changes in `src/`
- Automatically recompile when files are saved
- Keep running until you stop it (Ctrl+C)

### Method 4: Watch Mode with ts-node

Run TypeScript files directly in watch mode:

```bash
npx ts-node --watch src/index.ts
```

## 📝 Useful Commands

### NPM Scripts (Recommended)

The project includes convenient npm scripts in `package.json`:

```bash
# Run TypeScript directly (development)
npm run dev

# Run TypeScript in watch mode (auto-reload on changes)
npm run dev:watch

# Compile TypeScript to JavaScript
npm run build

# Compile in watch mode (auto-compile on changes)
npm run build:watch

# Run compiled JavaScript
npm run start

# Run in production mode (with NODE_ENV=production)
npm run start:prod

# Type check without compiling
npm run type-check
```

### TypeScript Compiler Commands

```bash
# Compile TypeScript files
npx tsc

# Compile with watch mode
npx tsc --watch
npx tsc -w

# Compile specific file
npx tsc src/index.ts

# Check for errors without compiling
npx tsc --noEmit

# Show compiler version
npx tsc --version
```

### Running Commands

```bash
# Run with ts-node (direct execution)
npx ts-node src/index.ts

# Run with ts-node in watch mode
npx ts-node --watch src/index.ts

# Run compiled JavaScript
node dist/index.js
```

### Project Management Commands

```bash
# Install dependencies
npm install

# Check installed packages
npm list

# Update dependencies
npm update

# Check for outdated packages
npm outdated
```

## ⚙️ TypeScript Configuration

The project uses `tsconfig.json` for TypeScript compiler settings. Key configurations:

- **Source Directory**: `src/` (rootDir)
- **Output Directory**: `dist/` (outDir)
- **Module System**: NodeNext
- **Target**: ESNext
- **Strict Mode**: Enabled
- **Source Maps**: Enabled (for debugging)

## 🚀 Production Deployment

### Building for Production

**Important**: In production, always compile TypeScript to JavaScript first. Never use `ts-node` in production as it's slower and requires TypeScript dependencies.

**Step 1:** Build the project:

```bash
npm run build
```

This compiles all TypeScript files from `src/` to `dist/` directory.

**Step 2:** Verify the build:

```bash
ls dist/
```

You should see compiled `.js` files, `.d.ts` declaration files, and `.js.map` source maps.

### Running in Production

#### Method 1: Direct Node.js Execution (Simple)

```bash
node dist/index.js
```

Or using npm scripts:

```bash
# Development mode
npm run start

# Production mode (with NODE_ENV=production)
npm run start:prod
```

**Note:** The `prestart` script automatically builds the project before running, so you can use `npm run start` directly.

#### Method 2: Using PM2 (Recommended for Production)

PM2 is a process manager that keeps your application running, handles restarts, and provides monitoring.

**Install PM2 globally:**

```bash
npm install -g pm2
```

**Start your application:**

```bash
pm2 start dist/index.js --name typescript-tutorial
```

**Useful PM2 commands:**

```bash
# Start application
pm2 start dist/index.js --name typescript-tutorial

# Stop application
pm2 stop typescript-tutorial

# Restart application
pm2 restart typescript-tutorial

# View application status
pm2 status

# View logs
pm2 logs typescript-tutorial

# Monitor application
pm2 monit

# Delete application from PM2
pm2 delete typescript-tutorial

# Save PM2 process list (auto-start on reboot)
pm2 save

# Setup PM2 to start on system boot
pm2 startup
```

**PM2 Ecosystem File (Optional):**

Create `ecosystem.config.js` for advanced configuration:

```javascript
module.exports = {
  apps: [{
    name: 'typescript-tutorial',
    script: './dist/index.js',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G'
  }]
}
```

Then run:

```bash
pm2 start ecosystem.config.js
```

#### Method 3: Using systemd (Linux)

Create a systemd service file `/etc/systemd/system/typescript-tutorial.service`:

```ini
[Unit]
Description=TypeScript Tutorial Application
After=network.target

[Service]
Type=simple
User=your-username
WorkingDirectory=/path/to/typescript-tutorial
ExecStart=/usr/bin/node /path/to/typescript-tutorial/dist/index.js
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=typescript-tutorial
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

**Commands:**

```bash
# Reload systemd
sudo systemctl daemon-reload

# Start service
sudo systemctl start typescript-tutorial

# Enable on boot
sudo systemctl enable typescript-tutorial

# Check status
sudo systemctl status typescript-tutorial

# View logs
sudo journalctl -u typescript-tutorial -f
```

#### Method 4: Using Docker

Create `Dockerfile`:

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY tsconfig.json ./
COPY src ./src
RUN npm ci
RUN npm run build

# Production stage
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

**Build and run:**

```bash
# Build Docker image
docker build -t typescript-tutorial .

# Run container
docker run -d -p 3000:3000 --name ts-app typescript-tutorial

# View logs
docker logs -f ts-app

# Stop container
docker stop ts-app
```

### Production Best Practices

1. **Always compile before deployment:**
   ```bash
   npm run build
   ```

2. **Install only production dependencies:**
   ```bash
   npm ci --only=production
   ```
   Or use:
   ```bash
   npm install --production
   ```

3. **Set environment variables:**
   ```bash
   export NODE_ENV=production
   export PORT=3000
   node dist/index.js
   ```

4. **Use process managers:**
   - PM2 for Node.js applications
   - systemd for Linux services
   - Docker for containerized deployments

5. **Enable logging:**
   - Use proper logging libraries (Winston, Pino, etc.)
   - Log to files or centralized logging services
   - Don't log sensitive information

6. **Monitor your application:**
   - Set up health checks
   - Monitor memory and CPU usage
   - Set up alerts for errors

7. **Security:**
   - Keep dependencies updated
   - Use environment variables for secrets
   - Enable HTTPS in production
   - Set proper file permissions

### Production Deployment Checklist

- [ ] Build TypeScript: `npm run build`
- [ ] Test compiled output: `npm run start`
- [ ] Install production dependencies only
- [ ] Set `NODE_ENV=production`
- [ ] Configure environment variables
- [ ] Set up process manager (PM2/systemd)
- [ ] Configure logging
- [ ] Set up monitoring
- [ ] Enable auto-restart on crashes
- [ ] Test deployment in staging first

## 🎓 Learning Path

1. **Start with Basics**: Edit `src/index.ts` to practice TypeScript syntax
2. **Experiment**: Try different TypeScript features:
   - Types and interfaces
   - Classes and inheritance
   - Generics
   - Modules and imports/exports
3. **Compile and Run**: Use the methods above to see your code in action
4. **Debug**: Use source maps to debug TypeScript code directly

## 💡 Tips

- Use **ts-node** for quick development and testing
- Use **tsc --watch** when you want to see compiled output
- Check `dist/` folder to see how TypeScript compiles to JavaScript
- Enable strict mode in `tsconfig.json` for better type safety
- Use `--noEmit` flag to check for errors without generating files

## 🔧 Troubleshooting

### Issue: Command not found
**Solution**: Make sure Node.js and npm are installed and in your PATH

### Issue: Module not found errors
**Solution**: Run `npm install` to install dependencies

### Issue: Type errors
**Solution**: TypeScript is catching errors! Fix the type issues in your code

### Issue: Cannot find module
**Solution**: Check your import paths and ensure files exist

## 📚 Additional Resources

- [TypeScript Official Documentation](https://www.typescriptlang.org/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript Playground](https://www.typescriptlang.org/play)

## 📄 License

ISC

---

Happy Learning! 🎉
