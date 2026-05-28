# Create docs directory if it doesn't exist
New-Item -ItemType Directory -Force -Path "docs"

# Copy generated mockups to docs/
Copy-Item "C:\Users\Sonu\.gemini\antigravity\brain\af46c805-8153-4dc4-b9f4-fb0d16706bf2\login_mockup_1779991463831.png" -Destination "docs\login_mockup.png" -Force
Copy-Item "C:\Users\Sonu\.gemini\antigravity\brain\af46c805-8153-4dc4-b9f4-fb0d16706bf2\dashboard_mockup_1779991487129.png" -Destination "docs\dashboard_mockup.png" -Force

Write-Host "✅ Application mockup screenshots successfully copied to docs/ directory!" -ForegroundColor Green
