#!/bin/bash

# ========================================
# DEPLOYMENT SCRIPT - MICRO INVESTMENT PLATFORM
# ========================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="micro-investment-platform"
APP_PORT=8000
NODE_VERSION="18"
PYTHON_VERSION="3.9"

# Helper functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Banner
show_banner() {
    echo -e "${BLUE}"
    cat << "EOF"
    ╔══════════════════════════════════════════════════════════════╗
    ║                                                              ║
    ║     🪙 TOKENIZED METAL MICRO-INVESTMENT PLATFORM 🚀         ║
    ║                                                              ║
    ║        ₹1 Gold Investment Platform for Billions            ║
    ║                                                              ║
    ╚══════════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}"
}

# Check system requirements
check_requirements() {
    log_info "Checking system requirements..."
    
    # Check OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macOS"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        OS="Linux"
    else
        log_error "Unsupported operating system: $OSTYPE"
        exit 1
    fi
    
    log_success "Operating System: $OS"
    
    # Check available ports
    if lsof -Pi :$APP_PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
        log_warning "Port $APP_PORT is already in use"
        read -p "Do you want to use a different port? (y/n): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            read -p "Enter new port: " APP_PORT
        fi
    fi
    
    # Check disk space (minimum 1GB)
    AVAILABLE_SPACE=$(df . | awk 'NR==2 {print $4}')
    if [[ $AVAILABLE_SPACE -lt 1048576 ]]; then  # 1GB in KB
        log_error "Insufficient disk space. Minimum 1GB required."
        exit 1
    fi
    
    log_success "System requirements check completed"
}

# Install dependencies
install_dependencies() {
    log_info "Installing dependencies..."
    
    # Create project directory
    mkdir -p $APP_NAME
    cd $APP_NAME
    
    # Initialize package.json if it doesn't exist
    if [[ ! -f "package.json" ]]; then
        log_info "Creating package.json..."
        cat > package.json << EOF
{
  "name": "$APP_NAME",
  "version": "1.0.0",
  "description": "Tokenized Metal Micro-Investments Platform",
  "main": "index.html",
  "scripts": {
    "start": "python -m http.server $APP_PORT",
    "dev": "python -m http.server $APP_PORT",
    "build": "npm run minify",
    "minify": "find . -name '*.css' -o -name '*.js' | xargs terser -c -m -o",
    "test": "echo \"No tests specified\" && exit 0",
    "deploy": "npm run build && echo 'Ready for deployment'"
  },
  "keywords": [
    "micro-investment",
    "precious-metals",
    "blockchain",
    "fintech",
    "gold-investment"
  ],
  "author": "MiniMax Agent",
  "license": "MIT",
  "devDependencies": {
    "terser": "^5.16.0"
  }
}
EOF
    fi
    
    # Install Node.js dependencies
    if command -v npm &> /dev/null; then
        log_info "Installing Node.js dependencies..."
        npm install --silent
    else
        log_warning "npm not found. Node.js dependencies will not be installed."
    fi
    
    # Create Python requirements if needed
    if command -v pip3 &> /dev/null; then
        log_info "Installing Python dependencies..."
        pip3 install --user requests flask 2>/dev/null || true
    fi
    
    log_success "Dependencies installed successfully"
}

# Setup project structure
setup_structure() {
    log_info "Setting up project structure..."
    
    # Copy source files if they don't exist
    if [[ ! -f "index.html" ]]; then
        log_info "Creating basic index.html..."
        cat > index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>₹1 Gold Investment Platform</title>
    <link rel="stylesheet" href="styles/main.css">
    <script src="js/config.js"></script>
    <script src="js/api.js"></script>
    <script src="js/utils.js"></script>
    <script src="js/components.js"></script>
    <script src="js/streaks.js"></script>
    <script src="js/payments.js"></script>
    <script src="js/app.js"></script>
</head>
<body>
    <div id="app">
        <h1>🚀 Micro Investment Platform</h1>
        <p>Welcome to the Tokenized Metal Micro-Investments Platform!</p>
        <p>This platform enables ₹1 investments in precious metals.</p>
        <div id="status">
            <p>Platform Status: <span id="platform-status">Loading...</span></p>
        </div>
    </div>
    
    <script>
        // Basic initialization
        document.getElementById('platform-status').textContent = 'Ready';
        document.getElementById('platform-status').style.color = 'green';
    </script>
</body>
</html>
EOF
    fi
    
    # Create directories
    mkdir -p styles js images data
    
    # Create basic CSS if not exists
    if [[ ! -f "styles/main.css" ]]; then
        log_info "Creating basic CSS file..."
        cat > styles/main.css << 'EOF'
/* Basic styles for Micro Investment Platform */
body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    min-height: 100vh;
}

#app {
    max-width: 800px;
    margin: 0 auto;
    text-align: center;
}

h1 {
    font-size: 2.5em;
    margin-bottom: 0.5em;
    background: linear-gradient(45deg, #FFD700, #FFA500);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

#status {
    margin-top: 2em;
    padding: 1em;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    backdrop-filter: blur(10px);
}
EOF
    fi
    
    # Create basic JS structure
    if [[ ! -f "js/config.js" ]]; then
        log_info "Creating basic JavaScript files..."
        
        cat > js/config.js << 'EOF'
// Basic configuration for Micro Investment Platform
const CONFIG = {
    APP_NAME: 'Micro Investment Platform',
    VERSION: '1.0.0',
    DEBUG: true,
    API: {
        BASE_URL: 'http://localhost:3001/api',
        TIMEOUT: 10000
    }
};

console.log('✅ Configuration loaded:', CONFIG.APP_NAME);
EOF
        
        # Create placeholder files for other JS modules
        for file in api utils components streaks payments app; do
            cat > js/$file.js << EOF
// $file.js - Micro Investment Platform
console.log('✅ $file module loaded');

(function() {
    'use strict';
    
    // Basic functionality for $file
    window.$file = {
        init: function() {
            console.log('$file initialized');
        }
    };
})();
EOF
        done
    fi
    
    # Create .gitignore
    cat > .gitignore << 'EOF'
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# Build outputs
dist/
build/

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# IDE files
.vscode/
.idea/
*.swp
*.swo

# Temporary files
*.tmp
*.temp
EOF
    
    log_success "Project structure created successfully"
}

# Start development server
start_dev_server() {
    log_info "Starting development server..."
    
    # Check if Python is available
    if command -v python3 &> /dev/null; then
        PYTHON_CMD="python3"
    elif command -v python &> /dev/null; then
        PYTHON_CMD="python"
    else
        log_error "Python not found. Please install Python 3.6+ to run the server."
        exit 1
    fi
    
    log_success "Development server starting on port $APP_PORT..."
    log_info "Access your application at: http://localhost:$APP_PORT"
    log_info "Press Ctrl+C to stop the server"
    
    # Start the server
    $PYTHON_CMD -m http.server $APP_PORT
}

# Build for production
build_production() {
    log_info "Building for production..."
    
    # Create build directory
    mkdir -p dist
    
    # Copy files
    cp -r styles js images dist/ 2>/dev/null || true
    cp index.html dist/
    cp README.md dist/
    
    # Minify CSS and JS if terser is available
    if command -v npx &> /dev/null; then
        log_info "Minifying files..."
        
        # Minify CSS
        find dist -name '*.css' -exec npx cleancss {} -o {} \;
        
        # Minify JS
        find dist -name '*.js' -exec npx terser {} -c -m -o {} \;
    fi
    
    log_success "Production build completed in ./dist/"
    log_info "Upload the contents of ./dist/ to your web server"
}

# Run tests
run_tests() {
    log_info "Running tests..."
    
    # Basic test to check if files exist
    local errors=0
    
    for file in index.html styles/main.css js/config.js js/api.js js/utils.js; do
        if [[ ! -f "$file" ]]; then
            log_error "Missing required file: $file"
            errors=$((errors + 1))
        fi
    done
    
    if [[ $errors -eq 0 ]]; then
        log_success "All required files present"
    else
        log_error "$errors files missing"
        exit 1
    fi
    
    # Check for JavaScript syntax errors
    for js_file in js/*.js; do
        if [[ -f "$js_file" ]]; then
            if command -v node &> /dev/null; then
                if ! node -c "$js_file" 2>/dev/null; then
                    log_error "JavaScript syntax error in: $js_file"
                    errors=$((errors + 1))
                fi
            fi
        fi
    done
    
    if [[ $errors -eq 0 ]]; then
        log_success "All tests passed"
    else
        log_error "$errors test(s) failed"
        exit 1
    fi
}

# Deploy to various platforms
deploy_platform() {
    local platform=$1
    
    case $platform in
        "vercel")
            deploy_vercel
            ;;
        "netlify")
            deploy_netlify
            ;;
        "heroku")
            deploy_heroku
            ;;
        "github")
            deploy_github
            ;;
        *)
            log_error "Unknown deployment platform: $platform"
            log_info "Supported platforms: vercel, netlify, heroku, github"
            exit 1
            ;;
    esac
}

deploy_vercel() {
    log_info "Deploying to Vercel..."
    
    if ! command -v vercel &> /dev/null; then
        log_error "Vercel CLI not found. Install with: npm i -g vercel"
        exit 1
    fi
    
    build_production
    cd dist
    vercel --prod
}

deploy_netlify() {
    log_info "Deploying to Netlify..."
    
    if ! command -v netlify &> /dev/null; then
        log_error "Netlify CLI not found. Install with: npm i -g netlify-cli"
        exit 1
    fi
    
    build_production
    cd dist
    netlify deploy --prod --dir .
}

deploy_heroku() {
    log_info "Deploying to Heroku..."
    
    if ! command -v heroku &> /dev/null; then
        log_error "Heroku CLI not found. Install from: https://devcenter.heroku.com/articles/heroku-cli"
        exit 1
    fi
    
    # Create Procfile
    echo "web: python -m http.server \$PORT" > Procfile
    
    # Create requirements.txt
    echo "Flask==2.3.2" > requirements.txt
    
    git init
    git add .
    git commit -m "Initial commit"
    
    heroku create
    git push heroku main
}

deploy_github() {
    log_info "Preparing for GitHub deployment..."
    
    if [[ ! -d ".git" ]]; then
        git init
        git add .
        git commit -m "Initial commit"
    fi
    
    log_info "Repository ready for GitHub"
    log_info "Next steps:"
    log_info "1. Create a repository on GitHub"
    log_info "2. Run: git remote add origin <your-repo-url>"
    log_info "3. Run: git push -u origin main"
}

# Show help
show_help() {
    echo -e "${BLUE}Micro Investment Platform Deployment Script${NC}\n"
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  setup          Setup the project structure and install dependencies"
    echo "  dev            Start development server"
    echo "  build          Build for production"
    echo "  test           Run basic tests"
    echo "  deploy PLATFORM Deploy to specified platform (vercel|netlify|heroku|github)"
    echo "  help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 setup                    # Setup project"
    echo "  $0 dev                      # Start development server"
    echo "  $0 deploy vercel            # Deploy to Vercel"
    echo ""
    echo "For more information, see README.md"
}

# Main function
main() {
    local command=${1:-help}
    
    case $command in
        "setup")
            show_banner
            check_requirements
            install_dependencies
            setup_structure
            log_success "Setup completed! Run '$0 dev' to start the server."
            ;;
        "dev")
            show_banner
            log_info "Starting development environment..."
            setup_structure
            start_dev_server
            ;;
        "build")
            show_banner
            build_production
            ;;
        "test")
            show_banner
            run_tests
            ;;
        "deploy")
            if [[ -z "$2" ]]; then
                log_error "Deployment platform required"
                log_info "Usage: $0 deploy <platform>"
                exit 1
            fi
            show_banner
            deploy_platform $2
            ;;
        "help"|"-h"|"--help")
            show_help
            ;;
        *)
            log_error "Unknown command: $command"
            show_help
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"