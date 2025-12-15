# Refactor Site Structure Script
$root = "C:\Users\Admin\Desktop\COD\AG"
$public = "$root\public"
$css = "$public\css"
$js = "$public\js"
$images = "$public\assets\images"
$components = "$public\components"

# Create Directories
New-Item -ItemType Directory -Force -Path $css | Out-Null
New-Item -ItemType Directory -Force -Path $js | Out-Null
New-Item -ItemType Directory -Force -Path $images | Out-Null
New-Item -ItemType Directory -Force -Path $components | Out-Null

# Move Files
Get-ChildItem -Path $root -Filter *.html | Move-Item -Destination $public -Force
Get-ChildItem -Path $root -Filter *.css | Move-Item -Destination $css -Force
Get-ChildItem -Path $root -Filter *.js | Where-Object { $_.Name -ne "refactor_site.ps1" } | Move-Item -Destination $js -Force
Get-ChildItem -Path $root -Filter *.png | Move-Item -Destination $images -Force
Get-ChildItem -Path $root -Filter *.jpg | Move-Item -Destination $images -Force
Get-ChildItem -Path "$root\components" -Filter * | Move-Item -Destination $components -Force

# Update HTML References
$htmlFiles = Get-ChildItem -Path $public -Filter *.html
foreach ($file in $htmlFiles) {
    $content = Get-Content $file.FullName -Raw
    
    # Update CSS Links
    $content = $content -replace 'href="([^"]+\.css)"', 'href="css/$1"'
    $content = $content -replace 'href="css/animations.css"', 'href="css/animations.css"' # Prevent double prefix if rerun
    
    # Update JS Scripts
    $content = $content -replace 'src="([^"]+\.js)"', 'src="js/$1"'
    
    # Update Image Sources (Local only, avoid http)
    # Regex lookahead to ensure it doesn't start with http/https
    $content = $content -replace 'src="(?!(http|https|js/|css/))([^"]+\.(png|jpg|jpeg|gif))"', 'src="assets/images/$2"'
    
    # Fix Sidebar Active State (since path changed, logic might be brittle? No, usually based on filename)
    # Fix Component Loading (load-components.js loads components/header.html)
    # The header.html is now in public/components, and index.html is in public/.
    # Relative path "components/header.html" is still valid from public/.
    
    Set-Content $file.FullName -Value $content
}

# Update load-components.js (if necessary)
# It likely fetches 'components/header.html'. Since both moved to public/, relation is same.

Write-Output "Refactor Complete"
