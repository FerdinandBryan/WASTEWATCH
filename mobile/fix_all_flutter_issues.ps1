# Complete fix script for all Flutter analyzer issues

Write-Host "Fixing all Flutter issues..." -ForegroundColor Cyan

# 1. Fix the ERROR first - theme_provider.dart
Write-Host "`n1. Fixing theme_provider.dart (ERROR)..." -ForegroundColor Yellow
$themeFile = "lib\providers\theme_provider.dart"
if (Test-Path $themeFile) {
    $content = Get-Content $themeFile -Raw
    $content = $content -replace "WidgetsBinding\.instance\.window\.platformBrightness", "WidgetsBinding.instance.platformDispatcher.platformBrightness"
    Set-Content $themeFile -Value $content
    Write-Host "   Fixed deprecated window usage" -ForegroundColor Green
}

# 2. Fix _markers fields
Write-Host "`n2. Fixing _markers to be final..." -ForegroundColor Yellow
$markersFiles = @(
    "lib\screens\admin_screen.dart",
    "lib\screens\home_screen.dart"
)

foreach ($file in $markersFiles) {
    if (Test-Path $file) {
        $content = Get-Content $file -Raw
        $content = $content -replace "(\s+)Set<Marker> _markers =", "`$1final Set<Marker> _markers ="
        Set-Content $file -Value $content
        Write-Host "   Made _markers final in: $file" -ForegroundColor Green
    }
}

# 3. Fix unnecessary type checks in admin_screen.dart
Write-Host "`n3. Fixing unnecessary type checks..." -ForegroundColor Yellow
$adminFile = "lib\screens\admin_screen.dart"
if (Test-Path $adminFile) {
    $lines = Get-Content $adminFile
    $newLines = @()
    
    for ($i = 0; $i -lt $lines.Length; $i++) {
        # Remove "if (data is Map<String, dynamic>)" lines
        if ($lines[$i] -match "if\s*\(\s*\w+\s+is\s+Map<String,\s*dynamic>\s*\)") {
            Write-Host "   Removing line $($i+1): $($lines[$i].Trim())" -ForegroundColor Gray
            $braceCount = 1
            for ($j = $i + 1; $j -lt $lines.Length; $j++) {
                if ($lines[$j] -match "\{") { $braceCount++ }
                if ($lines[$j] -match "^\s*\}\s*$") { 
                    $braceCount--
                    if ($braceCount -eq 0) {
                        $i = $j
                        break
                    }
                }
                $newLines += $lines[$j]
            }
            continue
        }
        $newLines += $lines[$i]
    }
    
    Set-Content $adminFile -Value $newLines
    Write-Host "   Fixed admin_screen.dart" -ForegroundColor Green
}

# 4. Fix unnecessary type check in home_screen.dart  
$homeFile = "lib\screens\home_screen.dart"
if (Test-Path $homeFile) {
    $lines = Get-Content $homeFile
    $newLines = @()
    
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match "if\s*\(\s*\w+\s+is\s+Map<String,\s*dynamic>\s*\)") {
            Write-Host "   Removing line $($i+1): $($lines[$i].Trim())" -ForegroundColor Gray
            $braceCount = 1
            for ($j = $i + 1; $j -lt $lines.Length; $j++) {
                if ($lines[$j] -match "\{") { $braceCount++ }
                if ($lines[$j] -match "^\s*\}\s*$") { 
                    $braceCount--
                    if ($braceCount -eq 0) {
                        $i = $j
                        break
                    }
                }
                $newLines += $lines[$j]
            }
            continue
        }
        $newLines += $lines[$i]
    }
    
    Set-Content $homeFile -Value $newLines
    Write-Host "   Fixed home_screen.dart" -ForegroundColor Green
}

# 5. Fix BuildContext across async gaps
Write-Host "`n4. Fixing BuildContext async gaps..." -ForegroundColor Yellow
$collectorFile = "lib\screens\collector_screen.dart"
if (Test-Path $collectorFile) {
    $lines = Get-Content $collectorFile
    $newLines = @()
    $fixed = $false
    
    for ($i = 0; $i -lt $lines.Length; $i++) {
        $newLines += $lines[$i]
        
        if ($lines[$i] -match "await Future\.delayed" -and !$fixed) {
            for ($j = $i + 1; $j -lt [Math]::Min($i + 3, $lines.Length); $j++) {
                if ($lines[$j] -match "Navigator") {
                    $indent = ($lines[$j] -replace "^(\s*).*", '$1')
                    $newLines += "${indent}if (!mounted) return;"
                    Write-Host "   Added mounted check" -ForegroundColor Green
                    $fixed = $true
                    break
                }
            }
        }
    }
    
    Set-Content $collectorFile -Value $newLines
    Write-Host "   Fixed collector_screen.dart" -ForegroundColor Green
}

Write-Host "`n"
Write-Host "Running flutter analyze..." -ForegroundColor Cyan
flutter analyze

Write-Host "`nDone! Check your VS Code - red lines should be gone!" -ForegroundColor Green
