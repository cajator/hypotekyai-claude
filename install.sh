#!/bin/bash
# HYPOTEKYAI - Quick Install Script

echo "🚀 HYPOTEKYAI - Rychlá instalace"
echo "================================="
echo ""

# Test if index.html exists
if [ -f "index.html" ]; then
    echo "✅ index.html nalezen"
else
    echo "❌ index.html nenalezen!"
    exit 1
fi

# Open in browser
echo "📂 Otevírám v prohlížeči..."

# Try different methods to open
if command -v open > /dev/null; then
    # macOS
    open index.html
elif command -v xdg-open > /dev/null; then
    # Linux
    xdg-open index.html
elif command -v start > /dev/null; then
    # Windows
    start index.html
else
    # Fallback - start simple server
    echo "🌐 Spouštím lokální server..."
    if command -v python3 > /dev/null; then
        python3 -m http.server 8000
    elif command -v python > /dev/null; then
        python -m SimpleHTTPServer 8000
    else
        echo "⚠️ Otevřete index.html ručně v prohlížeči"
    fi
fi

echo ""
echo "✅ HOTOVO!"
echo ""
echo "Test funkčnosti:"
echo "1. Měla by se zobrazit splátka 18 456 Kč"
echo "2. Banky mají anonymní názvy (Banka A, B, C)"
echo "3. Všechna tlačítka fungují"
echo ""
