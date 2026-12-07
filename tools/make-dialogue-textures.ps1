# =============================================================
# GENERADOR DE TEXTURAS PARA LA CAJA DE DIÁLOGO
#
# Las imágenes originales de las cajas (1200x192) son muy anchas y bajas:
# en un celular se amplían ~3 veces y se ven borrosas. Este script toma
# la zona central del patrón (sin los bordes transparentes) y crea un
# mosaico en espejo de 2x2 que se puede repetir sin costuras.
#
# Uso (desde la carpeta del proyecto):
#   powershell -ExecutionPolicy Bypass -File tools/make-dialogue-textures.ps1
#
# Imprime el color promedio de cada textura, para usarlo como color de
# fondo de la caja en js/settings.js.
# =============================================================

Add-Type -AssemblyName System.Drawing

$projectDir = Split-Path $PSScriptRoot -Parent
$sourceDir  = Join-Path $projectDir 'assets\Nature-themed Dialogue Boxes by ppppantsu'
$targetDir  = Join-Path $projectDir 'assets\dialogue-textures'
New-Item -ItemType Directory -Force $targetDir | Out-Null

# Nombre del archivo original → nombre de la textura (igual que las claves en js/settings.js)
$boxes = [ordered]@{
    '01 - Mother Nature.png' = 'motherNature'
    '02 - Blooming.png'      = 'blooming'
    '03 - Victorian.png'     = 'victorian'
    '04 - Summer-Fall.png'   = 'summerFall'
    '05 - Winter.png'        = 'winter'
}

foreach ($entry in $boxes.GetEnumerator()) {
    $source = New-Object System.Drawing.Bitmap (Join-Path $sourceDir $entry.Key)
    $centerX = [int]($source.Width / 2)

    # 1. Medir los bordes transparentes (en la columna central)
    $top = 0
    while ($source.GetPixel($centerX, $top).A -lt 250) { $top++ }
    $bottom = $source.Height - 1
    while ($source.GetPixel($centerX, $bottom).A -lt 250) { $bottom-- }
    $size = $bottom - $top + 1

    # 2. Recortar un cuadro del centro del patrón
    $tileRect = New-Object System.Drawing.Rectangle ([int]($centerX - $size / 2)), $top, $size, $size
    $tile = $source.Clone($tileRect, $source.PixelFormat)

    # 3. Mosaico en espejo 2x2: los bordes siempre coinciden, así que se repite sin costuras
    $mosaic = New-Object System.Drawing.Bitmap ($size * 2), ($size * 2)
    $g = [System.Drawing.Graphics]::FromImage($mosaic)
    $flips = @(
        @{ X = 0;     Y = 0;     Flip = 'RotateNoneFlipNone' },
        @{ X = $size; Y = 0;     Flip = 'RotateNoneFlipX' },
        @{ X = 0;     Y = $size; Flip = 'RotateNoneFlipY' },
        @{ X = $size; Y = $size; Flip = 'RotateNoneFlipXY' }
    )
    foreach ($part in $flips) {
        $copy = $tile.Clone()
        $copy.RotateFlip([System.Drawing.RotateFlipType]$part.Flip)
        $g.DrawImage($copy, $part.X, $part.Y, $size, $size)
        $copy.Dispose()
    }
    $mosaic.Save((Join-Path $targetDir "$($entry.Value).png"), [System.Drawing.Imaging.ImageFormat]::Png)

    # 4. Color promedio (para el fondo sólido de la caja)
    [long]$r = 0; [long]$gr = 0; [long]$b = 0; $count = 0
    for ($y = 0; $y -lt $size; $y += 4) {
        for ($x = 0; $x -lt $size; $x += 4) {
            $pixel = $tile.GetPixel($x, $y)
            $r += $pixel.R; $gr += $pixel.G; $b += $pixel.B; $count++
        }
    }
    $hex = '#{0:x2}{1:x2}{2:x2}' -f [int]($r / $count), [int]($gr / $count), [int]($b / $count)
    $kb = (Get-Item (Join-Path $targetDir "$($entry.Value).png")).Length / 1KB
    "{0,-13} {1}x{1}px  {2,5:N0} KB  color: {3}" -f $entry.Value, ($size * 2), $kb, $hex

    $g.Dispose(); $mosaic.Dispose(); $tile.Dispose(); $source.Dispose()
}
