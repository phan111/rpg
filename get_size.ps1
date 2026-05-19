Add-Type -AssemblyName System.Drawing
$imgPath = "C:\Users\508438\.gemini\antigravity\scratch\rpg-game\assets\boy\walk.png"
$img = [System.Drawing.Image]::FromFile($imgPath)
Write-Output "Image Size: $($img.Width)x$($img.Height)"
